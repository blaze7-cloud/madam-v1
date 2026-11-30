import React, { useState } from "react";
import {
  User,
  Settings,
  Shield,
  Download,
  Bell,
  CheckCircle2,
  Database,
  Sliders,
  LogIn,
  LogOut,
  Target,
  RefreshCw,
  Sparkles,
} from "lucide-react";
import { useCycle } from "@/src/lib/cycle/cycle-context";
import { useAuth } from "@/src/lib/firebase/auth-context";
import { firebaseProjectInfo } from "@/src/lib/firebase/client";
import type { UserGoal } from "@/src/lib/firebase/types";

export const ProfilePage: React.FC = () => {
  const { profile, updateProfile, exportDataAsJson, cycles } = useCycle();
  const { user, isStub, signInWithGoogle, signInAsGuest, signOut, authError } = useAuth();

  const defaultAccountName =
    (profile.displayName && profile.displayName !== "Sarah")
      ? profile.displayName
      : (user?.displayName || (user?.email ? user.email.split("@")[0] : "Amara"));

  const [displayName, setDisplayName] = useState(defaultAccountName);
  const [goal, setGoal] = useState<UserGoal>(profile.goal || "understand_cycle");
  const [cycleLength, setCycleLength] = useState(profile.averageCycleLength || 28);
  const [periodLength, setPeriodLength] = useState(profile.averagePeriodLength || 5);
  const [notifications, setNotifications] = useState(profile.notificationsEnabled ?? true);
  const [savedSuccess, setSavedSuccess] = useState(false);

  React.useEffect(() => {
    if (profile.displayName && profile.displayName !== "Sarah") {
      setDisplayName(profile.displayName);
    } else if (user?.displayName) {
      setDisplayName(user.displayName);
    } else if (user?.email) {
      setDisplayName(user.email.split("@")[0]);
    }
    if (profile.goal) setGoal(profile.goal);
    if (profile.averageCycleLength) setCycleLength(profile.averageCycleLength);
    if (profile.averagePeriodLength) setPeriodLength(profile.averagePeriodLength);
    if (profile.notificationsEnabled !== undefined) setNotifications(profile.notificationsEnabled);
  }, [profile, user]);

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    await updateProfile({
      displayName,
      goal,
      averageCycleLength: cycleLength,
      averagePeriodLength: periodLength,
      notificationsEnabled: notifications,
    });
    setSavedSuccess(true);
    setTimeout(() => setSavedSuccess(false), 3000);
  };

  const goals: { id: UserGoal; title: string; desc: string; icon: string }[] = [
    {
      id: "understand_cycle",
      title: "Understand My Body Rhythm",
      desc: "Track energy, mood, and hormonal phases without fertility pressure.",
      icon: "🌸",
    },
    {
      id: "plan_pregnancy",
      title: "Plan Pregnancy / Conceive",
      desc: "Focus on pinpointing the 6-day fertile window and peak ovulation timing.",
      icon: "✨",
    },
    {
      id: "avoid_pregnancy",
      title: "Avoid Pregnancy Naturally",
      desc: "Track waking BBT and fertile cervical fluid for natural awareness.",
      icon: "🛡️",
    },
    {
      id: "monitor_health",
      title: "Monitor Reproductive Health",
      desc: "Track irregularities, PMS/PMDD symptoms, and cycle variance.",
      icon: "🩺",
    },
  ];

  return (
    <div className="space-y-8 animate-in fade-in duration-300">
      {/* Header */}
      <div className="bg-white p-6 sm:p-8 rounded-3xl border border-gray-100 shadow-xs">
        <span className="text-xs font-bold uppercase tracking-wider text-[#BE123C]">
          Account & Customization
        </span>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-gray-900 tracking-tight mt-0.5">
          Settings & Profile
        </h1>
        <p className="text-sm text-gray-500 mt-1 max-w-2xl">
          Customize your cycle baselines, configure privacy protections, and manage your cloud authentication state.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Left Column: Form & Baselines (7 Cols) */}
        <div className="lg:col-span-7 space-y-6">
          <form onSubmit={handleSaveProfile} className="bg-white p-6 sm:p-8 rounded-3xl border border-gray-100 shadow-xs space-y-6">
            <div className="flex items-center justify-between border-b border-gray-100 pb-4">
              <h2 className="text-lg font-bold text-gray-900 flex items-center gap-2">
                <Sliders className="w-4 h-4 text-[#BE123C]" />
                Cycle Baselines & Preferences
              </h2>
              {savedSuccess && (
                <span className="text-xs font-semibold text-emerald-600 flex items-center gap-1">
                  <CheckCircle2 className="w-3.5 h-3.5" /> Changes saved!
                </span>
              )}
            </div>

            {/* Display Name */}
            <div>
              <label className="text-xs font-bold uppercase tracking-wider text-gray-700 block mb-1.5">
                Preferred Name
              </label>
              <input
                type="text"
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
                className="w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-xs text-gray-900 focus:outline-none focus:ring-2 focus:ring-[#BE123C] focus:bg-white"
                placeholder="Your Name"
              />
            </div>

            {/* Primary Goal Selection */}
            <div>
              <label className="text-xs font-bold uppercase tracking-wider text-gray-700 block mb-2">
                Primary Tracking Goal
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {goals.map((g) => {
                  const isSelected = goal === g.id;
                  return (
                    <button
                      key={g.id}
                      type="button"
                      onClick={() => setGoal(g.id)}
                      className={`p-3 rounded-2xl border text-left transition-all ${
                        isSelected
                          ? "border-[#BE123C] bg-[#FFF1F2] text-[#881337] ring-2 ring-[#BE123C]/20 shadow-xs"
                          : "border-gray-200 bg-gray-50/50 hover:bg-gray-50 text-gray-700"
                      }`}
                    >
                      <div className="flex items-center gap-2 mb-1">
                        <span className="text-base">{g.icon}</span>
                        <span className="text-xs font-bold">{g.title}</span>
                      </div>
                      <p className="text-[11px] text-gray-500 leading-tight">
                        {g.desc}
                      </p>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Cycle Length Slider */}
            <div>
              <div className="flex justify-between items-center mb-1.5">
                <label className="text-xs font-bold uppercase tracking-wider text-gray-700">
                  Average Cycle Length
                </label>
                <span className="text-xs font-mono font-bold text-[#BE123C] px-2 py-0.5 bg-rose-50 rounded-lg">
                  {cycleLength} days
                </span>
              </div>
              <input
                type="range"
                min="21"
                max="42"
                value={cycleLength}
                onChange={(e) => setCycleLength(parseInt(e.target.value, 10))}
                className="w-full accent-[#BE123C] cursor-pointer"
              />
              <div className="flex justify-between text-[10px] text-gray-400 font-mono mt-1">
                <span>21 days (Short)</span>
                <span>28 days (Typical)</span>
                <span>42 days (Long)</span>
              </div>
            </div>

            {/* Period Length Slider */}
            <div>
              <div className="flex justify-between items-center mb-1.5">
                <label className="text-xs font-bold uppercase tracking-wider text-gray-700">
                  Average Period Duration
                </label>
                <span className="text-xs font-mono font-bold text-[#BE123C] px-2 py-0.5 bg-rose-50 rounded-lg">
                  {periodLength} days
                </span>
              </div>
              <input
                type="range"
                min="2"
                max="10"
                value={periodLength}
                onChange={(e) => setPeriodLength(parseInt(e.target.value, 10))}
                className="w-full accent-[#BE123C] cursor-pointer"
              />
              <div className="flex justify-between text-[10px] text-gray-400 font-mono mt-1">
                <span>2 days</span>
                <span>5 days (Typical)</span>
                <span>10 days</span>
              </div>
            </div>

            {/* Notifications Toggle */}
            <div className="pt-2 border-t border-gray-100 flex items-center justify-between">
              <div>
                <span className="text-xs font-bold text-gray-900 block">
                  Cycle Reminders & Predictions
                </span>
                <span className="text-[11px] text-gray-500">
                  Alert me before period start and fertile window
                </span>
              </div>
              <input
                type="checkbox"
                checked={notifications}
                onChange={(e) => setNotifications(e.target.checked)}
                className="w-4 h-4 accent-[#BE123C] rounded-md cursor-pointer"
              />
            </div>

            <button
              type="submit"
              className="w-full py-3 bg-[#BE123C] hover:bg-[#9F1239] text-white text-xs font-bold rounded-2xl shadow-md shadow-rose-200 transition-all"
            >
              Save Preferences
            </button>
          </form>
        </div>

        {/* Right Column: Account & Data Privacy (5 Cols) */}
        <div className="lg:col-span-5 space-y-6">
          {/* Cloud Sync & Firebase Account Card */}
          <div className="bg-white p-6 rounded-3xl border border-gray-100 shadow-xs space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold text-gray-900 flex items-center gap-2">
                <Database className="w-4 h-4 text-[#BE123C]" />
                Cloud Firestore Sync
              </h3>
              <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-800">
                Connected
              </span>
            </div>

            <div className="p-3.5 rounded-2xl bg-gray-50 border border-gray-100 text-xs space-y-1">
              <div className="flex justify-between">
                <span className="text-gray-400">Account:</span>
                <span className="font-semibold text-gray-800">
                  {user?.displayName || (user?.email ? user.email.split("@")[0] : profile.displayName || "Member")}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-400">Email:</span>
                <span className="font-mono text-gray-600 truncate max-w-[180px]">{user?.email || "Guest Member"}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-400">Database ID:</span>
                <span className="font-mono text-[10px] text-gray-500 truncate max-w-[180px]">{firebaseProjectInfo.databaseId}</span>
              </div>
            </div>

            {authError && (
              <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-xs">
                {authError}
              </div>
            )}

            <div className="flex flex-col gap-2 pt-2">
              <button
                type="button"
                onClick={signInWithGoogle}
                className="w-full py-2.5 px-4 bg-white border border-gray-200 hover:bg-gray-50 rounded-xl text-xs font-bold text-gray-800 flex items-center justify-center gap-2 transition-colors"
              >
                <LogIn className="w-4 h-4 text-rose-600" />
                Sign in with Google Account
              </button>

              <button
                type="button"
                onClick={signOut}
                className="w-full py-2 px-4 text-xs font-semibold text-gray-500 hover:text-gray-800 hover:bg-gray-100 rounded-xl transition-colors"
              >
                Sign out
              </button>
            </div>
          </div>

          {/* Data Export & Autonomy */}
          <div className="bg-white p-6 rounded-3xl border border-gray-100 shadow-xs space-y-4">
            <h3 className="text-base font-bold text-gray-900 flex items-center gap-2">
              <Download className="w-4 h-4 text-[#BE123C]" />
              Data Ownership & Export
            </h3>
            <p className="text-xs text-gray-500 leading-relaxed">
              Your health data belongs to you. You can export your full historical symptom logs, temperature readings, and cycle records at any time.
            </p>

            <button
              type="button"
              onClick={exportDataAsJson}
              className="w-full py-2.5 px-4 bg-[#FFF1F2] hover:bg-rose-100 text-[#881337] border border-rose-200 rounded-xl text-xs font-bold flex items-center justify-center gap-2 transition-colors"
            >
              <Download className="w-4 h-4" />
              Download My Health Data (JSON)
            </button>
          </div>

          {/* Security Guarantee */}
          <div className="p-5 rounded-3xl bg-emerald-50/70 border border-emerald-100 text-xs text-emerald-950 flex items-start gap-3">
            <Shield className="w-5 h-5 text-emerald-700 shrink-0 mt-0.5" />
            <div>
              <h4 className="font-bold">Zero-Trust Privacy Protection</h4>
              <p className="text-[11px] text-emerald-900 mt-0.5 leading-relaxed">
                Health records and symptom logs are locked to your authenticated credentials via Firestore Security Rules. We do not sell or monetize personal cycle data.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
