import React, { useState } from "react";
import {
  ChevronLeft,
  ChevronRight,
  Droplet,
  Sparkles,
  Calendar as CalendarIcon,
  Plus,
  Flame,
  Clock,
  CheckCircle2,
  Trash2,
  Edit3,
} from "lucide-react";
import { useCycle, formatDateKey, addDaysToDate, daysBetween } from "@/src/lib/cycle/cycle-context";

export const CycleCalendarPage: React.FC = () => {
  const {
    profile,
    cycles,
    dailyLogs,
    openLogModal,
    startNewPeriod,
    deleteCycle,
    ovulationDate,
    fertileWindowStart,
    fertileWindowEnd,
    nextPeriodDate,
    currentCycleDay,
  } = useCycle();

  const [currentDate, setCurrentDate] = useState<Date>(new Date());
  const [selectedDate, setSelectedDate] = useState<string>(formatDateKey());

  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();

  // Navigation handlers
  const handlePrevMonth = () => {
    setCurrentDate(new Date(year, month - 1, 1));
  };

  const handleNextMonth = () => {
    setCurrentDate(new Date(year, month + 1, 1));
  };

  const handleToday = () => {
    const today = new Date();
    setCurrentDate(today);
    setSelectedDate(formatDateKey(today));
  };

  // Calendar Calculation Helpers
  const firstDayIndex = new Date(year, month, 1).getDay(); // 0 (Sun) to 6 (Sat)
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const daysInPrevMonth = new Date(year, month, 0).getDate();

  // Selected date's log
  const selectedLog = dailyLogs[selectedDate];
  const matchingCycle = cycles.find((c) => c.startDate === selectedDate);

  // Helper to check if a specific date string is a period day
  const isPeriodDay = (dateStr: string) => {
    // 1. Direct log check
    if (dailyLogs[dateStr]?.flow && dailyLogs[dateStr]?.flow !== "none") {
      return true;
    }
    // 2. Cycle records check
    for (const cycle of cycles) {
      const diff = daysBetween(cycle.startDate, dateStr);
      const pLen = cycle.periodLength || profile.averagePeriodLength || 5;
      if (diff >= 0 && diff < pLen) {
        return true;
      }
    }
    return false;
  };

  // Helper to check if a date is inside fertile window
  const isFertileDay = (dateStr: string) => {
    return dateStr >= fertileWindowStart && dateStr <= fertileWindowEnd;
  };

  const isOvulationDay = (dateStr: string) => {
    return dateStr === ovulationDate;
  };

  const isPredictedPeriodDay = (dateStr: string) => {
    const diff = daysBetween(nextPeriodDate, dateStr);
    const pLen = profile.averagePeriodLength || 5;
    return diff >= 0 && diff < pLen;
  };

  // Generate grid calendar days
  const calendarCells = [];

  // Previous month trailing days
  for (let i = firstDayIndex - 1; i >= 0; i--) {
    const d = daysInPrevMonth - i;
    const dateStr = formatDateKey(new Date(year, month - 1, d));
    calendarCells.push({
      dateStr,
      dayNumber: d,
      isCurrentMonth: false,
    });
  }

  // Current month days
  for (let d = 1; d <= daysInMonth; d++) {
    const dateStr = formatDateKey(new Date(year, month, d));
    calendarCells.push({
      dateStr,
      dayNumber: d,
      isCurrentMonth: true,
    });
  }

  // Next month leading days to complete grid
  const remainingCells = 42 - calendarCells.length;
  for (let d = 1; d <= remainingCells; d++) {
    const dateStr = formatDateKey(new Date(year, month + 1, d));
    calendarCells.push({
      dateStr,
      dayNumber: d,
      isCurrentMonth: false,
    });
  }

  const monthNames = [
    "January", "February", "March", "April", "May", "June",
    "July", "August", "September", "October", "November", "December",
  ];

  return (
    <div className="space-y-8 animate-in fade-in duration-300">
      {/* Header Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-6 rounded-3xl border border-gray-100 shadow-xs">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-[#BE123C]">
            Cycle Tracking & History
          </span>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-gray-900 tracking-tight mt-0.5">
            Interactive Cycle Calendar
          </h1>
          <p className="text-sm text-gray-500 mt-1">
            Tap any date to log flow, record physical sensations, or view past entries.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => openLogModal(selectedDate)}
            className="px-5 py-2.5 rounded-2xl bg-[#BE123C] hover:bg-[#9F1239] text-white text-xs font-bold shadow-md shadow-rose-200 transition-all flex items-center gap-2"
          >
            <Plus className="w-4 h-4 stroke-[3]" />
            <span>Log for Selected Date</span>
          </button>
        </div>
      </div>

      {/* Main Grid: Calendar & Day Detail Drawer */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Left Column: Full Month Grid (8 Cols) */}
        <div className="lg:col-span-8 bg-white rounded-3xl p-6 sm:p-8 border border-gray-100 shadow-xs">
          {/* Month Navigation */}
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-3">
              <h2 className="text-xl font-bold text-gray-900">
                {monthNames[month]} {year}
              </h2>
              <button
                type="button"
                onClick={handleToday}
                className="px-2.5 py-1 text-xs font-bold text-gray-600 hover:text-gray-900 bg-gray-100 hover:bg-gray-200 rounded-lg transition-colors"
              >
                Today
              </button>
            </div>

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={handlePrevMonth}
                className="p-2 rounded-xl border border-gray-200 hover:bg-gray-50 text-gray-700 transition-colors"
                aria-label="Previous Month"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={handleNextMonth}
                className="p-2 rounded-xl border border-gray-200 hover:bg-gray-50 text-gray-700 transition-colors"
                aria-label="Next Month"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Day of Week Headers */}
          <div className="grid grid-cols-7 text-center mb-2">
            {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((day) => (
              <div
                key={day}
                className="text-xs font-bold text-gray-400 uppercase tracking-wider py-2"
              >
                {day}
              </div>
            ))}
          </div>

          {/* Calendar Day Cells */}
          <div className="grid grid-cols-7 gap-1.5 sm:gap-2">
            {calendarCells.map((cell, idx) => {
              const isToday = cell.dateStr === formatDateKey();
              const isSelected = cell.dateStr === selectedDate;
              const hasPeriod = isPeriodDay(cell.dateStr);
              const hasPredictedPeriod = isPredictedPeriodDay(cell.dateStr);
              const isFertile = isFertileDay(cell.dateStr);
              const isOvulation = isOvulationDay(cell.dateStr);
              const dayLog = dailyLogs[cell.dateStr];
              const hasSymptoms = dayLog && dayLog.symptoms && dayLog.symptoms.length > 0;

              return (
                <button
                  key={`${cell.dateStr}-${idx}`}
                  type="button"
                  onClick={() => setSelectedDate(cell.dateStr)}
                  className={`min-h-[56px] sm:min-h-[72px] p-1.5 sm:p-2 rounded-2xl border transition-all flex flex-col justify-between text-left relative ${
                    isSelected
                      ? "ring-2 ring-[#BE123C] border-[#BE123C] z-10 shadow-xs"
                      : "border-gray-100 hover:border-gray-300"
                  } ${
                    !cell.isCurrentMonth
                      ? "opacity-30 bg-gray-50/50"
                      : hasPeriod
                      ? "bg-[#FFF1F2] border-rose-200"
                      : isOvulation
                      ? "bg-amber-50/80 border-amber-200"
                      : isFertile
                      ? "bg-purple-50/70 border-purple-100"
                      : hasPredictedPeriod
                      ? "bg-rose-50/40 border-dashed border-rose-200"
                      : "bg-white hover:bg-gray-50"
                  }`}
                >
                  <div className="flex items-center justify-between w-full">
                    <span
                      className={`text-xs font-bold leading-none ${
                        isToday
                          ? "w-6 h-6 rounded-full bg-[#BE123C] text-white flex items-center justify-center -ml-0.5 -mt-0.5"
                          : hasPeriod
                          ? "text-[#BE123C]"
                          : isFertile
                          ? "text-purple-900"
                          : "text-gray-700"
                      }`}
                    >
                      {cell.dayNumber}
                    </span>

                    {/* Ovulation Indicator */}
                    {isOvulation && cell.isCurrentMonth && (
                      <span className="w-2 h-2 rounded-full bg-amber-500" title="Estimated Ovulation" />
                    )}
                  </div>

                  {/* Cell Indicators Bottom Row */}
                  <div className="flex items-center gap-1 mt-1">
                    {hasPeriod && (
                      <span className="inline-block w-2 h-2 rounded-full bg-[#BE123C]" title="Period Day" />
                    )}
                    {hasPredictedPeriod && !hasPeriod && (
                      <span className="inline-block w-2 h-2 rounded-full border border-[#BE123C] bg-white" title="Predicted Period" />
                    )}
                    {hasSymptoms && (
                      <span className="inline-block w-1.5 h-1.5 rounded-full bg-indigo-500" title="Logged Symptoms" />
                    )}
                    {dayLog?.basalBodyTemp && (
                      <span className="text-[9px] font-mono text-gray-500 font-bold hidden sm:inline">
                        {dayLog.basalBodyTemp}°
                      </span>
                    )}
                  </div>
                </button>
              );
            })}
          </div>

          {/* Calendar Legend */}
          <div className="flex flex-wrap items-center gap-4 sm:gap-6 pt-6 mt-6 border-t border-gray-100 text-xs text-gray-500">
            <div className="flex items-center gap-2">
              <span className="w-3 h-3 rounded-full bg-[#BE123C]" />
              <span>Period Flow</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="w-3 h-3 rounded-full bg-purple-400" />
              <span>Fertile Window</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="w-3 h-3 rounded-full bg-amber-500" />
              <span>Ovulation Day</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="w-3 h-3 rounded-full bg-indigo-500" />
              <span>Symptoms Logged</span>
            </div>
          </div>
        </div>

        {/* Right Column: Selected Day Log Inspector (4 Cols) */}
        <div className="lg:col-span-4 space-y-6">
          <div className="bg-white rounded-3xl p-6 border border-gray-100 shadow-xs">
            <div className="flex items-center justify-between pb-4 border-b border-gray-100">
              <div>
                <span className="text-[10px] font-bold uppercase tracking-wider text-gray-400">
                  Day Inspector
                </span>
                <h3 className="text-base font-bold text-gray-900 mt-0.5">
                  {selectedDate}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => openLogModal(selectedDate)}
                className="px-3 py-1.5 bg-[#FFF1F2] hover:bg-rose-100 text-[#BE123C] rounded-xl text-xs font-bold flex items-center gap-1 transition-colors"
              >
                <Edit3 className="w-3.5 h-3.5" />
                {selectedLog ? "Edit" : "Log"}
              </button>
            </div>

            {/* Day Inspection Details */}
            <div className="py-4 space-y-4">
              {/* Biological Phase status for this date */}
              <div className="p-3 bg-gray-50 rounded-2xl border border-gray-100 text-xs">
                <span className="text-[10px] font-bold uppercase text-gray-400 block mb-1">
                  Status on this date
                </span>
                <p className="font-semibold text-gray-800">
                  {isPeriodDay(selectedDate)
                    ? "Menstrual Period Active"
                    : isOvulationDay(selectedDate)
                    ? "Estimated Ovulation Window"
                    : isFertileDay(selectedDate)
                    ? "Fertile Window"
                    : "Follicular / Luteal Phase"}
                </p>
              </div>

              {/* Quick Period Start / Remove Cycle Action */}
              <div className="pt-1">
                {matchingCycle ? (
                  <button
                    type="button"
                    onClick={() => {
                      if (confirm(`Remove the period start record on ${selectedDate}?`)) {
                        deleteCycle(matchingCycle.id);
                      }
                    }}
                    className="w-full py-2 px-3 text-xs font-semibold text-rose-600 bg-rose-50 hover:bg-rose-100 rounded-xl transition-colors flex items-center justify-center gap-1.5"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    Remove Cycle Start on {selectedDate}
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => startNewPeriod(selectedDate)}
                    className="w-full py-2 px-3 text-xs font-bold text-[#881337] bg-[#FFF1F2] hover:bg-[#FFE4E6] border border-[#FECDD3] rounded-xl transition-colors flex items-center justify-center gap-1.5"
                  >
                    <Droplet className="w-3.5 h-3.5 fill-[#BE123C] text-[#BE123C]" />
                    Mark Period Started on {selectedDate}
                  </button>
                )}
              </div>

              {selectedLog ? (
                <div className="space-y-3">
                  <div>
                    <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider block mb-1">
                      Flow Level
                    </span>
                    <span className="text-xs font-bold px-2.5 py-1 bg-rose-50 text-[#881337] rounded-lg border border-rose-200 capitalize inline-block">
                      {selectedLog.flow || "None"}
                    </span>
                  </div>

                  {selectedLog.basalBodyTemp && (
                    <div>
                      <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider block mb-1">
                        Basal Temperature
                      </span>
                      <span className="text-xs font-mono font-bold text-gray-800">
                        {selectedLog.basalBodyTemp} °C
                      </span>
                    </div>
                  )}

                  {selectedLog.cervicalMucus && (
                    <div>
                      <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider block mb-1">
                        Cervical Fluid
                      </span>
                      <span className="text-xs font-semibold text-gray-800 capitalize">
                        {selectedLog.cervicalMucus.replace("_", " ")}
                      </span>
                    </div>
                  )}

                  {selectedLog.symptoms && selectedLog.symptoms.length > 0 && (
                    <div>
                      <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider block mb-1.5">
                        Symptoms ({selectedLog.symptoms.length})
                      </span>
                      <div className="flex flex-wrap gap-1">
                        {selectedLog.symptoms.map((s) => (
                          <span
                            key={s}
                            className="px-2 py-0.5 bg-gray-100 text-gray-800 rounded-md text-[11px] font-medium capitalize"
                          >
                            {s.replace("_", " ")}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}

                  {selectedLog.moods && selectedLog.moods.length > 0 && (
                    <div>
                      <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider block mb-1.5">
                        Mood
                      </span>
                      <div className="flex flex-wrap gap-1">
                        {selectedLog.moods.map((m) => (
                          <span
                            key={m}
                            className="px-2 py-0.5 bg-purple-50 text-purple-800 rounded-md text-[11px] font-medium capitalize"
                          >
                            {m}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}

                  {selectedLog.notes && (
                    <div className="p-3 bg-gray-50 rounded-xl text-xs text-gray-600 italic border border-gray-100">
                      "{selectedLog.notes}"
                    </div>
                  )}
                </div>
              ) : (
                <div className="text-center py-6 text-xs text-gray-400">
                  <p>No symptoms or signals logged for {selectedDate}.</p>
                  <button
                    type="button"
                    onClick={() => openLogModal(selectedDate)}
                    className="mt-2 text-[#BE123C] font-bold hover:underline"
                  >
                    + Add log entry
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* Past Cycles History List */}
          <div className="bg-white rounded-3xl p-6 border border-gray-100 shadow-xs">
            <h3 className="text-base font-bold text-gray-900 mb-4 flex items-center gap-2">
              <Clock className="w-4 h-4 text-[#BE123C]" />
              Cycle Records ({cycles.length})
            </h3>
            <div className="space-y-2.5 max-h-60 overflow-y-auto pr-1">
              {cycles.map((c, i) => (
                <div
                  key={c.id || i}
                  className="p-3 rounded-2xl bg-gray-50 border border-gray-100 flex items-center justify-between text-xs"
                >
                  <div>
                    <span className="font-bold text-gray-800 block">
                      Started: {c.startDate}
                    </span>
                    <span className="text-[11px] text-gray-500">
                      Period: {c.periodLength || 5} days
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="px-2.5 py-1 bg-white rounded-xl font-mono text-xs font-bold text-gray-700 border border-gray-200">
                      {c.cycleLength || 28}d cycle
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        if (confirm(`Delete cycle record started on ${c.startDate}?`)) {
                          deleteCycle(c.id);
                        }
                      }}
                      className="p-1.5 rounded-lg text-gray-400 hover:text-rose-600 hover:bg-rose-50 transition-colors"
                      title="Delete cycle record"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
