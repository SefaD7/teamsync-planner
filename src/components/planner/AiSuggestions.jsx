import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Sparkles, ChevronDown, ChevronUp, Loader2 } from "lucide-react";
import { base44 } from "@/api/base44Client";
import { Button } from "@/components/ui/button";
import { format } from "date-fns";

export default function AiSuggestions({ weekEntries, members, weekDays, events = [] }) {
  const [suggestions, setSuggestions] = useState(null);
  const [loading, setLoading] = useState(false);
  const [expanded, setExpanded] = useState(true);

  const generateSuggestions = async () => {
    setLoading(true);

    const daySummaries = weekDays.map((day) => {
      const dateStr = format(day, "yyyy-MM-dd");
      const dayName = format(day, "EEEE");
      const inOffice = [];
      const atHome = [];
      const onLeave = [];

      members.forEach((m) => {
        const entry = weekEntries.find(
          (e) => e.member_email === m.email && e.date === dateStr
        );
        if (entry?.status === "office") inOffice.push(m.name);
        else if (entry?.status === "wfh") atHome.push(m.name);
        else if (entry?.status === "leave") onLeave.push(m.name);
      });

      return `${dayName} (${format(day, "MMM d")}): In Office: ${inOffice.join(", ") || "None"} | WFH: ${atHome.join(", ") || "None"} | Leave: ${onLeave.join(", ") || "None"}`;
    });

    const eventsSummary = events.length > 0
      ? `\n\nNotable Events This Week:\n${events.map(e => `${e.date} – ${e.emoji || ""} ${e.title}: ${e.summary}`).join("\n")}`
      : "";

    const prompt = `You are a fun, creative team culture coordinator. Based on this team's weekly schedule, provide 3-4 short, specific, and fun suggestions for the team. Focus on days when many people are in the office together. Suggest things like team lunches, coffee catchups, after-work drinks, team meetings, collaborative sessions, etc. Be specific about which day and who could join. Keep each suggestion to 1-2 sentences max. Be playful and encouraging!

If there are notable events or holidays that week (e.g. St. Patrick's Day, Valentine's Day, a big sporting event), creatively tie your suggestions to those events where it makes sense — themed lunches, relevant activities, or fun nods to the occasion. Make the suggestions feel timely and culturally relevant.

Team Schedule:
${daySummaries.join("\n")}${eventsSummary}

Return as JSON with format: {"suggestions": [{"day": "Monday", "emoji": "🍕", "text": "suggestion text"}]}`;

    const result = await base44.integrations.Core.InvokeLLM({
      prompt,
      response_json_schema: {
        type: "object",
        properties: {
          suggestions: {
            type: "array",
            items: {
              type: "object",
              properties: {
                day: { type: "string" },
                emoji: { type: "string" },
                text: { type: "string" },
              },
            },
          },
        },
      },
    });

    const dayOrder = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"];
    const sorted = (result.suggestions || []).sort(
      (a, b) => dayOrder.indexOf(a.day) - dayOrder.indexOf(b.day)
    );
    setSuggestions(sorted);
    setLoading(false);
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-gradient-to-r from-violet-50 via-purple-50 to-fuchsia-50 rounded-2xl border border-purple-100 overflow-hidden"
    >
      <button
        onClick={() => setExpanded(!expanded)}
        className="w-full flex items-center justify-between px-5 py-4"
      >
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-violet-500 to-fuchsia-500 flex items-center justify-center">
            <Sparkles className="w-4 h-4 text-white" />
          </div>
          <span className="font-bold text-gray-900">AI Team Suggestions</span>
        </div>
        {expanded ? (
          <ChevronUp className="w-4 h-4 text-gray-400" />
        ) : (
          <ChevronDown className="w-4 h-4 text-gray-400" />
        )}
      </button>

      <AnimatePresence>
        {expanded && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="px-5 pb-4"
          >
            {!suggestions && !loading && (
              <Button
                onClick={generateSuggestions}
                className="bg-gradient-to-r from-violet-600 to-fuchsia-600 hover:from-violet-700 hover:to-fuchsia-700 text-white gap-2"
              >
                <Sparkles className="w-4 h-4" />
                Generate Team Suggestions
              </Button>
            )}

            {loading && (
              <div className="flex items-center gap-2 py-3">
                <Loader2 className="w-4 h-4 animate-spin text-purple-600" />
                <span className="text-sm text-purple-600 font-medium">
                  Thinking of fun ideas for your team...
                </span>
              </div>
            )}

            {suggestions && (
              <div className="space-y-2.5">
                {suggestions.map((s, i) => (
                  <motion.div
                    key={i}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: i * 0.1 }}
                    className="flex items-start gap-3 bg-white/60 backdrop-blur-sm rounded-xl px-4 py-3 border border-purple-100"
                  >
                    <span className="text-xl mt-0.5">{s.emoji}</span>
                    <div>
                      <span className="text-xs font-semibold text-purple-600 uppercase tracking-wider">
                        {s.day}
                      </span>
                      <p className="text-sm text-gray-700 mt-0.5">{s.text}</p>
                    </div>
                  </motion.div>
                ))}
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={generateSuggestions}
                  className="text-purple-600 hover:text-purple-700 hover:bg-purple-100 gap-1.5 mt-1"
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  Refresh suggestions
                </Button>
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}