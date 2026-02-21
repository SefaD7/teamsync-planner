import React, { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { STATUS_CONFIG } from "./StatusBadge";
import { format, startOfWeek, addDays, addWeeks, addMonths, endOfMonth, endOfWeek, eachWeekOfInterval, isWithinInterval, getDay } from "date-fns";
import { CalendarRange, Repeat, Zap } from "lucide-react";

const DAY_NAMES = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"];

export default function BulkScheduleModal({ isOpen, onClose, onApply, currentWeekStart }) {
  const [status, setStatus] = useState("office");
  const [selectedDays, setSelectedDays] = useState([]);
  const [cadence, setCadence] = useState("week");
  const [cadenceLength, setCadenceLength] = useState("1");

  const toggleDay = (dayIndex) => {
    setSelectedDays((prev) =>
      prev.includes(dayIndex) ? prev.filter((d) => d !== dayIndex) : [...prev, dayIndex]
    );
  };

  const handleApply = () => {
    if (selectedDays.length === 0 || !status) return;

    const dates = [];
    let weeks = 1;

    if (cadence === "month") {
      weeks = parseInt(cadenceLength) * 4;
    } else if (cadence === "quarter") {
      weeks = parseInt(cadenceLength) * 13;
    } else if (cadence === "year") {
      weeks = parseInt(cadenceLength) * 52;
    } else {
      weeks = parseInt(cadenceLength) || 1;
    }

    for (let w = 0; w < weeks; w++) {
      const weekStart = addWeeks(currentWeekStart, w);
      selectedDays.forEach((dayIdx) => {
        const date = addDays(weekStart, dayIdx);
        dates.push(format(date, "yyyy-MM-dd"));
      });
    }

    onApply({ status, dates });
    onClose();
    setSelectedDays([]);
    setCadence("week");
    setCadenceLength("1");
  };

  const getCadenceLabel = () => {
    const len = parseInt(cadenceLength) || 1;
    if (cadence === "week") return `${len} week${len > 1 ? "s" : ""}`;
    if (cadence === "month") return `${len} month${len > 1 ? "s" : ""}`;
    if (cadence === "quarter") return `${len} quarter${len > 1 ? "s" : ""}`;
    if (cadence === "year") return `${len} year${len > 1 ? "s" : ""}`;
    return "";
  };

  const totalDays = selectedDays.length * (
    cadence === "month" ? (parseInt(cadenceLength) || 1) * 4 :
    cadence === "quarter" ? (parseInt(cadenceLength) || 1) * 13 :
    cadence === "year" ? (parseInt(cadenceLength) || 1) * 52 :
    (parseInt(cadenceLength) || 1)
  );

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[480px]">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-xl">
            <CalendarRange className="w-5 h-5 text-blue-600" />
            Bulk Schedule
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-6 py-4">
          <div className="space-y-2">
            <Label className="text-sm font-semibold text-gray-700">Status</Label>
            <div className="grid grid-cols-3 gap-2">
              {Object.entries(STATUS_CONFIG).map(([key, config]) => (
                <button
                  key={key}
                  onClick={() => setStatus(key)}
                  className={`flex items-center justify-center gap-2 px-3 py-3 rounded-xl border-2 
                    transition-all font-medium text-sm
                    ${status === key
                      ? `${config.bg} ${config.border} ${config.text} shadow-sm`
                      : "border-gray-200 text-gray-500 hover:border-gray-300"
                    }`}
                >
                  <span className="text-lg">{config.emoji}</span>
                  <span>{config.label}</span>
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-2">
            <Label className="text-sm font-semibold text-gray-700">Select Days</Label>
            <div className="flex flex-wrap gap-2">
              {DAY_NAMES.map((day, idx) => (
                <button
                  key={day}
                  onClick={() => toggleDay(idx)}
                  className={`px-4 py-2 rounded-lg border-2 text-sm font-medium transition-all
                    ${selectedDays.includes(idx)
                      ? "border-blue-500 bg-blue-50 text-blue-700"
                      : "border-gray-200 text-gray-500 hover:border-gray-300"
                    }`}
                >
                  {day.slice(0, 3)}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-2">
            <Label className="text-sm font-semibold text-gray-700 flex items-center gap-1.5">
              <Repeat className="w-3.5 h-3.5" />
              Repeat for
            </Label>
            <div className="flex gap-2">
              <Select value={cadenceLength} onValueChange={setCadenceLength}>
                <SelectTrigger className="w-20">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {[1, 2, 3, 4, 5, 6].map((n) => (
                    <SelectItem key={n} value={String(n)}>{n}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <Select value={cadence} onValueChange={setCadence}>
                <SelectTrigger className="flex-1">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="week">Week(s)</SelectItem>
                  <SelectItem value="month">Month(s)</SelectItem>
                  <SelectItem value="quarter">Quarter(s)</SelectItem>
                  <SelectItem value="year">Year</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          {selectedDays.length > 0 && (
            <div className="bg-blue-50 rounded-xl p-3 flex items-center gap-2">
              <Zap className="w-4 h-4 text-blue-600" />
              <span className="text-sm text-blue-700">
                This will set <strong>{totalDays} days</strong> to{" "}
                <strong>{STATUS_CONFIG[status].emoji} {STATUS_CONFIG[status].label}</strong>{" "}
                over {getCadenceLabel()}, starting from the current week.
              </span>
            </div>
          )}
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={onClose}>Cancel</Button>
          <Button
            onClick={handleApply}
            disabled={selectedDays.length === 0}
            className="bg-blue-600 hover:bg-blue-700"
          >
            Apply Schedule
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}