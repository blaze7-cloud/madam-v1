import React, { useState, useEffect } from "react";
import { X, Check, Droplet, Sparkles, Thermometer, Smile, Heart, Trash2, Calendar } from "lucide-react";
import { useCycle, formatDateKey } from "@/src/lib/cycle/cycle-context";
import type { FlowIntensity, SymptomType, MoodType, DailyLog } from "@/src/lib/firebase/types";

const SYMPTOMS: { id: SymptomType; label: string; icon: string }[] = [
  { id: "cramps", label: "Cramps", icon: "⚡" },
  { id: "headache", label: "Headache", icon: "🤕" },
  { id: "bloating", label: "Bloating", icon: "🎈" },
  { id: "tender_breasts", label: "Tender Breasts", icon: "🌸" },
  { id: "fatigue", label: "Fatigue", icon: "🥱" },
  { id: "acne", label: "Acne Breakout", icon: "✨" },
  { id: "backache", label: "Lower Backache", icon: "🦴" },
  { id: "nausea", label: "Nausea", icon: "🤢" },
  { id: "mood_swings", label: "Mood Swings", icon: "🎭" },
  { id: "cravings", label: "Food Cravings", icon: "🍫" },
];

const MOODS: { id: MoodType; label: string; emoji: string }[] = [
  { id: "calm", label: "Calm", emoji: "😌" },
  { id: "happy", label: "Happy", emoji: "😊" },
  { id: "energetic", label: "Energetic", emoji: "⚡" },
  { id: "sensitive", label: "Sensitive", emoji: "🥺" },
  { id: "anxious", label: "Anxious", emoji: "😰" },
  { id: "irritated", label: "Irritated", emoji: "😤" },
  { id: "sad", label: "Sad", emoji: "😢" },
  { id: "exhausted", label: "Exhausted", emoji: "😴" },
];

const FLOW_LEVELS: { id: FlowIntensity; label: string; color: string; desc: string }[] = [
  { id: "none", label: "No Flow", color: "bg-gray-100 text-gray-700 hover:bg-gray-200", desc: "Dry" },
  { id: "spotting", label: "Spotting", color: "bg-rose-50 text-rose-700 border-rose-200", desc: "Very light trace" },
  { id: "light", label: "Light", color: "bg-rose-100 text-rose-800 border-rose-300", desc: "Panty liner" },
  { id: "medium", label: "Medium", color: "bg-rose-500 text-white", desc: "Regular pad/cup" },
  { id: "heavy", label: "Heavy", color: "bg-rose-800 text-white", desc: "High absorption" },
];

const CERVICAL_MUCUS_TYPES: { id: DailyLog["cervicalMucus"]; label: string; desc: string }[] = [
  { id: "dry", label: "Dry", desc: "Non-fertile baseline" },
  { id: "sticky", label: "Sticky / Tacky", desc: "Early follicular" },
  { id: "creamy", label: "Creamy / Lotion-like", desc: "Approaching window" },
  { id: "egg_white", label: "Egg White (Stretchy)", desc: "Peak fertile window" },
  { id: "watery", label: "Watery / Slippery", desc: "High fertility" },
];

