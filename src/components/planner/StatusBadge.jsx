import React from "react";
import { motion } from "framer-motion";

const STATUS_CONFIG = {
  office: {
    emoji: "🏢",
    label: "Office",
    bg: "bg-emerald-100",
    border: "border-emerald-300",
    text: "text-emerald-800",
    dot: "bg-emerald-500",
  },
  wfh: {
    emoji: "🏡",
    label: "WFH",
    bg: "bg-amber-100",
    border: "border-amber-300",
    text: "text-amber-800",
    dot: "bg-amber-500",
  },
  leave: {
    emoji: "🏝️",
    label: "Leave",
    bg: "bg-rose-100",
    border: "border-rose-300",
    text: "text-rose-800",
    dot: "bg-rose-500",
  },
};

export { STATUS_CONFIG };

export default function StatusBadge({ status, compact = false, onClick, isEditable = false }) {
  if (!status) {
    return (
      <motion.button
        whileHover={isEditable ? { scale: 1.05 } : {}}
        whileTap={isEditable ? { scale: 0.95 } : {}}
        onClick={onClick}
        className={`w-full h-full min-h-[40px] rounded-lg border-2 border-dashed border-gray-200 
          flex items-center justify-center transition-all
          ${isEditable ? "hover:border-gray-400 hover:bg-gray-50 cursor-pointer" : "cursor-default"}`}
      >
        <span className="text-gray-300 text-xs">—</span>
      </motion.button>
    );
  }

  const config = STATUS_CONFIG[status];
  if (!config) return null;

  return (
    <motion.button
      initial={{ opacity: 0, scale: 0.8 }}
      animate={{ opacity: 1, scale: 1 }}
      whileHover={isEditable ? { scale: 1.05 } : {}}
      whileTap={isEditable ? { scale: 0.95 } : {}}
      onClick={onClick}
      className={`w-full h-full min-h-[40px] rounded-lg border ${config.bg} ${config.border} ${config.text}
        flex items-center justify-center gap-1 transition-all font-medium
        ${isEditable ? "cursor-pointer hover:shadow-md" : "cursor-default"}
        ${compact ? "text-xs px-1 py-0.5" : "text-sm px-2 py-1"}`}
    >
      <span>{config.emoji}</span>
      {!compact && <span>{config.label}</span>}
    </motion.button>
  );
}