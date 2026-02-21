import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import {
  format,
  startOfWeek,
  addDays,
  addWeeks,
  subWeeks,
  startOfMonth,
  endOfMonth,
  eachWeekOfInterval,
} from "date-fns";
import { motion } from "framer-motion";
import { Calendar, Loader2, User } from "lucide-react";
import { Button } from "@/components/ui/button";
import StatusBadge, { STATUS_CONFIG } from "../components/planner/StatusBadge";
import StatusPicker from "../components/planner/StatusPicker";
import WeekNavigation from "../components/planner/WeekNavigation";

export default function MySchedule() {
  const [currentDate, setCurrentDate] = useState(new Date());
  const [currentUser, setCurrentUser] = useState(null);
  const [picker, setPicker] = useState(null);
  const [viewMode, setViewMode] = useState("week");
  const queryClient = useQueryClient();

  const weekStart = startOfWeek(currentDate, { weekStartsOn: 1 });
  const weekDays = Array.from({ length: 5 }, (_, i) => addDays(weekStart, i));

  useEffect(() => {
    base44.auth.me().then(setCurrentUser).catch(() => {});
  }, []);

  const monthStart = startOfMonth(currentDate);
  const monthEnd = endOfMonth(currentDate);
  const queryStart = viewMode === "week" ? format(weekStart, "yyyy-MM-dd") : format(monthStart, "yyyy-MM-dd");
  const queryEnd = viewMode === "week" ? format(addDays(weekStart, 4), "yyyy-MM-dd") : format(monthEnd, "yyyy-MM-dd");

  const { data: entries = [], isLoading } = useQuery({
    queryKey: ["myEntries", currentUser?.email, queryStart, queryEnd],
    queryFn: () =>
      currentUser
        ? base44.entities.TeamEntry.filter({
            member_email: currentUser.email,
            date: { $gte: queryStart, $lte: queryEnd },
          })
        : [],
    enabled: !!currentUser,
  });

  const handleStatusChange = async (dateStr, status) => {
    if (!currentUser) return;
    const existing = entries.find(
      (e) => e.member_email === currentUser.email && e.date === dateStr
    );
    if (status === null) {
      if (existing) await base44.entities.TeamEntry.delete(existing.id);
    } else if (existing) {
      await base44.entities.TeamEntry.update(existing.id, { status });
    } else {
      await base44.entities.TeamEntry.create({
        member_email: currentUser.email,
        date: dateStr,
        status,
      });
    }
    queryClient.invalidateQueries({ queryKey: ["myEntries"] });
  };

  const getEntry = (dateStr) => entries.find((e) => e.date === dateStr);

  // Stats
  const stats = entries.reduce(
    (acc, e) => {
      if (e.status) acc[e.status] = (acc[e.status] || 0) + 1;
      return acc;
    },
    { office: 0, wfh: 0, leave: 0 }
  );

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-blue-50/30">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 py-6 sm:py-8">
        <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }}>
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
            <div>
              <h1 className="text-3xl font-extrabold text-gray-900 tracking-tight">My Schedule</h1>
              <p className="text-gray-500 mt-1 text-sm flex items-center gap-1">
                <User className="w-3.5 h-3.5" />
                {currentUser?.full_name || "Loading..."}
              </p>
            </div>
          </div>

          <WeekNavigation
            currentDate={currentDate}
            onPrev={() => setCurrentDate(subWeeks(currentDate, 1))}
            onNext={() => setCurrentDate(addWeeks(currentDate, 1))}
            onToday={() => setCurrentDate(new Date())}
          />
        </motion.div>

        {/* Stats */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="grid grid-cols-3 gap-3 my-6"
        >
          {Object.entries(STATUS_CONFIG).map(([key, config]) => (
            <div
              key={key}
              className={`${config.bg} rounded-2xl p-4 border ${config.border} text-center`}
            >
              <span className="text-2xl">{config.emoji}</span>
              <div className={`text-2xl font-bold ${config.text} mt-1`}>{stats[key] || 0}</div>
              <div className={`text-xs font-medium ${config.text} opacity-70`}>
                {config.label} days
              </div>
            </div>
          ))}
        </motion.div>

        {/* Week Grid */}
        {isLoading ? (
          <div className="flex items-center justify-center py-16">
            <Loader2 className="w-8 h-8 animate-spin text-blue-600" />
          </div>
        ) : (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="bg-white rounded-2xl shadow-sm border border-gray-100 p-4 sm:p-6"
          >
            <div className="space-y-3">
              {weekDays.map((day, idx) => {
                const dateStr = format(day, "yyyy-MM-dd");
                const entry = getEntry(dateStr);
                const isPickerOpen = picker === dateStr;
                const today = format(new Date(), "yyyy-MM-dd") === dateStr;

                return (
                  <motion.div
                    key={dateStr}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: idx * 0.05 }}
                    className={`flex items-center gap-4 p-3 rounded-xl transition-all
                      ${today ? "bg-blue-50 border border-blue-200" : "hover:bg-gray-50"}`}
                  >
                    <div className="w-24 shrink-0">
                      <div className={`text-xs font-semibold uppercase tracking-wider 
                        ${today ? "text-blue-500" : "text-gray-400"}`}>
                        {format(day, "EEE")}
                      </div>
                      <div className={`text-lg font-bold ${today ? "text-blue-700" : "text-gray-900"}`}>
                        {format(day, "MMM d")}
                      </div>
                      {today && (
                        <span className="text-[10px] font-semibold text-blue-600 bg-blue-100 px-1.5 py-0.5 rounded-full">
                          Today
                        </span>
                      )}
                    </div>
                    <div className="flex-1 relative status-picker-zone">
                      <StatusBadge
                        status={entry?.status}
                        onClick={() => setPicker(isPickerOpen ? null : dateStr)}
                        isEditable={true}
                      />
                      {isPickerOpen && (
                        <StatusPicker
                          isOpen={true}
                          onSelect={(s) => {
                            handleStatusChange(dateStr, s);
                            setPicker(null);
                          }}
                          onClose={() => setPicker(null)}
                          position={{ top: "100%", left: "0" }}
                        />
                      )}
                    </div>
                  </motion.div>
                );
              })}
            </div>
          </motion.div>
        )}
      </div>
    </div>
  );
}