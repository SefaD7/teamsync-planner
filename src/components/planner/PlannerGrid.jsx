import React, { useState, useRef, useEffect } from "react";
import { format, isToday, isPast, isSameDay } from "date-fns";
import { motion } from "framer-motion";
import StatusBadge from "./StatusBadge";
import StatusPicker from "./StatusPicker";
import DaySummary from "./DaySummary";
import MemberAvatar from "./MemberAvatar";
import EventChip from "./EventChip";

export default function PlannerGrid({
  weekDays,
  members,
  entries,
  events,
  currentUserEmail,
  onStatusChange,
}) {
  const [picker, setPicker] = useState(null);
  const gridRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (picker && !e.target.closest(".status-picker-zone")) {
        setPicker(null);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [picker]);

  const getEntry = (email, date) => {
    const dateStr = format(date, "yyyy-MM-dd");
    return entries.find(
      (e) => e.member_email === email && e.date === dateStr
    );
  };

  const getEvent = (date) => {
    const dateStr = format(date, "yyyy-MM-dd");
    return events.find((e) => e.date === dateStr);
  };

  const getDayEntries = (date) => {
    const dateStr = format(date, "yyyy-MM-dd");
    return entries.filter((e) => e.date === dateStr);
  };

  const handleCellClick = (member, day) => {
    if (member.email !== currentUserEmail) return;
    const key = `${member.email}-${format(day, "yyyy-MM-dd")}`;
    setPicker(picker === key ? null : key);
  };

  const handleStatusSelect = (member, day, status) => {
    onStatusChange(member.email, format(day, "yyyy-MM-dd"), status);
    setPicker(null);
  };

  return (
    <div ref={gridRef} className="overflow-x-auto">
      <div className="min-w-[700px]">
        {/* Header Row */}
        <div className="grid grid-cols-[200px_repeat(5,1fr)] gap-1 mb-1">
          <div className="px-3 py-2" />
          {weekDays.map((day) => {
            const event = getEvent(day);
            const today = isToday(day);
            return (
              <div
                key={day.toISOString()}
                className={`text-center rounded-xl px-2 py-3 transition-all
                  ${today
                    ? "bg-blue-600 text-white shadow-lg shadow-blue-200"
                    : "bg-gray-50 text-gray-700"
                  }`}
              >
                <div className={`text-xs font-semibold uppercase tracking-wider mb-0.5
                  ${today ? "text-blue-100" : "text-gray-400"}`}>
                  {format(day, "EEE")}
                </div>
                <div className={`text-lg font-bold ${today ? "text-white" : "text-gray-900"}`}>
                  {format(day, "d")}
                </div>
                <div className={`text-[10px] ${today ? "text-blue-200" : "text-gray-400"}`}>
                  {format(day, "MMM")}
                </div>
                {event && (
                  <div className="mt-1.5">
                    <EventChip event={event} />
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* Summary Row */}
        <div className="grid grid-cols-[200px_repeat(5,1fr)] gap-1 mb-2">
          <div className="px-3 py-1 text-xs font-semibold text-gray-400 uppercase tracking-wider flex items-center">
            Summary
          </div>
          {weekDays.map((day) => (
            <div key={`sum-${day.toISOString()}`} className="py-1">
              <DaySummary entries={getDayEntries(day)} />
            </div>
          ))}
        </div>

        {/* Member Rows */}
        <div className="space-y-1">
          {members.map((member, memberIdx) => {
            const isCurrentUser = member.email === currentUserEmail;
            return (
              <motion.div
                key={member.email}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: memberIdx * 0.03 }}
                className={`grid grid-cols-[200px_repeat(5,1fr)] gap-1 items-center rounded-xl py-1 px-1
                  ${isCurrentUser
                    ? "bg-blue-50/50 border border-blue-100"
                    : "hover:bg-gray-50/50"
                  }`}
              >
                <div className="flex items-center gap-2.5 px-2">
                  <MemberAvatar name={member.name} index={memberIdx} />
                  <div className="min-w-0">
                    <div className="text-sm font-semibold text-gray-900 truncate">
                      {member.name}
                      {isCurrentUser && (
                        <span className="ml-1.5 text-[10px] font-semibold text-blue-600 bg-blue-100 px-1.5 py-0.5 rounded-full">
                          You
                        </span>
                      )}
                    </div>
                    {member.role && (
                      <div className="text-[11px] text-gray-400 truncate">{member.role}</div>
                    )}
                  </div>
                </div>

                {weekDays.map((day) => {
                  const entry = getEntry(member.email, day);
                  const cellKey = `${member.email}-${format(day, "yyyy-MM-dd")}`;
                  const isPickerOpen = picker === cellKey;

                  return (
                    <div key={cellKey} className="relative status-picker-zone px-0.5">
                      <StatusBadge
                        status={entry?.status}
                        onClick={() => handleCellClick(member, day)}
                        isEditable={isCurrentUser}
                      />
                      {isPickerOpen && (
                        <StatusPicker
                          isOpen={true}
                          onSelect={(status) => handleStatusSelect(member, day, status)}
                          onClose={() => setPicker(null)}
                          position={{ top: "100%", left: "50%", transform: "translateX(-50%)" }}
                        />
                      )}
                    </div>
                  );
                })}
              </motion.div>
            );
          })}
        </div>
      </div>
    </div>
  );
}