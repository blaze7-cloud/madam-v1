import React, { useState } from "react";
import {
  Bell,
  Plus,
  Sparkles,
  Check,
  Calendar as CalendarIcon,
} from "lucide-react";
import { useCycle, formatDateKey } from "@/src/lib/cycle/cycle-context";
import { useAuth } from "@/src/lib/firebase/auth-context";
import { CycleRingDisplay } from "@/src/components/dashboard/CycleRingDisplay";
import { getFirstName } from "@/src/lib/utils";
import type { NavTab } from "@/src/components/layout/Navbar";

interface DashboardPageProps {
  onNavigate: (tab: NavTab) => void;
}

export const DashboardPage: React.FC<DashboardPageProps> = ({ onNavigate }) => {
  const {
    profile,
    currentCycleDay,
    currentPhase,
    currentPhaseTitle,
    daysUntilNextPeriod,
    isPeriodLate,
    daysLate,
    isPeriodActiveToday,
    dynamicAverageCycleLength,
    dailyLogs,
    openLogModal,
    startNewPeriod,
  } = useCycle();

  const { user } = useAuth();
  const todayKey = formatDateKey();
  const todayLog = dailyLogs[todayKey];
  const [showNotificationsModal, setShowNotificationsModal] = useState(false);

  const cycleLength = dynamicAverageCycleLength || profile.averageCycleLength || 28;
  const rawName =
    profile.displayName && profile.displayName !== "Sarah"
      ? profile.displayName
      : user?.displayName || (user?.email ? user.email.split("@")[0] : "Amara");
  const firstName = getFirstName(rawName);

  const greetingTime = (() => {
    const hour = new Date().getHours();
    if (hour < 12) return "GOOD MORNING";
    if (hour < 17) return "GOOD AFTERNOON";
    return "GOOD EVENING";
  })();

  // Pre-populated default symptom options if user hasn't selected custom ones yet
  const activeSymptoms = todayLog && todayLog.symptoms.length > 0
    ? todayLog.symptoms.map((s) => s.replace("_", " "))
    : ["Mild cramps", "Tender breasts", "Good mood"];

  const handleSymptomClick = (symptomName: string) => {
    openLogModal(todayKey);
  };

  return (
    <div className="w-full max-w-md mx-auto px-2 sm:px-4 pb-28 pt-2 sm:pt-4 flex flex-col justify-between select-none">
      {/* Top Header: Greeting, Status, and Notification Bell */}
      <header className="flex items-center justify-between pt-1 mb-5 sm:mb-6">
        <div>
          <span className="text-[11px] sm:text-xs font-bold tracking-[0.2em] text-[#8C6D77] uppercase block mb-1">
            {greetingTime}
          </span>
          <h1
            id="home-greeting-username"
            className="text-3xl sm:text-4xl font-bold text-[#2E0513] font-serif-brand tracking-tight"
            style={{ fontFamily: "'Fraunces', 'Playfair Display', Georgia, serif" }}
          >
            {firstName}
          </h1>
        </div>

        {/* Right Header Icons */}
        <div className="flex items-center gap-2.5">
          {/* Notification Bell with Gold Badge */}
          <button
            type="button"
            id="home-notification-bell"
            onClick={() => setShowNotificationsModal(true)}
            aria-label="Notifications"
            className="relative w-11 h-11 sm:w-12 sm:h-12 rounded-full bg-white border border-rose-100/80 shadow-xs hover:shadow-sm flex items-center justify-center text-[#2E0513] transition-transform active:scale-95"
          >
            <Bell className="w-5 h-5 text-[#2E0513]/85" />
            {/* Warm Gold Indicator Dot matching reference */}
            <span className="absolute top-3 right-3 w-2 h-2 rounded-full bg-[#DE9B35] ring-2 ring-white shadow-xs" />
          </button>
        </div>
      </header>

      {/* Main Cycle Dial Display matching screenshot */}
      <section aria-label="Cycle Progress Dial" className="my-1 sm:my-2">
        <CycleRingDisplay
          currentDay={currentCycleDay || 14}
          totalDays={cycleLength || 28}
          phaseTitle={currentPhaseTitle || "OVULATION"}
          isFertile={currentPhase === "ovulatory"}
        />
      </section>

      {/* Two Metric Summary Cards (NEXT PERIOD & CYCLE AVG.) */}
      <section
        aria-label="Cycle Key Metrics"
        className="grid grid-cols-2 gap-3 sm:gap-4 my-6"
      >
        {/* Card 1: Next Period */}
        <div
          id="card-next-period"
          onClick={() => onNavigate("calendar")}
          className={`rounded-[26px] p-5 sm:p-6 border shadow-xs transition-all cursor-pointer ${
            isPeriodLate
              ? "bg-[#FFF1F2] border-[#FECDD3] hover:border-[#FDA4AF]"
              : "bg-white border-rose-100/70 hover:border-rose-200"
          }`}
        >
          <span className="text-[10px] sm:text-[11px] font-bold tracking-[0.15em] text-[#8C6D77] uppercase block mb-1.5">
            NEXT PERIOD
          </span>
          <p
            className={`text-2xl sm:text-[28px] font-bold font-serif-brand tracking-tight leading-tight ${
              isPeriodLate ? "text-[#BE123C]" : "text-[#2E0513]"
            }`}
            style={{ fontFamily: "'Fraunces', 'Playfair Display', Georgia, serif" }}
          >
            {isPeriodLate
              ? `${daysLate} ${daysLate === 1 ? "day" : "days"} late`
              : daysUntilNextPeriod === 0
              ? "Due today"
              : `in ${daysUntilNextPeriod} ${daysUntilNextPeriod === 1 ? "day" : "days"}`}
          </p>
        </div>

        {/* Card 2: Cycle Average */}
        <div
          id="card-cycle-average"
          onClick={() => onNavigate("profile")}
          className="bg-white rounded-[26px] p-5 sm:p-6 border border-rose-100/70 shadow-xs hover:border-rose-200 transition-all cursor-pointer"
        >
          <span className="text-[10px] sm:text-[11px] font-bold tracking-[0.15em] text-[#8C6D77] uppercase block mb-1.5">
            CYCLE AVG.
          </span>
          <p
            className="text-2xl sm:text-[28px] font-bold text-[#2E0513] font-serif-brand tracking-tight leading-tight"
            style={{ fontFamily: "'Fraunces', 'Playfair Display', Georgia, serif" }}
          >
            {cycleLength} days
          </p>
        </div>
      </section>

      {/* Quick Period Logging Status / Action Banner */}
      <section aria-label="Period Flow Control" className="mb-4">
        {isPeriodActiveToday ? (
          <div
            onClick={() => openLogModal(todayKey)}
            className="w-full p-4 rounded-2xl bg-[#FFF1F2] border border-[#FECDD3] flex items-center justify-between cursor-pointer hover:bg-[#FFE4E6] transition-colors"
          >
            <div className="flex items-center gap-3">
              <span className="w-9 h-9 rounded-xl bg-[#BE123C] text-white flex items-center justify-center font-bold text-sm shadow-xs">
                🩸
              </span>
              <div>
                <p className="text-xs font-bold text-[#881337]">Period Flow Active Today</p>
                <p className="text-[11px] text-[#9F1239]">Cycle Day {currentCycleDay} • Tap to adjust flow or symptoms</p>
              </div>
            </div>
            <span className="text-xs font-bold text-[#881337] underline">Edit</span>
          </div>
        ) : (
          <div className="w-full p-3.5 rounded-2xl bg-white border border-rose-100 flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <span className="text-lg">🩸</span>
              <span className="text-xs font-medium text-gray-700">Did your period start today?</span>
            </div>
            <button
              type="button"
              onClick={() => startNewPeriod(todayKey)}
              className="px-3.5 py-1.5 rounded-xl bg-[#FFF1F2] hover:bg-[#FFE4E6] text-[#881337] border border-[#FECDD3] text-xs font-bold transition-all hover:scale-105 active:scale-95"
            >
              Start Period
            </button>
          </div>
        )}
      </section>

      {/* Recent Symptoms Section */}
      <section aria-label="Recent Symptoms" className="my-2">
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-xs sm:text-sm font-bold tracking-[0.15em] text-[#8C6D77] uppercase">
            RECENT SYMPTOMS
          </h2>
          <button
            type="button"
            onClick={() => openLogModal(todayKey)}
            className="text-xs font-semibold text-[#881337] hover:underline"
          >
            {todayLog ? "Edit" : "+ Add"}
          </button>
        </div>

        {/* Symptom Pill Chips matching design reference */}
        <div className="flex flex-wrap gap-2.5 sm:gap-3">
          {activeSymptoms.map((symptom, idx) => (
            <button
              key={`${symptom}-${idx}`}
              type="button"
              id={`home-symptom-chip-${idx}`}
              onClick={() => handleSymptomClick(symptom)}
              className="px-4 sm:px-5 py-2.5 rounded-full bg-[#FFF0F3] border border-[#F7CCD7] text-[#67132C] hover:bg-[#FFE4EB] text-xs sm:text-sm font-semibold tracking-normal transition-all active:scale-95 shadow-xs"
            >
              {symptom}
            </button>
          ))}
        </div>
      </section>

      {/* Floating Action Button: "+ Log today" */}
      <div className="flex justify-end mt-6 sm:mt-8">
        <button
          type="button"
          id="home-floating-log-btn"
          onClick={() => openLogModal(todayKey)}
          className="px-6 py-3.5 rounded-full bg-gradient-to-r from-[#9E2A4B] to-[#7E1B38] hover:from-[#A8385A] hover:to-[#881337] text-white font-bold text-sm sm:text-base flex items-center gap-2 shadow-lg shadow-rose-950/25 transition-all hover:scale-[1.02] active:scale-95 cursor-pointer"
        >
          <Plus className="w-5 h-5 stroke-[2.5]" />
          <span>Log today</span>
        </button>
      </div>

      {/* Notification Preview Sheet/Modal if user clicks Bell */}
      {showNotificationsModal && (
        <div
          className="fixed inset-0 z-50 bg-black/40 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => setShowNotificationsModal(false)}
        >
          <div
            className="bg-white rounded-3xl p-6 max-w-sm w-full shadow-2xl border border-rose-100 space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-[#DE9B35]" />
                <h3 className="font-bold text-gray-900 text-sm">Cycle Insights</h3>
              </div>
              <button
                type="button"
                onClick={() => setShowNotificationsModal(false)}
                className="text-xs text-gray-400 hover:text-gray-700"
              >
                Close
              </button>
            </div>
            <p className="text-xs text-gray-600 leading-relaxed">
              Your fertile window is active today. Estrogen is near its peak, which naturally boosts energy, verbal fluency, and social confidence.
            </p>
            <div className="pt-2">
              <button
                type="button"
                onClick={() => {
                  setShowNotificationsModal(false);
                  onNavigate("fertility");
                }}
                className="w-full py-2.5 rounded-xl bg-[#FFF0F3] text-[#881337] font-bold text-xs border border-rose-200"
              >
                View Fertility Radar
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
