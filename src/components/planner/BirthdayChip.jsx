import React, { useState } from "react";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { motion } from "framer-motion";

export default function BirthdayChip({ members, isWeekend = false }) {
  const names = members.map((m) => m.name);
  const label = names.length === 1 ? names[0] : `${names[0]} +${names.length - 1}`;

  return (
    <Popover>
      <PopoverTrigger asChild>
        <motion.button
          animate={{ scale: [1, 1.08, 1], rotate: [0, -3, 3, 0] }}
          transition={{ duration: 1.6, repeat: Infinity, ease: "easeInOut" }}
          whileHover={{ scale: 1.12 }}
          whileTap={{ scale: 0.97 }}
          className={`flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold w-full justify-center mt-0.5 shadow-sm
            ${isWeekend
              ? "bg-amber-200 text-amber-800 border border-amber-300"
              : "bg-pink-200 text-pink-800 border border-pink-300"
            }`}
        >
          <span>🎂</span>
          <span className="truncate max-w-[80px]">{isWeekend ? "🎉 Weekend!" : label}</span>
        </motion.button>
      </PopoverTrigger>
      <PopoverContent className="w-56 p-3" side="bottom">
        <div className="space-y-1.5">
          <div className="font-semibold text-gray-900 text-sm flex items-center gap-1.5">
            🎂 {isWeekend ? "Weekend Birthday!" : "Birthday"}
          </div>
          {isWeekend && (
            <p className="text-xs text-amber-600 font-medium">
              Their birthday falls on a weekend — celebrate on Friday!
            </p>
          )}
          {names.map((name, i) => (
            <div key={i} className="text-sm text-gray-700 flex items-center gap-1.5">
              <span>🎉</span> {name}
            </div>
          ))}
        </div>
      </PopoverContent>
    </Popover>
  );
}