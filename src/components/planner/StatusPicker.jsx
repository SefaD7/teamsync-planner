import React from "react";
import { motion, AnimatePresence } from "framer-motion";
import { STATUS_CONFIG } from "./StatusBadge";
import { X } from "lucide-react";

export default function StatusPicker({ isOpen, onSelect, onClose, position }) {
  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0, y: -5, scale: 0.95 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: -5, scale: 0.95 }}
        className="absolute z-50 bg-white rounded-xl shadow-2xl border border-gray-100 p-2 min-w-[160px]"
        style={position}
      >
        <div className="flex items-center justify-between px-2 pb-2 mb-1 border-b border-gray-100">
          <span className="text-xs font-semibold text-gray-500 uppercase tracking-wider">Set Status</span>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600 transition-colors">
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
        {Object.entries(STATUS_CONFIG).map(([key, config]) => (
          <motion.button
            key={key}
            whileHover={{ x: 4 }}
            onClick={() => onSelect(key)}
            className={`w-full flex items-center gap-2.5 px-3 py-2.5 rounded-lg transition-colors
              hover:${config.bg} group`}
          >
            <span className="text-lg">{config.emoji}</span>
            <span className="font-medium text-gray-700 group-hover:text-gray-900">{config.label}</span>
          </motion.button>
        ))}
        <motion.button
          whileHover={{ x: 4 }}
          onClick={() => onSelect(null)}
          className="w-full flex items-center gap-2.5 px-3 py-2.5 rounded-lg transition-colors
            hover:bg-gray-50 group mt-1 border-t border-gray-100 pt-2"
        >
          <span className="text-lg">❌</span>
          <span className="font-medium text-gray-400 group-hover:text-gray-600">Clear</span>
        </motion.button>
      </motion.div>
    </AnimatePresence>
  );
}