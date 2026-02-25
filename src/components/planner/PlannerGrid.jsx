import React, { useState, useRef, useEffect } from "react";
import { format, isToday, isPast, isSameDay, getDay } from "date-fns";
import { motion } from "framer-motion";
import StatusBadge from "./StatusBadge";
import StatusPicker from "./StatusPicker";
import DaySummary from "./DaySummary";
import MemberAvatar from "./MemberAvatar";
import EventChip from "./EventChip";
import BirthdayChip from "./BirthdayChip";
import BirthdayCelebration from "./BirthdayCelebration";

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

  // Returns members whose birthday should be shown on this day.
  // If a birthday falls on Sat/Sun, it shows on the preceding Friday.
  const getBirthdayMembers = (day) => {
    const dayMonth = format(day, "MM-dd");
    const dayOfWeek = getDay(day); // 0=Sun, 6=Sat

    return members.filter((m) => {
      if (!m.birthday) return false;
      const bMonth = m.birthday.slice(5); // "MM-DD"

      // Actual birthday on this day
      if (bMonth === dayMonth) return true;

      // Birthday falls on Saturday → show on Friday (dayOfWeek===5)
      if (dayOfWeek === 5) {
        const sat = format(new Date(day.getFullYear(), day.getMonth(), day.getDate() + 1), "MM-dd");
        const sun = format(new Date(day.getFullYear(), day.getMonth(), day.getDate() + 2), "MM-dd");
        if (bMonth === sat || bMonth === sun) return true;
      }

      return false;
    });
  };

  const isWeekendBirthday = (member, day) => {
    if (!member.birthday) return false;
    const bMonth = member.birthday.slice(5);
    const dayOfWeek = getDay(day);
    if (dayOfWeek !== 5) return false;
    const sat = format(new Date(day.getFullYear(), day.getMonth(), day.getDate() + 1), "MM-dd");
    const sun = format(new Date(day.getFullYear(), day.getMonth(), day.getDate() + 2), "MM-dd");
    return bMonth === sat || bMonth === sun;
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

  const COL_WIDTH = "w-[13%]"; // 5 equal day columns

  return (
    <div ref={gridRef} className="overflow-x-auto">
      <table className="w-full min-w-[700px] border-separate border-spacing-0">
        <colgroup>
          <col style={{ width: "200px" }} />
          <col style={{ width: "calc((100% - 200px) / 5)" }} />
          <col style={{ width: "calc((100% - 200px) / 5)" }} />
          <col style={{ width: "calc((100% - 200px) / 5)" }} />
          <col style={{ width: "calc((100% - 200px) / 5)" }} />
          <col style={{ width: "calc((100% - 200px) / 5)" }} />
        </colgroup>

        <thead>
          {/* Day header */}
          <tr>
            <th className="pb-1 pr-1" />
            {weekDays.map((day) => {
              const event = getEvent(day);
              const today = isToday(day);
              const bMembers = getBirthdayMembers(day);
              const hasBirthday = bMembers.length > 0;
              const weekend = hasBirthday && bMembers.some((m) => isWeekendBirthday(m, day));
              return (
                <th key={day.toISOString()} className="pb-1 px-0.5 align-top">
                  <div
                    className={`text-center rounded-xl px-2 py-3 transition-all relative overflow-hidden
                      ${hasBirthday
                        ? weekend
                          ? "bg-gradient-to-b from-amber-50 to-orange-50 border-2 border-amber-300 shadow-lg shadow-amber-100"
                          : "bg-gradient-to-b from-pink-50 to-fuchsia-50 border-2 border-pink-300 shadow-lg shadow-pink-100"
                        : today
                        ? "bg-blue-600 text-white shadow-lg shadow-blue-200"
                        : "bg-gray-50 text-gray-700"
                      }`}
                  >
                    <BirthdayCelebration active={hasBirthday} />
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
                      <div className="mt-1.5 flex justify-center">
                        <EventChip event={event} />
                      </div>
                    )}
                    {(() => {
                      const bMembers = getBirthdayMembers(day);
                      if (bMembers.length === 0) return null;
                      const weekend = bMembers.some((m) => isWeekendBirthday(m, day));
                      return (
                        <div className="mt-1 flex justify-center">
                          <BirthdayChip members={bMembers} isWeekend={weekend} />
                        </div>
                      );
                    })()}
                  </div>
                </th>
              );
            })}
          </tr>

          {/* Summary row */}
          <tr>
            <th className="px-3 py-1 text-left">
              <span className="text-xs font-semibold text-gray-400 uppercase tracking-wider">Summary</span>
            </th>
            {weekDays.map((day) => (
              <th key={`sum-${day.toISOString()}`} className="py-1 px-0.5">
                <DaySummary entries={getDayEntries(day)} />
              </th>
            ))}
          </tr>
        </thead>

        <tbody>
          {members.map((member, memberIdx) => {
            const isCurrentUser = member.email === currentUserEmail;
            return (
              <motion.tr
                key={member.email}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: memberIdx * 0.03 }}
                className={isCurrentUser ? "" : "group"}
              >
                <td
                  className={`py-1 pr-1 rounded-l-xl
                    ${isCurrentUser ? "bg-blue-50/50" : "group-hover:bg-gray-50/50"}`}
                >
                  <div className={`flex items-center gap-2.5 px-2 py-1 rounded-xl
                    ${isCurrentUser ? "border-l border-y border-blue-100" : ""}`}
                    style={{ borderRight: "none" }}
                  >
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
                </td>

                {weekDays.map((day, dayIdx) => {
                  const entry = getEntry(member.email, day);
                  const cellKey = `${member.email}-${format(day, "yyyy-MM-dd")}`;
                  const isPickerOpen = picker === cellKey;
                  const isLast = dayIdx === 4;

                  return (
                    <td
                      key={cellKey}
                      className={`py-1 px-0.5
                        ${isCurrentUser ? "bg-blue-50/50" : "group-hover:bg-gray-50/50"}
                        ${isLast && isCurrentUser ? "rounded-r-xl" : ""}
                        ${isLast ? "pr-1" : ""}`}
                    >
                      <div className="relative status-picker-zone h-[44px]">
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
                    </td>
                  );
                })}
              </motion.tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}