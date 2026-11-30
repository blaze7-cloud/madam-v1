import React, { useState } from "react";
import {
  Sparkles,
  ShieldAlert,
  Thermometer,
  Info,
  Droplet,
  Calendar,
  TrendingUp,
  CheckCircle2,
  AlertTriangle,
  HelpCircle,
} from "lucide-react";
import { useCycle, formatDateKey, addDaysToDate, daysBetween } from "@/src/lib/cycle/cycle-context";
import type { DailyLog } from "@/src/lib/firebase/types";

export const FertilityPage: React.FC = () => {
  const {
    profile,
    currentCycleDay,
    currentPhase,
    fertileWindowStart,
    fertileWindowEnd,
    ovulationDate,
    dataSufficiency,
    dailyLogs,
    openLogModal,
    cycles,
  } = useCycle();

  const [selectedFluid, setSelectedFluid] = useState<string>("egg_white");
  const todayStr = formatDateKey();

  const daysUntilOvulation = daysBetween(todayStr, ovulationDate);
  const isCurrentlyInFertileWindow = todayStr >= fertileWindowStart && todayStr <= fertileWindowEnd;
  const isOvulationToday = todayStr === ovulationDate;

  // Extract recent BBT data points for chart
  const recentLogsWithBbt = (Object.values(dailyLogs) as DailyLog[])
    .filter((log: DailyLog) => Boolean(log.basalBodyTemp))
    .sort((a: DailyLog, b: DailyLog) => new Date(a.date).getTime() - new Date(b.date).getTime())
    .slice(-14);

  // Confidence styling
  const confidenceBadge = {
    high_confidence: {
      color: "bg-emerald-100 text-emerald-800 border-emerald-200",
      label: "High Confidence",
      desc: "Based on 6+ consistently tracked cycles.",
    },
    moderate_confidence: {
      color: "bg-blue-100 text-blue-800 border-blue-200",
      label: "Moderate Confidence",
      desc: "Based on 3–5 logged cycles.",
    },
    low_confidence: {
      color: "bg-amber-100 text-amber-800 border-amber-200",
      label: "Initial Estimation",
      desc: "Calibrating with your first few cycles.",
    },
    insufficient_history: {
      color: "bg-rose-100 text-[#BE123C] border-rose-200",
      label: "Baseline Average Model",
      desc: "Using standard 28-day statistical averages. Keep logging to calibrate.",
    },
  }[dataSufficiency.confidence];

  return (
    <div className="space-y-8 animate-in fade-in duration-300">
      {/* Header */}
      <div className="bg-white p-6 rounded-3xl border border-gray-100 shadow-xs">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-[#BE123C]">
              Ovulation & Conception Science
            </span>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-gray-900 tracking-tight mt-0.5">
              Fertility & Ovulation Center
            </h1>
            <p className="text-sm text-gray-500 mt-1 max-w-2xl">
              Track the 6-day fertile window, monitor basal body temperature shifts, and analyze cervical fluid biomarkers.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <span
              className={`px-3 py-1.5 rounded-full text-xs font-bold border ${confidenceBadge.color}`}
            >
              {confidenceBadge.label}
            </span>
          </div>
        </div>

        {/* Domain Guardrail Disclaimer Banner */}
        <div className="mt-6 p-4 rounded-2xl bg-amber-50/70 border border-amber-200/80 flex items-start gap-3 text-xs text-amber-950">
          <ShieldAlert className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
          <div className="space-y-1">
            <p className="font-bold">Medical Prediction Disclaimer & Guardrail</p>
            <p className="text-[11px] text-amber-900 leading-relaxed">
              Fertility predictions are mathematical estimates derived from cycle averages. Natural biological variation in stress, illness, travel, and sleep can shift ovulation timing. This tool is not certified as a standalone contraceptive method.
            </p>
          </div>
        </div>
      </div>

      {/* Main Fertility Radar & Status */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Fertile Window Status Card (7 Cols) */}
        <div className="lg:col-span-7 bg-white rounded-3xl p-6 sm:p-8 border border-gray-100 shadow-xs space-y-6">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-bold text-gray-900 flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-amber-500" />
              Fertility Radar
            </h2>
            <span className="text-xs font-mono text-gray-400">
              Cycle Day {currentCycleDay}
            </span>
          </div>

          {/* Big Status Badge */}
          <div
            className={`p-6 rounded-3xl border text-center transition-all ${
              isOvulationToday
                ? "bg-amber-50 border-amber-300 text-amber-950"
                : isCurrentlyInFertileWindow
                ? "bg-purple-50 border-purple-200 text-purple-950"
                : "bg-gray-50 border-gray-100 text-gray-800"
            }`}
          >
            <span className="text-xs font-bold uppercase tracking-widest text-gray-400 block mb-1">
              Current Conception Probability
            </span>
            <h3 className="text-3xl font-extrabold tracking-tight">
              {isOvulationToday
                ? "Peak Ovulation Day 🌟"
                : isCurrentlyInFertileWindow
                ? "High Fertility Window 🌸"
                : "Low Conception Window 🌿"}
            </h3>
            <p className="text-xs mt-2 max-w-md mx-auto text-gray-600">
              {isOvulationToday
                ? "The mature ovum is released into the fallopian tube. Conception likelihood is at its biological peak today."
                : isCurrentlyInFertileWindow
                ? "Sperm can survive up to 5 days in fertile cervical fluid waiting for the upcoming ovulation."
                : "Hormones are currently outside the peak fertile zone."}
            </p>
          </div>

          {/* Timeline of the 6-day fertile window */}
          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-gray-500 mb-3">
              Upcoming 6-Day Fertile Timeline
            </h4>
            <div className="grid grid-cols-6 gap-2">
              {[-5, -4, -3, -2, -1, 0].map((offset) => {
                const dayStr = addDaysToDate(ovulationDate, offset);
                const isThisDayOvulation = offset === 0;
                const isToday = dayStr === todayStr;

                return (
                  <div
                    key={offset}
                    className={`p-2.5 rounded-2xl border text-center flex flex-col justify-between items-center min-h-[90px] ${
                      isToday
                        ? "ring-2 ring-[#BE123C] border-[#BE123C] bg-white"
                        : isThisDayOvulation
                        ? "bg-amber-100/60 border-amber-300"
                        : "bg-purple-50/50 border-purple-100"
                    }`}
                  >
                    <span className="text-[10px] font-bold uppercase text-gray-400">
                      {isThisDayOvulation ? "Peak" : `D-${Math.abs(offset)}`}
                    </span>
                    <span className="text-xs font-mono font-bold text-gray-800">
                      {dayStr.split("-").slice(1).join("/")}
                    </span>
                    <span
                      className={`text-[9px] font-bold px-1.5 py-0.5 rounded-md ${
                        isThisDayOvulation
                          ? "bg-amber-500 text-white"
                          : offset >= -2
                          ? "bg-purple-200 text-purple-900"
                          : "bg-gray-100 text-gray-600"
                      }`}
                    >
                      {isThisDayOvulation ? "Ovulation" : "Fertile"}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Date Range Summary Box */}
          <div className="p-4 rounded-2xl bg-gray-50 border border-gray-100 flex items-center justify-between text-xs">
            <div>
              <span className="text-gray-400 font-medium block">Estimated Fertile Window</span>
              <span className="font-bold text-gray-900 font-mono text-sm">
                {fertileWindowStart} → {fertileWindowEnd}
              </span>
            </div>
            <div className="text-right">
              <span className="text-gray-400 font-medium block">Ovulation Day</span>
              <span className="font-bold text-amber-700 font-mono text-sm">
                {ovulationDate}
              </span>
            </div>
          </div>
        </div>

        {/* Right Column: Basal Temperature (BBT) & Cervical Fluid (5 Cols) */}
        <div className="lg:col-span-5 space-y-6">
          {/* Basal Body Temperature Card */}
          <div className="bg-white rounded-3xl p-6 border border-gray-100 shadow-xs">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-base font-bold text-gray-900 flex items-center gap-2">
                <Thermometer className="w-4 h-4 text-[#BE123C]" />
                Basal Body Temp (BBT)
              </h3>
              <button
                type="button"
                onClick={() => openLogModal(todayStr)}
                className="text-xs font-bold text-[#BE123C] hover:underline"
              >
                + Log Temp
              </button>
            </div>

            <p className="text-xs text-gray-500 leading-relaxed mb-4">
              Progesterone causes a 0.3°C–0.5°C thermal jump immediately after ovulation occurs, confirming the shift into the luteal phase.
            </p>

            {/* BBT Simple Trend Line / List */}
            {recentLogsWithBbt.length > 0 ? (
              <div className="space-y-2">
                <div className="flex items-end justify-between h-28 pt-4 px-2 bg-gray-50 rounded-2xl border border-gray-100">
                  {recentLogsWithBbt.map((item) => {
                    const temp = item.basalBodyTemp || 36.4;
                    // Scale between 36.0 (0%) and 37.2 (100%)
                    const heightPercent = Math.max(10, Math.min(95, ((temp - 36.0) / 1.2) * 100));
                    const isLutealShift = temp >= 36.6;

                    return (
                      <div key={item.date} className="flex flex-col items-center gap-1 group">
                        <span className="text-[8px] font-mono text-gray-500 opacity-0 group-hover:opacity-100 transition-opacity">
                          {temp}°
                        </span>
                        <div
                          style={{ height: `${heightPercent}%` }}
                          className={`w-3.5 rounded-t-md transition-all ${
                            isLutealShift ? "bg-rose-500" : "bg-emerald-400"
                          }`}
                        />
                        <span className="text-[8px] font-mono text-gray-400">
                          {item.date.split("-")[2]}
                        </span>
                      </div>
                    );
                  })}
                </div>
                <div className="flex justify-between text-[10px] text-gray-400 px-1 font-mono">
                  <span>Pre-ovulation (Baseline: ~36.2°C)</span>
                  <span>Post-ovulation (Progesterone: ~36.7°C)</span>
                </div>
              </div>
            ) : (
              <div className="p-4 bg-gray-50 rounded-2xl border border-dashed border-gray-200 text-center text-xs text-gray-500">
                <p className="font-semibold text-gray-700">No BBT entries yet</p>
                <p className="text-[11px] mt-0.5">
                  Measure immediately upon waking before getting out of bed.
                </p>
              </div>
            )}
          </div>

          {/* Cervical Fluid Visual Guide */}
          <div className="bg-white rounded-3xl p-6 border border-gray-100 shadow-xs">
            <h3 className="text-base font-bold text-gray-900 mb-3 flex items-center gap-2">
              <Droplet className="w-4 h-4 text-purple-600" />
              Cervical Fluid Guide
            </h3>
            <p className="text-xs text-gray-500 mb-4">
              Estrogen transforms cervical fluid into fertile "egg-white" consistency to nourish and transport sperm.
            </p>

            <div className="space-y-2">
              {[
                {
                  id: "dry",
                  label: "Dry / Tacky",
                  fertility: "Low Fertility",
                  color: "bg-gray-100 text-gray-700",
                  desc: "Post-period baseline. Impenetrable to sperm.",
                },
                {
                  id: "creamy",
                  label: "Creamy / Lotion-like",
                  fertility: "Approaching Window",
                  color: "bg-blue-50 text-blue-800",
                  desc: "Estrogen is building. Follicles maturing.",
                },
                {
                  id: "egg_white",
                  label: "Egg White / Stretchy",
                  fertility: "Peak Fertile Window",
                  color: "bg-purple-100 text-purple-900 font-bold border border-purple-300",
                  desc: "Clear, highly elastic (>2 inches stretch). Optimal conception vehicle.",
                },
              ].map((fluid) => (
                <div
                  key={fluid.id}
                  className={`p-3 rounded-2xl text-xs border ${
                    fluid.id === "egg_white" ? "border-purple-200 bg-purple-50/40" : "border-gray-100 bg-gray-50"
                  }`}
                >
                  <div className="flex items-center justify-between mb-1">
                    <span className="font-bold text-gray-800">{fluid.label}</span>
                    <span className={`text-[10px] px-2 py-0.5 rounded-full ${fluid.color}`}>
                      {fluid.fertility}
                    </span>
                  </div>
                  <p className="text-[11px] text-gray-500">{fluid.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
