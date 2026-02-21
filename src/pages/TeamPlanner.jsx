import React, { useState, useEffect, useMemo, useCallback } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  format,
  startOfWeek,
  addDays,
  addWeeks,
  subWeeks,
} from "date-fns";
import { motion } from "framer-motion";
import { CalendarRange, Loader2, Users } from "lucide-react";
import { Button } from "@/components/ui/button";

import WeekNavigation from "../components/planner/WeekNavigation";
import PlannerGrid from "../components/planner/PlannerGrid";
import BulkScheduleModal from "../components/planner/BulkScheduleModal";
import AiSuggestions from "../components/planner/AiSuggestions";

export default function TeamPlanner() {
  const [currentDate, setCurrentDate] = useState(new Date());
  const [showBulkModal, setShowBulkModal] = useState(false);
  const [currentUser, setCurrentUser] = useState(null);
  const queryClient = useQueryClient();

  const weekStart = startOfWeek(currentDate, { weekStartsOn: 1 });
  const weekDays = Array.from({ length: 5 }, (_, i) => addDays(weekStart, i));
  const weekStartStr = format(weekStart, "yyyy-MM-dd");
  const weekEndStr = format(addDays(weekStart, 4), "yyyy-MM-dd");

  useEffect(() => {
    base44.auth.me().then(setCurrentUser).catch(() => {});
  }, []);

  const { data: members = [], isLoading: membersLoading } = useQuery({
    queryKey: ["teamMembers"],
    queryFn: () => base44.entities.TeamMember.list(),
  });

  const { data: entries = [], isLoading: entriesLoading } = useQuery({
    queryKey: ["teamEntries", weekStartStr],
    queryFn: () =>
      base44.entities.TeamEntry.filter({
        date: { $gte: weekStartStr, $lte: weekEndStr },
      }),
  });

  const { data: events = [] } = useQuery({
    queryKey: ["publicEvents", weekStartStr],
    queryFn: () =>
      base44.entities.PublicEvent.filter({
        date: { $gte: weekStartStr, $lte: weekEndStr },
      }),
  });

  // Auto-fetch AI events for weeks that have no events
  useEffect(() => {
    if (events.length === 0 && !entriesLoading) {
      fetchPublicEvents();
    }
  }, [weekStartStr]);

  const fetchPublicEvents = async () => {
    const datesStr = weekDays.map((d) => format(d, "yyyy-MM-dd, EEEE")).join("\n");
    const result = await base44.integrations.Core.InvokeLLM({
      prompt: `For the following dates, identify any notable public holidays, international days, awareness days, cultural events, or interesting observances that fall on those specific dates. Only include real, well-known events. If no notable event exists for a date, skip it. Be concise but fun and insightful in the summary. Include 1-2 sentences max per event.

Dates:
${datesStr}

Return as JSON.`,
      response_json_schema: {
        type: "object",
        properties: {
          events: {
            type: "array",
            items: {
              type: "object",
              properties: {
                date: { type: "string", description: "YYYY-MM-DD format" },
                title: { type: "string" },
                summary: { type: "string" },
                emoji: { type: "string" },
              },
            },
          },
        },
      },
      add_context_from_internet: true,
    });

    if (result.events && result.events.length > 0) {
      // Check which dates already have events stored
      const existingDates = events.map((e) => e.date);
      const newEvents = result.events.filter(
        (e) => !existingDates.includes(e.date)
      );
      if (newEvents.length > 0) {
        await base44.entities.PublicEvent.bulkCreate(newEvents);
        queryClient.invalidateQueries({ queryKey: ["publicEvents", weekStartStr] });
      }
    }
  };

  const handleStatusChange = async (email, dateStr, status) => {
    const existing = entries.find(
      (e) => e.member_email === email && e.date === dateStr
    );

    if (status === null) {
      if (existing) {
        await base44.entities.TeamEntry.delete(existing.id);
      }
    } else if (existing) {
      await base44.entities.TeamEntry.update(existing.id, { status });
    } else {
      await base44.entities.TeamEntry.create({
        member_email: email,
        date: dateStr,
        status,
      });
    }
    queryClient.invalidateQueries({ queryKey: ["teamEntries", weekStartStr] });
  };

  const handleBulkApply = async ({ status, dates }) => {
    if (!currentUser) return;

    // Group dates by week for query invalidation
    const creations = dates.map((dateStr) => ({
      member_email: currentUser.email,
      date: dateStr,
      status,
    }));

    // Delete existing entries for these dates first
    const existingForDates = await base44.entities.TeamEntry.filter({
      member_email: currentUser.email,
      date: { $gte: dates[0], $lte: dates[dates.length - 1] },
    });

    for (const entry of existingForDates) {
      if (dates.includes(entry.date)) {
        await base44.entities.TeamEntry.delete(entry.id);
      }
    }

    // Bulk create new entries
    await base44.entities.TeamEntry.bulkCreate(creations);
    queryClient.invalidateQueries({ queryKey: ["teamEntries"] });
  };

  const isLoading = membersLoading || entriesLoading;

  const weekSummary = entries.reduce(
    (acc, e) => {
      if (e.status) acc[e.status] = (acc[e.status] || 0) + 1;
      return acc;
    },
    { office: 0, wfh: 0, leave: 0 }
  );

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-blue-50/30">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8"
        >
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
            <div>
              <h1 className="text-3xl sm:text-4xl font-extrabold text-gray-900 tracking-tight">
                Team Planner
              </h1>
              <p className="text-gray-500 mt-1 text-sm">
                <Users className="w-3.5 h-3.5 inline mr-1" />
                {members.length} team members · See who's where, when
              </p>
            </div>
            <div className="flex items-center gap-2">
              <Button
                onClick={() => setShowBulkModal(true)}
                className="bg-blue-600 hover:bg-blue-700 gap-2 shadow-lg shadow-blue-200"
              >
                <CalendarRange className="w-4 h-4" />
                Bulk Schedule
              </Button>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
            <WeekNavigation
              currentDate={currentDate}
              onPrev={() => setCurrentDate(subWeeks(currentDate, 1))}
              onNext={() => setCurrentDate(addWeeks(currentDate, 1))}
              onToday={() => setCurrentDate(new Date())}
            />
            {!isLoading && (
              <div className="flex items-center gap-2">
                <div className="flex items-center gap-1.5 px-3 py-1.5 bg-emerald-50 border border-emerald-200 rounded-full">
                  <span className="text-base">🏢</span>
                  <span className="text-sm font-bold text-emerald-700">{weekSummary.office}</span>
                  <span className="text-xs text-emerald-500 hidden sm:inline">days</span>
                </div>
                <div className="flex items-center gap-1.5 px-3 py-1.5 bg-amber-50 border border-amber-200 rounded-full">
                  <span className="text-base">🏡</span>
                  <span className="text-sm font-bold text-amber-700">{weekSummary.wfh}</span>
                  <span className="text-xs text-amber-500 hidden sm:inline">days</span>
                </div>
                <div className="flex items-center gap-1.5 px-3 py-1.5 bg-rose-50 border border-rose-200 rounded-full">
                  <span className="text-base">🏝️</span>
                  <span className="text-sm font-bold text-rose-700">{weekSummary.leave}</span>
                  <span className="text-xs text-rose-500 hidden sm:inline">days</span>
                </div>
              </div>
            )}
          </div>
        </motion.div>

        {/* Main Grid */}
        {isLoading ? (
          <div className="flex items-center justify-center py-24">
            <Loader2 className="w-8 h-8 animate-spin text-blue-600" />
          </div>
        ) : (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="bg-white rounded-2xl shadow-sm border border-gray-100 p-4 sm:p-6 mb-6"
          >
            <PlannerGrid
              weekDays={weekDays}
              members={members}
              entries={entries}
              events={events}
              currentUserEmail={currentUser?.email}
              onStatusChange={handleStatusChange}
            />
          </motion.div>
        )}

        {/* AI Suggestions */}
        {!isLoading && members.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
          >
            <AiSuggestions
              weekEntries={entries}
              members={members}
              weekDays={weekDays}
              events={events}
            />
          </motion.div>
        )}

        {/* Bulk Modal */}
        <BulkScheduleModal
          isOpen={showBulkModal}
          onClose={() => setShowBulkModal(false)}
          onApply={handleBulkApply}
          currentWeekStart={weekStart}
        />
      </div>
    </div>
  );
}