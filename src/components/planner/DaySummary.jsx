import React from "react";
import { STATUS_CONFIG } from "./StatusBadge";
import { motion } from "framer-motion";

export default function DaySummary({ entries }) {
  const counts = { office: 0, wfh: 0, leave: 0 };
  entries.forEach((e) => {
    if (e.status && counts[e.status] !== undefined) {
      counts[e.status]++;
    }
  });

  return (
    <div className="flex items-center gap-2 justify-center">
      {Object.entries(counts).map(([key, count]) => {
        if (count === 0) return null;
        const config = STATUS_CONFIG[key];
        return (
          <motion.div
            key={key}
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            className={`flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-semibold
              ${config.bg} ${config.text}`}
          >
            <span>{config.emoji}</span>
            <span>{count}</span>
          </motion.div>
        );
      })}
    </div>
  );
}