export const DailyLogModal: React.FC = () => {
  const { isLogModalOpen, closeLogModal, selectedLogDate, dailyLogs, saveDailyLog, deleteDailyLog } = useCycle();

  const [date, setDate] = useState<string>(selectedLogDate);
  const [flow, setFlow] = useState<FlowIntensity>("none");
  const [selectedSymptoms, setSelectedSymptoms] = useState<SymptomType[]>([]);
  const [selectedMoods, setSelectedMoods] = useState<MoodType[]>([]);
  const [cervicalMucus, setCervicalMucus] = useState<DailyLog["cervicalMucus"]>(undefined);
  const [bbt, setBbt] = useState<string>("");
  const [sexualActivity, setSexualActivity] = useState<"none" | "protected" | "unprotected">("none");
  const [notes, setNotes] = useState<string>("");
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [savedSuccess, setSavedSuccess] = useState<boolean>(false);

  // Sync modal state when opened or date changes
  useEffect(() => {
    if (isLogModalOpen) {
      setDate(selectedLogDate);
      const existing = dailyLogs[selectedLogDate];
      if (existing) {
        setFlow(existing.flow || "none");
        setSelectedSymptoms(existing.symptoms || []);
        setSelectedMoods(existing.moods || []);
        setCervicalMucus(existing.cervicalMucus);
        setBbt(existing.basalBodyTemp ? String(existing.basalBodyTemp) : "");
        if (existing.sexualActivity?.hadSex) {
          setSexualActivity(existing.sexualActivity.protected ? "protected" : "unprotected");
        } else {
          setSexualActivity("none");
        }
        setNotes(existing.notes || "");
      } else {
        setFlow("none");
        setSelectedSymptoms([]);
        setSelectedMoods([]);
        setCervicalMucus(undefined);
        setBbt("");
        setSexualActivity("none");
        setNotes("");
      }
      setSavedSuccess(false);
    }
  }, [isLogModalOpen, selectedLogDate, dailyLogs]);

  if (!isLogModalOpen) return null;

  const toggleSymptom = (symptom: SymptomType) => {
    setSelectedSymptoms((prev) =>
      prev.includes(symptom) ? prev.filter((s) => s !== symptom) : [...prev, symptom]
    );
  };

  const toggleMood = (mood: MoodType) => {
    setSelectedMoods((prev) =>
      prev.includes(mood) ? prev.filter((m) => m !== mood) : [...prev, mood]
    );
  };

  const handleSave = async () => {
    setIsSubmitting(true);
    const parsedBbt = bbt ? parseFloat(bbt) : undefined;

    await saveDailyLog({
      date,
      flow,
      symptoms: selectedSymptoms,
      moods: selectedMoods,
      cervicalMucus,
      basalBodyTemp: Number.isNaN(parsedBbt) ? undefined : parsedBbt,
      sexualActivity:
        sexualActivity !== "none"
          ? {
              hadSex: true,
              protected: sexualActivity === "protected",
            }
          : undefined,
      notes: notes.trim() || undefined,
    });

    setIsSubmitting(false);
    setSavedSuccess(true);
    setTimeout(() => {
      closeLogModal();
    }, 600);
  };

  const handleDelete = async () => {
    if (confirm("Are you sure you want to remove all logged data for this day?")) {
      await deleteDailyLog(date);
      closeLogModal();
    }
  };

  const isToday = date === formatDateKey();

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-xs transition-opacity animate-in fade-in duration-200">
      <div
        id="daily-log-modal"
        className="w-full max-w-xl max-h-[90vh] bg-white rounded-3xl shadow-2xl border border-gray-100 flex flex-col overflow-hidden animate-in zoom-in-95 duration-200"
      >
        {/* Header */}
        <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between bg-[#FFF1F2]/40">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-[#BE123C] text-white flex items-center justify-center shadow-xs">
              <Calendar className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-lg font-bold text-gray-900">
                  {isToday ? "Log Today's Body Signals" : "Log Daily Symptoms"}
                </h2>
                {isToday && (
                  <span className="px-2 py-0.5 text-[11px] font-semibold bg-[#BE123C] text-white rounded-full">
                    Today
                  </span>
                )}
              </div>
              <p className="text-xs text-gray-500 font-mono">{date}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={closeLogModal}
            className="w-9 h-9 rounded-full bg-white hover:bg-gray-100 border border-gray-200 text-gray-500 flex items-center justify-center transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Scrollable Form Body */}
        <div className="p-6 space-y-6 overflow-y-auto max-h-[calc(90vh-140px)]">
          {/* Flow Intensity */}
          <div>
            <div className="flex items-center gap-2 mb-2">
              <Droplet className="w-4 h-4 text-[#BE123C]" />
              <label className="text-xs font-bold uppercase tracking-wider text-gray-700">
                Period Flow
              </label>
            </div>
            <div className="grid grid-cols-5 gap-2">
              {FLOW_LEVELS.map((item) => {
                const isSelected = flow === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setFlow(item.id)}
                    className={`p-2.5 rounded-2xl border text-center transition-all text-xs flex flex-col items-center justify-center gap-1 ${
                      isSelected
                        ? "border-[#BE123C] bg-[#FFF1F2] text-[#881337] font-semibold ring-2 ring-[#BE123C]/20 shadow-xs"
                        : "border-gray-200 bg-gray-50 text-gray-600 hover:bg-gray-100 hover:border-gray-300"
                    }`}
                  >
                    <div
                      className={`w-3.5 h-3.5 rounded-full ${
                        item.id === "none"
                          ? "bg-gray-300"
                          : item.id === "spotting"
                          ? "bg-rose-300"
                          : item.id === "light"
                          ? "bg-rose-500"
                          : item.id === "medium"
                          ? "bg-rose-700"
                          : "bg-rose-950"
                      }`}
                    />
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Physical Symptoms */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-[#BE123C]" />
                <label className="text-xs font-bold uppercase tracking-wider text-gray-700">
                  Symptoms & Sensations
                </label>
              </div>
              <span className="text-[11px] text-gray-400">
                {selectedSymptoms.length} selected
              </span>
            </div>
            <div className="flex flex-wrap gap-2">
              {SYMPTOMS.map((item) => {
                const isSelected = selectedSymptoms.includes(item.id);
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => toggleSymptom(item.id)}
                    className={`px-3 py-2 rounded-xl text-xs flex items-center gap-1.5 transition-all border ${
                      isSelected
                        ? "bg-[#881337] text-white border-[#881337] shadow-xs font-medium"
                        : "bg-white text-gray-700 border-gray-200 hover:border-gray-300 hover:bg-gray-50"
                    }`}
                  >
                    <span>{item.icon}</span>
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Mood & Energy */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center gap-2">
                <Smile className="w-4 h-4 text-[#BE123C]" />
                <label className="text-xs font-bold uppercase tracking-wider text-gray-700">
                  Mood & Mental Energy
                </label>
              </div>
              <span className="text-[11px] text-gray-400">
                {selectedMoods.length} selected
              </span>
            </div>
            <div className="grid grid-cols-4 gap-2">
              {MOODS.map((item) => {
                const isSelected = selectedMoods.includes(item.id);
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => toggleMood(item.id)}
                    className={`p-2.5 rounded-2xl border text-center transition-all text-xs flex flex-col items-center gap-1 ${
                      isSelected
                        ? "border-[#BE123C] bg-[#FFF1F2] text-[#881337] font-semibold ring-2 ring-[#BE123C]/20"
                        : "border-gray-200 bg-white text-gray-700 hover:bg-gray-50 hover:border-gray-300"
                    }`}
                  >
                    <span className="text-xl">{item.emoji}</span>
                    <span className="truncate w-full">{item.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Cervical Mucus & BBT Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Cervical Mucus */}
            <div>
              <label className="text-xs font-bold uppercase tracking-wider text-gray-700 block mb-1.5">
                Cervical Fluid / Mucus
              </label>
              <select
                value={cervicalMucus || ""}
                onChange={(e) =>
                  setCervicalMucus(
                    (e.target.value as DailyLog["cervicalMucus"]) || undefined
                  )
                }
                className="w-full px-3 py-2.5 bg-white border border-gray-200 rounded-xl text-xs text-gray-800 focus:outline-none focus:ring-2 focus:ring-[#BE123C] focus:border-[#BE123C]"
              >
                <option value="">-- Select fluid state --</option>
                {CERVICAL_MUCUS_TYPES.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.label} ({m.desc})
                  </option>
                ))}
              </select>
            </div>

            {/* Basal Body Temperature */}
            <div>
              <div className="flex items-center gap-1.5 mb-1.5">
                <Thermometer className="w-3.5 h-3.5 text-[#BE123C]" />
                <label className="text-xs font-bold uppercase tracking-wider text-gray-700">
                  Basal Temperature (°C)
                </label>
              </div>
              <input
                type="number"
                step="0.05"
                min="35"
                max="40"
                placeholder="e.g. 36.45"
                value={bbt}
                onChange={(e) => setBbt(e.target.value)}
                className="w-full px-3 py-2.5 bg-white border border-gray-200 rounded-xl text-xs text-gray-800 focus:outline-none focus:ring-2 focus:ring-[#BE123C] focus:border-[#BE123C]"
              />
            </div>
          </div>

          {/* Sexual Activity */}
          <div>
            <div className="flex items-center gap-2 mb-2">
              <Heart className="w-4 h-4 text-[#BE123C]" />
              <label className="text-xs font-bold uppercase tracking-wider text-gray-700">
                Sex & Intimacy
              </label>
            </div>
            <div className="grid grid-cols-3 gap-2">
              {[
                { id: "none", label: "No Intimacy" },
                { id: "protected", label: "Protected" },
                { id: "unprotected", label: "Unprotected" },
              ].map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setSexualActivity(item.id as any)}
                  className={`p-2.5 rounded-xl border text-xs text-center transition-all ${
                    sexualActivity === item.id
                      ? "border-[#BE123C] bg-[#FFF1F2] text-[#881337] font-semibold"
                      : "border-gray-200 bg-white text-gray-600 hover:bg-gray-50"
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </div>
          </div>

          {/* Notes */}
          <div>
            <label className="text-xs font-bold uppercase tracking-wider text-gray-700 block mb-1.5">
              Personal Daily Reflections & Notes
            </label>
            <textarea
              rows={3}
              placeholder="Energy shifts, sleep quality, workout reflections, digestive notes..."
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className="w-full px-3 py-2.5 bg-white border border-gray-200 rounded-2xl text-xs text-gray-800 focus:outline-none focus:ring-2 focus:ring-[#BE123C] focus:border-[#BE123C] resize-none"
            />
          </div>
        </div>

        {/* Footer Actions */}
        <div className="px-6 py-4 border-t border-gray-100 bg-gray-50 flex items-center justify-between">
          {dailyLogs[date] ? (
            <button
              type="button"
              onClick={handleDelete}
              className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-rose-600 hover:text-rose-800 hover:bg-rose-50 rounded-xl transition-colors"
            >
              <Trash2 className="w-3.5 h-3.5" />
              Clear Log
            </button>
          ) : (
            <div />
          )}

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={closeLogModal}
              className="px-4 py-2.5 text-xs font-medium text-gray-600 hover:text-gray-900 bg-white border border-gray-200 rounded-xl hover:bg-gray-100 transition-colors"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={handleSave}
              disabled={isSubmitting}
              className="inline-flex items-center gap-2 px-6 py-2.5 text-xs font-bold text-white bg-[#BE123C] hover:bg-[#9F1239] active:bg-[#881337] rounded-xl shadow-md shadow-rose-200 transition-all disabled:opacity-50"
            >
              {savedSuccess ? (
                <>
                  <Check className="w-4 h-4" />
                  Saved!
                </>
              ) : isSubmitting ? (
                "Saving..."
              ) : (
                "Save Log"
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
