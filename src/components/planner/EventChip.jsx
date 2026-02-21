import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";

export default function EventChip({ event }) {
  if (!event) return null;

  return (
    <Popover>
      <PopoverTrigger asChild>
        <motion.button
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          whileHover={{ scale: 1.05 }}
          className="inline-flex items-center gap-1 px-2 py-0.5 bg-purple-50 border border-purple-200 
            rounded-full text-[10px] font-medium text-purple-700 hover:bg-purple-100 
            transition-colors cursor-pointer max-w-full truncate"
        >
          <span>{event.emoji || "🎉"}</span>
          <span className="truncate">{event.title}</span>
        </motion.button>
      </PopoverTrigger>
      <PopoverContent className="w-72 p-4" side="bottom">
        <div className="space-y-2">
          <div className="flex items-center gap-2">
            <span className="text-2xl">{event.emoji || "🎉"}</span>
            <h4 className="font-bold text-gray-900">{event.title}</h4>
          </div>
          <p className="text-sm text-gray-600 leading-relaxed">{event.summary}</p>
        </div>
      </PopoverContent>
    </Popover>
  );
}