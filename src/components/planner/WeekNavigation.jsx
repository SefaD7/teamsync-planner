import React from "react";
import { Button } from "@/components/ui/button";
import { ChevronLeft, ChevronRight, CalendarDays } from "lucide-react";
import { format, startOfWeek, endOfWeek, isThisWeek } from "date-fns";
import { motion } from "framer-motion";

export default function WeekNavigation({ currentDate, onPrev, onNext, onToday }) {
  const weekStart = startOfWeek(currentDate, { weekStartsOn: 1 });
  const weekEnd = endOfWeek(currentDate, { weekStartsOn: 1 });
  const isCurrent = isThisWeek(currentDate, { weekStartsOn: 1 });

  return (
    <div className="flex items-center gap-3">
      <Button
        variant="outline"
        size="icon"
        onClick={onPrev}
        className="rounded-full h-9 w-9 border-gray-200 hover:bg-gray-50"
      >
        <ChevronLeft className="w-4 h-4" />
      </Button>

      <motion.div
        key={weekStart.toISOString()}
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex items-center gap-2"
      >
        <span className="text-lg font-bold text-gray-900">
          {format(weekStart, "MMM d")} – {format(weekEnd, "MMM d, yyyy")}
        </span>
        {isCurrent && (
          <span className="px-2 py-0.5 bg-blue-100 text-blue-700 text-xs font-semibold rounded-full">
            This Week
          </span>
        )}
      </motion.div>

      <Button
        variant="outline"
        size="icon"
        onClick={onNext}
        className="rounded-full h-9 w-9 border-gray-200 hover:bg-gray-50"
      >
        <ChevronRight className="w-4 h-4" />
      </Button>

      {!isCurrent && (
        <Button
          variant="ghost"
          size="sm"
          onClick={onToday}
          className="text-blue-600 hover:text-blue-700 hover:bg-blue-50 gap-1.5 ml-1"
        >
          <CalendarDays className="w-3.5 h-3.5" />
          Today
        </Button>
      )}
    </div>
  );
}