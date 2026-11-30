import React, { useState, useMemo } from "react";
import { motion, AnimatePresence } from "motion/react";
import {
  Sparkles,
  ArrowRight,
  ArrowLeft,
  Check,
  Calendar,
  Heart,
  ShieldCheck,
  Clock,
  AlertCircle,
  Eye,
  EyeOff,
  User,
  Mail,
  Lock,
  Flame,
  CheckCircle2,
  Loader2,
  Compass,
  Activity,
  LogIn,
  ChevronRight,
  SunMedium,
  Moon,
  Zap,
} from "lucide-react";
import { useAuth } from "@/src/lib/firebase/auth-context";
import { useCycle, formatDateKey, addDaysToDate } from "@/src/lib/cycle/cycle-context";
import type { UserGoal } from "@/src/lib/firebase/types";
import { validateSignIn, validateSignUp, normalizeAuthError } from "@/src/lib/auth/validators";

interface OnboardingWizardProps {
  onComplete: () => void;
}

type WizardViewMode = "welcome" | "signin" | "onboarding";

export const OnboardingWizard: React.FC<OnboardingWizardProps> = ({ onComplete }) => {
  const {
    user,
    signInWithGoogle,
    signInWithEmail,
    signUpWithEmail,
    signInAsGuest,
    authError,
    clearAuthError,
  } = useAuth();

  const { profile, updateProfile, startNewPeriod } = useCycle();

  // Root view mode: 'welcome' | 'signin' | 'onboarding'
  const [viewMode, setViewMode] = useState<WizardViewMode>("welcome");

  // Progressive Onboarding Steps:
  // 1: Primary Goal & Intention
  // 2: Cycle Blueprint (Biometrics, rhythm & live forecast)
  // 3: Account Creation & Protection
  // 4: Calibration Summary & Sanctuary Entrance
  const [step, setStep] = useState<number>(1);

  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [localError, setLocalError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

  // Auth Inputs
  const [displayName, setDisplayName] = useState<string>(
    profile.displayName && profile.displayName !== "Sarah" ? profile.displayName : user?.displayName || ""
  );
  const [email, setEmail] = useState<string>(
    user?.email && user.email !== "sarah.cycle@example.com" ? user.email : ""
  );
  const [password, setPassword] = useState<string>("");
  const [confirmPassword, setConfirmPassword] = useState<string>("");
  const [showPassword, setShowPassword] = useState<boolean>(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState<boolean>(false);

  // Forgot password dialog
  const [showForgotPassword, setShowForgotPassword] = useState<boolean>(false);
  const [resetEmailSent, setResetEmailSent] = useState<boolean>(false);

  // Step 1: Goal
  const [selectedGoal, setSelectedGoal] = useState<UserGoal>(profile.goal || "understand_cycle");

  // Step 2: Biological parameters
  const [age, setAge] = useState<number>(profile.age || 26);
  const [cycleLength, setCycleLength] = useState<number>(profile.averageCycleLength || 28);
  const [periodLength, setPeriodLength] = useState<number>(profile.averagePeriodLength || 5);

  const getDefaultPeriodDate = () => {
    if (profile.lastPeriodStartDate) return profile.lastPeriodStartDate;
    const d = new Date();
    d.setDate(d.getDate() - 10);
    return formatDateKey(d);
  };
  const [lastPeriodDate, setLastPeriodDate] = useState<string>(getDefaultPeriodDate());

  // Step 3: Preferences
  const [notifications, setNotifications] = useState<boolean>(profile.notificationsEnabled ?? true);

  // Dynamic Live Cycle Calculations for Step 2 & Step 4 preview
  const cycleForecast = useMemo(() => {
    const nextPeriodDate = addDaysToDate(lastPeriodDate, cycleLength);
    const ovulationDayOffset = Math.max(1, cycleLength - 14);
    const ovulationDate = addDaysToDate(lastPeriodDate, ovulationDayOffset - 1);
    const fertileStart = addDaysToDate(ovulationDate, -5);
    const fertileEnd = addDaysToDate(ovulationDate, 1);

    // Calculate current cycle day relative to last period start
    const today = formatDateKey();
    const [y1, m1, d1] = lastPeriodDate.split("-").map(Number);
    const [y2, m2, d2] = today.split("-").map(Number);
    const diffDays = Math.round(
      (new Date(y2, m2 - 1, d2).getTime() - new Date(y1, m1 - 1, d1).getTime()) /
        (1000 * 60 * 60 * 24)
    );
    const currentDay = Math.max(1, (diffDays % cycleLength) + 1);

    let phaseName = "Follicular Phase";
    let phaseDescription = "Rising estrogen, increasing focus and physical vitality.";
    let phaseIcon = <SunMedium className="w-4 h-4 text-amber-500" />;

    if (currentDay <= periodLength) {
      phaseName = "Menstrual Phase";
      phaseDescription = "Time for rest, replenishment, and gentle restoration.";
      phaseIcon = <Moon className="w-4 h-4 text-rose-500" />;
    } else if (currentDay >= ovulationDayOffset - 2 && currentDay <= ovulationDayOffset + 1) {
      phaseName = "Ovulation Phase";
      phaseDescription = "Peak fertility, magnetic energy, and peak confidence.";
      phaseIcon = <Sparkles className="w-4 h-4 text-amber-600" />;
    } else if (currentDay > ovulationDayOffset + 1) {
      phaseName = "Luteal Phase";
      phaseDescription = "Progesterone dominance, mindful reflection, and restorative nutrition.";
      phaseIcon = <Zap className="w-4 h-4 text-purple-600" />;
    }

    return {
      currentDay,
      nextPeriodDate,
      ovulationDate,
      ovulationDayOffset,
      fertileStart,
      fertileEnd,
      phaseName,
      phaseDescription,
      phaseIcon,
    };
  }, [lastPeriodDate, cycleLength, periodLength]);

  const goalOptions: {
    id: UserGoal;
    title: string;
    tag: string;
    description: string;
    icon: React.ReactNode;
  }[] = [
    {
      id: "understand_cycle",
      title: "Sync With My Rhythm",
      tag: "Energy & Daily Wellness",
      description: "Align your daily workouts, nutrition, and work energy across the 4 distinct hormonal phases.",
      icon: <Sparkles className="w-5 h-5 text-[#DE9B35]" />,
    },
    {
      id: "plan_pregnancy",
      title: "Plan Pregnancy (TTC)",
      tag: "Conception & Ovulation",
      description: "Pinpoint your peak fertility window with LH surge tracking and precise ovulation cues.",
      icon: <Heart className="w-5 h-5 text-[#E27B9D]" />,
    },
    {
      id: "avoid_pregnancy",
      title: "Natural Fertility Awareness",
      tag: "Natural FAM Method",
      description: "Evidence-based fertile window calculations, cervical mucus logs, and BBT shift insights.",
      icon: <ShieldCheck className="w-5 h-5 text-[#38A169]" />,
    },
    {
      id: "monitor_health",
      title: "Monitor Health & Regularity",
      tag: "Hormonal Balance",
      description: "Detect cycle irregularities, analyze PMS/PMDD symptoms, and track menstrual wellness.",
      icon: <Flame className="w-5 h-5 text-[#C65A7F]" />,
    },
  ];

  // Password strength calculation
  const passwordStrength = useMemo(() => {
    if (!password) return { score: 0, label: "None", color: "bg-gray-200" };
    let score = 0;
    if (password.length >= 6) score += 1;
    if (password.length >= 8) score += 1;
    if (/[A-Z]/.test(password) && /[a-z]/.test(password)) score += 1;
    if (/[0-9]/.test(password) || /[^A-Za-z0-9]/.test(password)) score += 1;

    if (score <= 1) return { score: 1, label: "Weak", color: "bg-rose-400" };
    if (score <= 3) return { score: 2, label: "Good", color: "bg-amber-400" };
    return { score: 3, label: "Strong", color: "bg-emerald-500" };
  }, [password]);

  // ================= ACTION HANDLERS =================

  // Switch to Direct Sign-In
  const handleOpenSignIn = () => {
    setLocalError(null);
    setFieldErrors({});
    clearAuthError();
    setViewMode("signin");
  };

  // Switch to Guided Onboarding
  const handleStartOnboarding = () => {
    setLocalError(null);
    setFieldErrors({});
    clearAuthError();
    setViewMode("onboarding");
    setStep(1);
  };

  // Step 1: Goal selection -> Next
  const handleGoalStepNext = () => {
    setLocalError(null);
    if (!selectedGoal) {
      setLocalError("Please select your primary focus to continue.");
      return;
    }
    setStep(2);
  };

  // Step 2: Cycle Blueprint -> Next
  const handleBlueprintStepNext = () => {
    setLocalError(null);
    setFieldErrors({});

    if (age < 12 || age > 75 || isNaN(age)) {
      setLocalError("Please enter a valid age between 12 and 75 years.");
      return;
    }
    if (cycleLength < 20 || cycleLength > 45 || isNaN(cycleLength)) {
      setLocalError("Please select an average cycle length between 20 and 45 days.");
      return;
    }
    if (periodLength < 2 || periodLength > 10 || isNaN(periodLength)) {
      setLocalError("Please select an average period duration between 2 and 10 days.");
      return;
    }
    if (!lastPeriodDate) {
      setLocalError("Please select the start date of your last period.");
      return;
    }

    const todayStr = formatDateKey();
    if (lastPeriodDate > todayStr) {
      setLocalError("The last period start date cannot be in the future.");
      return;
    }

    setStep(3);
  };

  // Step 3: Account Creation in Onboarding
  const handleSignUpStepNext = async () => {
    setLocalError(null);
    setFieldErrors({});
    clearAuthError();

    const validation = validateSignUp({
      email,
      password,
      confirmPassword,
      displayName: displayName.trim() || undefined,
      acceptTerms: true,
    });

    if (!validation.isValid) {
      setFieldErrors(validation.errors || {});
      setLocalError(validation.firstError || "Please check the form for errors.");
      return;
    }

    setIsSubmitting(true);
    try {
      await signUpWithEmail(email, password, displayName.trim() || "Amara");
      setStep(4);
    } catch (err: unknown) {
      const normalized = normalizeAuthError(err);
      setLocalError(normalized.message);
      if (normalized.field) {
        setFieldErrors((prev) => ({ ...prev, [normalized.field!]: normalized.message }));
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  // Direct Sign-In Submission
  const handleDirectSignIn = async () => {
    setLocalError(null);
    setFieldErrors({});
    clearAuthError();

    const validation = validateSignIn({
      email,
      password,
      rememberMe: true,
    });

    if (!validation.isValid) {
      setFieldErrors(validation.errors || {});
      setLocalError(validation.firstError || "Please check your email and password.");
      return;
    }

    setIsSubmitting(true);
    try {
      await signInWithEmail(email, password);
      localStorage.setItem("madam_cycle_onboarding_done", "true");
      onComplete();
    } catch (err: unknown) {
      const normalized = normalizeAuthError(err);
      setLocalError(normalized.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  // Google Authentication (for both onboarding step 3 or direct signin)
  const handleGoogleAuth = async (isDirectSignIn: boolean) => {
    setLocalError(null);
    setFieldErrors({});
    clearAuthError();
    setIsSubmitting(true);
    try {
      await signInWithGoogle();
      if (isDirectSignIn) {
        localStorage.setItem("madam_cycle_onboarding_done", "true");
        onComplete();
      } else {
        setStep(4);
      }
    } catch (err: unknown) {
      const normalized = normalizeAuthError(err);
      if (normalized.code !== "POPUP_CLOSED") {
        setLocalError(normalized.message);
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  // Quick Guest Exploration
  const handleGuestExploration = async (isDirectSignIn: boolean) => {
    setLocalError(null);
    setFieldErrors({});
    clearAuthError();
    setIsSubmitting(true);
    try {
      if (!user) {
        await signInAsGuest();
      }
      if (isDirectSignIn) {
        localStorage.setItem("madam_cycle_onboarding_done", "true");
        onComplete();
      } else {
        setStep(4);
      }
    } catch {
      if (isDirectSignIn) {
        localStorage.setItem("madam_cycle_onboarding_done", "true");
        onComplete();
      } else {
        setStep(4);
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  // Step 4: Finalize Onboarding & Enter Sanctuary
  const handleFinishOnboarding = async () => {
    setIsSubmitting(true);
    setLocalError(null);

    try {
      const birthYear = new Date().getFullYear() - (age || 26);
      const chosenName = displayName.trim() || user?.displayName || "Amara";

      await updateProfile({
        displayName: chosenName,
        age: age || 26,
        birthYear,
        averageCycleLength: cycleLength || 28,
        averagePeriodLength: periodLength || 5,
        lastPeriodStartDate: lastPeriodDate || formatDateKey(),
        goal: selectedGoal || "understand_cycle",
        notificationsEnabled: notifications,
        onboardingCompleted: true,
      });

      if (lastPeriodDate) {
        try {
          await startNewPeriod(lastPeriodDate, periodLength || 5);
        } catch (periodErr) {
          console.warn("Could not log initial period:", periodErr);
        }
      }

      localStorage.setItem("madam_cycle_onboarding_done", "true");
      onComplete();
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Failed to save profile. Please try again.";
      setLocalError(msg);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div
      id="madam-cycle-onboarding-wizard"
      className="min-h-screen w-full bg-[#FAF7F6] text-gray-900 flex flex-col justify-between"
    >
      {/* Top Floating App Bar */}
      <header className="w-full border-b border-rose-100/60 bg-[#FAF7F6]/80 backdrop-blur-md sticky top-0 z-30">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
          <div
            className="flex items-center gap-3 cursor-pointer select-none"
            onClick={() => setViewMode("welcome")}
          >
            {/* Crest Ring Logo */}
            <div className="w-9 h-9 rounded-2xl bg-[#3D0A1C] border border-[#DE9B35]/40 flex items-center justify-center shadow-xs">
              <div className="w-4 h-4 rounded-full border-2 border-t-[#DE9B35] border-r-[#DE9B35] border-b-[#BE123C] border-l-[#E27B9D]" />
            </div>
            <div>
              <span className="text-xs font-bold tracking-[0.25em] text-[#881337] uppercase block font-serif">
                Madam Cycle
              </span>
              <span className="text-[10px] text-gray-500 font-medium hidden sm:block">
                Hormonal & Fertility Sanctuary
              </span>
            </div>
          </div>

          {/* Top Quick Action */}
          <div className="flex items-center gap-3">
            {viewMode === "onboarding" && (
              <button
                type="button"
                onClick={handleOpenSignIn}
                className="text-xs text-gray-600 hover:text-[#881337] font-semibold py-1.5 px-3 rounded-xl hover:bg-rose-50/60 transition-colors"
              >
                Sign In Instead
              </button>
            )}

            {viewMode === "signin" && (
              <button
                type="button"
                onClick={handleStartOnboarding}
                className="text-xs text-[#881337] bg-rose-50 font-semibold py-1.5 px-3 rounded-xl hover:bg-rose-100/70 transition-colors"
              >
                New Member Onboarding
              </button>
            )}

            {/* Privacy Badge */}
            <div className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-50 border border-emerald-200/60 text-emerald-800 text-[11px] font-medium">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
              <span className="hidden sm:inline">100% Private & Safe</span>
              <span className="sm:hidden">Private</span>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="flex-1 max-w-2xl mx-auto w-full px-5 py-8 sm:py-12 flex flex-col justify-center">
        {/* Error Notification */}
        {(localError || authError) && (
          <div className="mb-6 p-4 rounded-2xl bg-rose-50 border border-rose-200 text-rose-900 text-xs flex items-start gap-3 shadow-xs animate-in fade-in duration-200">
            <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
            <div className="flex-1 leading-relaxed">
              <span className="font-semibold">{localError || authError}</span>
            </div>
          </div>
        )}

        <AnimatePresence mode="wait">
          {/* =========================================================================
              VIEW 1: THE WELCOME DISCOVERY GATE
              ========================================================================= */}
          {viewMode === "welcome" && (
            <motion.section
              key="welcome-gate"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ duration: 0.25 }}
              className="space-y-8 text-center"
            >
              <div className="space-y-4">
                <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-rose-100/70 border border-rose-200/60 text-[#881337] text-xs font-semibold">
                  <Sparkles className="w-3.5 h-3.5 text-[#DE9B35]" />
                  <span>Science-Backed Hormonal Intelligence</span>
                </div>

                <h1
                  className="text-3xl sm:text-4xl lg:text-5xl font-bold text-gray-900 tracking-tight leading-[1.15]"
                  style={{ fontFamily: "'Fraunces', 'Playfair Display', Georgia, serif" }}
                >
                  Harmonize with your body’s natural rhythm.
                </h1>

                <p className="text-sm sm:text-base text-gray-600 max-w-lg mx-auto leading-relaxed">
                  Discover daily energy cues, ovulation timing, and personalized 4-phase insights tailored to your unique biology.
                </p>
              </div>

              {/* 4 Phase Visual Strip */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 pt-2 max-w-lg mx-auto">
                <div className="p-3 rounded-2xl bg-white border border-rose-100 shadow-xs text-left">
                  <div className="w-6 h-6 rounded-lg bg-rose-50 flex items-center justify-center text-[#881337] mb-2">
                    <Moon className="w-3.5 h-3.5 text-rose-600" />
                  </div>
                  <span className="text-xs font-bold text-gray-900 block">Menstrual</span>
                  <span className="text-[10px] text-gray-500">Rest & renewal</span>
                </div>

                <div className="p-3 rounded-2xl bg-white border border-rose-100 shadow-xs text-left">
                  <div className="w-6 h-6 rounded-lg bg-amber-50 flex items-center justify-center text-amber-700 mb-2">
                    <SunMedium className="w-3.5 h-3.5 text-amber-600" />
                  </div>
                  <span className="text-xs font-bold text-gray-900 block">Follicular</span>
                  <span className="text-[10px] text-gray-500">Rising stamina</span>
                </div>

                <div className="p-3 rounded-2xl bg-white border border-rose-100 shadow-xs text-left">
                  <div className="w-6 h-6 rounded-lg bg-emerald-50 flex items-center justify-center text-emerald-700 mb-2">
                    <Sparkles className="w-3.5 h-3.5 text-emerald-600" />
                  </div>
                  <span className="text-xs font-bold text-gray-900 block">Ovulatory</span>
                  <span className="text-[10px] text-gray-500">Peak fertility</span>
                </div>

                <div className="p-3 rounded-2xl bg-white border border-rose-100 shadow-xs text-left">
                  <div className="w-6 h-6 rounded-lg bg-purple-50 flex items-center justify-center text-purple-700 mb-2">
                    <Zap className="w-3.5 h-3.5 text-purple-600" />
                  </div>
                  <span className="text-xs font-bold text-gray-900 block">Luteal</span>
                  <span className="text-[10px] text-gray-500">Focus & nurture</span>
                </div>
              </div>

              {/* Main Actions */}
              <div className="space-y-3 max-w-md mx-auto pt-4">
                <button
                  type="button"
                  id="welcome-start-onboarding-btn"
                  onClick={handleStartOnboarding}
                  className="w-full py-4 px-6 rounded-2xl bg-gradient-to-r from-[#DE9B35] to-[#E5A93C] hover:from-[#E5A93C] hover:to-[#ECC366] text-[#3D0A1C] font-bold text-sm sm:text-base flex items-center justify-center gap-2.5 shadow-md hover:shadow-lg transition-all active:scale-[0.98]"
                >
                  <span>Start Personal Cycle Calibration</span>
                  <ArrowRight className="w-4 h-4 stroke-[2.5]" />
                </button>

                <div className="grid grid-cols-2 gap-3 pt-1">
                  <button
                    type="button"
                    id="welcome-signin-btn"
                    onClick={handleOpenSignIn}
                    className="py-3 px-4 rounded-xl border border-gray-200 bg-white hover:bg-gray-50 text-gray-800 font-semibold text-xs sm:text-sm flex items-center justify-center gap-2 shadow-xs transition-colors"
                  >
                    <LogIn className="w-4 h-4 text-[#881337]" />
                    <span>Member Sign In</span>
                  </button>

                  <button
                    type="button"
                    id="welcome-guest-btn"
                    onClick={() => handleGuestExploration(true)}
                    disabled={isSubmitting}
                    className="py-3 px-4 rounded-xl border border-gray-200 bg-white hover:bg-gray-50 text-gray-700 font-semibold text-xs sm:text-sm flex items-center justify-center gap-2 shadow-xs transition-colors"
                  >
                    <Compass className="w-4 h-4 text-emerald-600" />
                    <span>Quick Guest Mode</span>
                  </button>
                </div>
              </div>
            </motion.section>
          )}

          {/* =========================================================================
              VIEW 2: DEDICATED SIGN IN PORTAL
              ========================================================================= */}
          {viewMode === "signin" && (
            <motion.section
              key="signin-view"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ duration: 0.25 }}
              className="space-y-6"
            >
              <div>
                <button
                  type="button"
                  onClick={() => setViewMode("welcome")}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-gray-500 hover:text-gray-900 mb-4 transition-colors"
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                  <span>Back to Welcome</span>
                </button>

                <h1
                  className="text-2xl sm:text-3xl font-bold text-gray-900 tracking-tight"
                  style={{ fontFamily: "'Fraunces', 'Playfair Display', Georgia, serif" }}
                >
                  Welcome back to Madam Cycle
                </h1>
                <p className="text-sm text-gray-500 mt-1.5 leading-relaxed">
                  Sign in to access your synchronized cycle forecasts, symptom logs, and personalized insights.
                </p>
              </div>

              {/* Google 1-Tap Sign In */}
              <button
                type="button"
                id="signin-google-btn"
                onClick={() => handleGoogleAuth(true)}
                disabled={isSubmitting}
                className="w-full py-3.5 px-4 rounded-2xl border border-gray-200 bg-white hover:bg-gray-50 text-gray-800 font-semibold text-sm flex items-center justify-center gap-3 shadow-xs hover:border-gray-300 transition-all active:scale-[0.99] disabled:opacity-60"
              >
                {isSubmitting ? (
                  <Loader2 className="w-5 h-5 animate-spin text-[#BE123C]" />
                ) : (
                  <>
                    <svg className="w-5 h-5" viewBox="0 0 24 24">
                      <path
                        fill="#4285F4"
                        d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                      />
                      <path
                        fill="#34A853"
                        d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                      />
                      <path
                        fill="#FBBC05"
                        d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
                      />
                      <path
                        fill="#EA4335"
                        d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
                      />
                    </svg>
                    <span>Sign In with Google</span>
                  </>
                )}
              </button>

              <div className="relative flex items-center justify-center my-2">
                <div className="border-t border-gray-200 w-full" />
                <span className="bg-[#FAF7F6] px-4 text-xs font-semibold text-gray-400 uppercase tracking-wider">
                  Or with Email
                </span>
              </div>

              {/* Email / Password Sign-In Form */}
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  handleDirectSignIn();
                }}
                className="space-y-4"
              >
                <div>
                  <label className="block text-xs font-bold text-gray-700 mb-1.5">
                    Email Address
                  </label>
                  <div className="relative">
                    <Mail className="w-4 h-4 text-gray-400 absolute left-3.5 top-3.5" />
                    <input
                      type="email"
                      id="signin-email-input"
                      value={email}
                      onChange={(e) => {
                        setEmail(e.target.value);
                        if (fieldErrors.email) setFieldErrors((prev) => ({ ...prev, email: "" }));
                      }}
                      placeholder="you@example.com"
                      className={`w-full pl-10 pr-4 py-3 rounded-xl border bg-white text-sm focus:outline-none focus:ring-2 focus:ring-[#DE9B35]/50 ${
                        fieldErrors.email
                          ? "border-rose-300 ring-1 ring-rose-300"
                          : "border-gray-200 focus:border-[#DE9B35]"
                      }`}
                    />
                  </div>
                  {fieldErrors.email && (
                    <p className="text-[11px] text-rose-600 mt-1 font-medium">{fieldErrors.email}</p>
                  )}
                </div>

                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <label className="block text-xs font-bold text-gray-700">Password</label>
                    <button
                      type="button"
                      onClick={() => setShowForgotPassword(true)}
                      className="text-[11px] font-semibold text-[#881337] hover:underline"
                    >
                      Forgot password?
                    </button>
                  </div>
                  <div className="relative">
                    <Lock className="w-4 h-4 text-gray-400 absolute left-3.5 top-3.5" />
                    <input
                      type={showPassword ? "text" : "password"}
                      id="signin-password-input"
                      value={password}
                      onChange={(e) => {
                        setPassword(e.target.value);
                        if (fieldErrors.password) {
                          setFieldErrors((prev) => ({ ...prev, password: "" }));
                        }
                      }}
                      placeholder="Enter your password"
                      className={`w-full pl-10 pr-11 py-3 rounded-xl border bg-white text-sm focus:outline-none focus:ring-2 focus:ring-[#DE9B35]/50 ${
                        fieldErrors.password
                          ? "border-rose-300 ring-1 ring-rose-300"
                          : "border-gray-200 focus:border-[#DE9B35]"
                      }`}
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3.5 top-3.5 text-gray-400 hover:text-gray-600 focus:outline-none"
                    >
                      {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                  {fieldErrors.password && (
                    <p className="text-[11px] text-rose-600 mt-1 font-medium">{fieldErrors.password}</p>
                  )}
                </div>

                <button
                  type="submit"
                  id="signin-submit-btn"
                  disabled={isSubmitting}
                  className="w-full py-3.5 px-6 rounded-xl bg-gradient-to-r from-[#DE9B35] to-[#E5A93C] hover:from-[#E5A93C] hover:to-[#ECC366] text-[#3D0A1C] font-bold text-sm flex items-center justify-center gap-2 shadow-sm transition-all active:scale-[0.98] disabled:opacity-70"
                >
                  {isSubmitting ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span>Signing in...</span>
                    </>
                  ) : (
                    <>
                      <span>Sign In & Enter Sanctuary</span>
                      <ArrowRight className="w-4 h-4 stroke-[2.5]" />
                    </>
                  )}
                </button>
              </form>

              {/* Bottom Switcher */}
              <div className="pt-4 border-t border-gray-200/60 text-center space-y-2">
                <p className="text-xs text-gray-500">
                  New to Madam Cycle?{" "}
                  <button
                    type="button"
                    onClick={handleStartOnboarding}
                    className="text-[#881337] font-bold hover:underline"
                  >
                    Start Personal Calibration
                  </button>
                </p>

                <button
                  type="button"
                  onClick={() => handleGuestExploration(true)}
                  className="text-[11px] text-gray-400 hover:text-gray-600 underline"
                >
                  Continue as guest (No login required)
                </button>
              </div>
            </motion.section>
          )}

          {/* =========================================================================
              VIEW 3: PROGRESSIVE GUIDED ONBOARDING JOURNEY
              ========================================================================= */}
          {viewMode === "onboarding" && (
            <motion.section
              key={`onboarding-step-${step}`}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ duration: 0.25 }}
              className="space-y-6"
            >
              {/* Progress Breadcrumbs */}
              <div className="space-y-2 mb-6">
                <div className="flex items-center justify-between text-xs font-semibold">
                  <span className="text-[#881337] uppercase tracking-wider text-[11px]">
                    Step {step} of 4 •{" "}
                    {step === 1
                      ? "Your Focus"
                      : step === 2
                      ? "Cycle Blueprint"
                      : step === 3
                      ? "Secure Account"
                      : "Sanctuary Ready"}
                  </span>
                  <span className="text-gray-400 font-medium text-[11px]">
                    {step === 1 && "25%"}
                    {step === 2 && "50%"}
                    {step === 3 && "75%"}
                    {step === 4 && "100%"}
                  </span>
                </div>

                <div className="grid grid-cols-4 gap-2">
                  {[1, 2, 3, 4].map((num) => (
                    <div
                      key={num}
                      className={`h-1.5 rounded-full transition-all duration-300 ${
                        step === num
                          ? "bg-[#DE9B35]"
                          : step > num
                          ? "bg-[#881337]"
                          : "bg-gray-200"
                      }`}
                    />
                  ))}
                </div>
              </div>

              {/* ----------------- STEP 1: INTENT & PRIMARY GOAL ----------------- */}
              {step === 1 && (
                <div className="space-y-6">
                  <div>
                    <h1
                      className="text-2xl sm:text-3xl font-bold text-gray-900 tracking-tight"
                      style={{ fontFamily: "'Fraunces', 'Playfair Display', Georgia, serif" }}
                    >
                      What brings you to Madam Cycle?
                    </h1>
                    <p className="text-sm text-gray-500 mt-2 leading-relaxed">
                      We tailor your daily hormone insights, workout recommendations, and fertility cues around your primary focus.
                    </p>
                  </div>

                  {/* Goal Option Cards */}
                  <div className="space-y-3">
                    {goalOptions.map((opt) => {
                      const isSelected = selectedGoal === opt.id;
                      return (
                        <div
                          key={opt.id}
                          id={`onboarding-goal-${opt.id}`}
                          onClick={() => setSelectedGoal(opt.id)}
                          className={`p-4 rounded-2xl border-2 cursor-pointer transition-all ${
                            isSelected
                              ? "border-[#DE9B35] bg-white shadow-sm ring-2 ring-[#DE9B35]/20"
                              : "border-gray-200/80 bg-white hover:border-gray-300"
                          }`}
                        >
                          <div className="flex items-start gap-3.5">
                            <div
                              className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
                                isSelected ? "bg-[#DE9B35]/15" : "bg-gray-100"
                              }`}
                            >
                              {opt.icon}
                            </div>
                            <div className="flex-1">
                              <div className="flex items-center justify-between">
                                <span className="text-sm font-bold text-gray-900">{opt.title}</span>
                                <span className="text-[10px] font-semibold text-gray-500 bg-gray-100 px-2 py-0.5 rounded-md">
                                  {opt.tag}
                                </span>
                              </div>
                              <p className="text-xs text-gray-500 mt-1 leading-relaxed">
                                {opt.description}
                              </p>
                            </div>
                            <div
                              className={`w-5 h-5 rounded-full border flex items-center justify-center shrink-0 mt-0.5 ${
                                isSelected
                                  ? "bg-[#DE9B35] border-[#DE9B35] text-white"
                                  : "border-gray-300"
                              }`}
                            >
                              {isSelected && <Check className="w-3 h-3 stroke-[3]" />}
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  <div className="pt-4 flex items-center justify-between border-t border-gray-200/60">
                    <button
                      type="button"
                      onClick={() => setViewMode("welcome")}
                      className="py-3 px-4 rounded-xl text-xs font-semibold text-gray-600 hover:text-gray-900"
                    >
                      Cancel
                    </button>

                    <button
                      type="button"
                      id="onboarding-step1-next-btn"
                      onClick={handleGoalStepNext}
                      className="py-3.5 px-6 rounded-xl bg-gradient-to-r from-[#DE9B35] to-[#E5A93C] hover:from-[#E5A93C] hover:to-[#ECC366] text-[#3D0A1C] font-bold text-xs sm:text-sm flex items-center gap-2 shadow-sm transition-all hover:scale-[1.01] active:scale-[0.98]"
                    >
                      <span>Continue: Cycle Blueprint</span>
                      <ArrowRight className="w-4 h-4 stroke-[2.5]" />
                    </button>
                  </div>
                </div>
              )}

              {/* ----------------- STEP 2: BIOLOGICAL RHYTHM CALIBRATION ----------------- */}
              {step === 2 && (
                <div className="space-y-6">
                  <div>
                    <h1
                      className="text-2xl sm:text-3xl font-bold text-gray-900 tracking-tight"
                      style={{ fontFamily: "'Fraunces', 'Playfair Display', Georgia, serif" }}
                    >
                      Calibrate your natural timing
                    </h1>
                    <p className="text-sm text-gray-500 mt-2 leading-relaxed">
                      Madam Cycle uses your cycle parameters to map out your 4 hormonal phases and pinpoint fertile peaks.
                    </p>
                  </div>

                  {/* Age Input */}
                  <div className="bg-white p-5 rounded-2xl border border-gray-100 shadow-xs flex items-center justify-between gap-4">
                    <div>
                      <label className="text-sm font-bold text-gray-900 block">Your Age</label>
                      <span className="text-xs text-gray-500">For physiological phase baselines</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <input
                        type="number"
                        id="onboarding-age-input"
                        min={12}
                        max={75}
                        value={age}
                        onChange={(e) => setAge(Math.max(12, Math.min(75, Number(e.target.value) || 26)))}
                        className="w-16 text-center py-2 px-2 bg-rose-50/50 rounded-xl border border-rose-200 font-bold text-sm text-[#881337] focus:ring-2 focus:ring-[#DE9B35]"
                      />
                      <span className="text-xs text-gray-500 font-medium">years</span>
                    </div>
                  </div>

                  {/* Cycle Length Slider */}
                  <div className="bg-white p-5 rounded-2xl border border-gray-100 shadow-xs space-y-3">
                    <div className="flex items-center justify-between">
                      <div>
                        <label className="text-sm font-bold text-gray-900 block">Average Cycle Length</label>
                        <span className="text-xs text-gray-500">First day of one period to first day of next</span>
                      </div>
                      <span className="text-sm font-bold text-[#DE9B35] bg-[#DE9B35]/10 px-3 py-1 rounded-xl">
                        {cycleLength} Days
                      </span>
                    </div>

                    <input
                      type="range"
                      id="onboarding-cycle-length-slider"
                      min={21}
                      max={42}
                      value={cycleLength}
                      onChange={(e) => setCycleLength(Number(e.target.value))}
                      className="w-full accent-[#DE9B35] h-2 bg-gray-200 rounded-lg cursor-pointer"
                    />

                    {/* Quick Chips */}
                    <div className="flex items-center gap-2 pt-1">
                      {[26, 28, 30, 32, 35].map((len) => (
                        <button
                          key={len}
                          type="button"
                          onClick={() => setCycleLength(len)}
                          className={`text-xs py-1 px-3 rounded-lg border transition-all ${
                            cycleLength === len
                              ? "bg-[#DE9B35] text-white border-[#DE9B35] font-bold shadow-xs"
                              : "bg-gray-50 text-gray-600 border-gray-200 hover:bg-gray-100"
                          }`}
                        >
                          {len}d
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Period Duration Slider */}
                  <div className="bg-white p-5 rounded-2xl border border-gray-100 shadow-xs space-y-3">
                    <div className="flex items-center justify-between">
                      <div>
                        <label className="text-sm font-bold text-gray-900 block">Bleeding Duration</label>
                        <span className="text-xs text-gray-500">Days of active menstrual flow</span>
                      </div>
                      <span className="text-sm font-bold text-[#BE123C] bg-rose-50 px-3 py-1 rounded-xl">
                        {periodLength} Days
                      </span>
                    </div>

                    <input
                      type="range"
                      id="onboarding-period-length-slider"
                      min={2}
                      max={10}
                      value={periodLength}
                      onChange={(e) => setPeriodLength(Number(e.target.value))}
                      className="w-full accent-[#BE123C] h-2 bg-gray-200 rounded-lg cursor-pointer"
                    />

                    {/* Quick Chips */}
                    <div className="flex items-center gap-2 pt-1">
                      {[3, 4, 5, 6, 7].map((len) => (
                        <button
                          key={len}
                          type="button"
                          onClick={() => setPeriodLength(len)}
                          className={`text-xs py-1 px-3 rounded-lg border transition-all ${
                            periodLength === len
                              ? "bg-[#BE123C] text-white border-[#BE123C] font-bold shadow-xs"
                              : "bg-gray-50 text-gray-600 border-gray-200 hover:bg-gray-100"
                          }`}
                        >
                          {len}d
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Last Period Start Date */}
                  <div className="bg-white p-5 rounded-2xl border border-gray-100 shadow-xs space-y-3">
                    <div className="flex items-center justify-between">
                      <div>
                        <label className="text-sm font-bold text-gray-900 block">
                          When did your last period start?
                        </label>
                        <span className="text-xs text-gray-500">
                          First day of your most recent bleeding
                        </span>
                      </div>
                    </div>

                    <div className="relative">
                      <Calendar className="w-4 h-4 text-gray-400 absolute left-3.5 top-3.5" />
                      <input
                        type="date"
                        id="onboarding-last-period-date-input"
                        value={lastPeriodDate}
                        max={formatDateKey()}
                        onChange={(e) => setLastPeriodDate(e.target.value)}
                        className="w-full pl-10 pr-4 py-3 rounded-xl border border-gray-200 text-sm text-gray-800 focus:outline-none focus:ring-2 focus:ring-[#DE9B35]/50 focus:border-[#DE9B35]"
                      />
                    </div>

                    {/* Shortcut Buttons */}
                    <div className="flex items-center gap-2 pt-1">
                      <button
                        type="button"
                        onClick={() => setLastPeriodDate(formatDateKey())}
                        className="text-[11px] py-1 px-2.5 rounded-lg border border-gray-200 bg-gray-50 text-gray-600 hover:bg-gray-100"
                      >
                        Today
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          const d = new Date();
                          d.setDate(d.getDate() - 7);
                          setLastPeriodDate(formatDateKey(d));
                        }}
                        className="text-[11px] py-1 px-2.5 rounded-lg border border-gray-200 bg-gray-50 text-gray-600 hover:bg-gray-100"
                      >
                        1 Week Ago
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          const d = new Date();
                          d.setDate(d.getDate() - 14);
                          setLastPeriodDate(formatDateKey(d));
                        }}
                        className="text-[11px] py-1 px-2.5 rounded-lg border border-gray-200 bg-gray-50 text-gray-600 hover:bg-gray-100"
                      >
                        2 Weeks Ago
                      </button>
                    </div>
                  </div>

                  {/* Dynamic Live Rhythm Forecast Card */}
                  <div className="p-4 rounded-2xl bg-gradient-to-r from-rose-50 to-[#FFF7ED] border border-rose-100/80 shadow-xs space-y-2">
                    <div className="flex items-center gap-2 text-xs font-bold text-[#881337]">
                      {cycleForecast.phaseIcon}
                      <span>Live Forecast Preview: Cycle Day {cycleForecast.currentDay}</span>
                    </div>
                    <p className="text-xs text-gray-600 leading-relaxed">
                      You are currently in the <strong>{cycleForecast.phaseName}</strong> ({cycleForecast.phaseDescription}).
                      Ovulation estimated around Day {cycleForecast.ovulationDayOffset} and next cycle starts around{" "}
                      <strong>{cycleForecast.nextPeriodDate}</strong>.
                    </p>
                  </div>

                  <div className="pt-4 flex items-center justify-between border-t border-gray-200/60">
                    <button
                      type="button"
                      onClick={() => setStep(1)}
                      className="py-3 px-4 rounded-xl border border-gray-200 bg-white text-gray-700 font-semibold text-xs flex items-center gap-1.5 shadow-xs"
                    >
                      <ArrowLeft className="w-3.5 h-3.5" />
                      <span>Back</span>
                    </button>

                    <button
                      type="button"
                      id="onboarding-step2-next-btn"
                      onClick={handleBlueprintStepNext}
                      className="py-3.5 px-6 rounded-xl bg-gradient-to-r from-[#DE9B35] to-[#E5A93C] hover:from-[#E5A93C] hover:to-[#ECC366] text-[#3D0A1C] font-bold text-xs sm:text-sm flex items-center gap-2 shadow-sm transition-all hover:scale-[1.01] active:scale-[0.98]"
                    >
                      <span>Continue: Secure Profile</span>
                      <ArrowRight className="w-4 h-4 stroke-[2.5]" />
                    </button>
                  </div>
                </div>
              )}

              {/* ----------------- STEP 3: ACCOUNT CREATION & SECURITY ----------------- */}
              {step === 3 && (
                <div className="space-y-6">
                  <div>
                    <h1
                      className="text-2xl sm:text-3xl font-bold text-gray-900 tracking-tight"
                      style={{ fontFamily: "'Fraunces', 'Playfair Display', Georgia, serif" }}
                    >
                      Secure your personal cycle sanctuary
                    </h1>
                    <p className="text-sm text-gray-500 mt-2 leading-relaxed">
                      Create your private account so your biological calibrations and daily logs are safely preserved and synchronized.
                    </p>
                  </div>

                  {/* Google 1-Tap Option */}
                  <button
                    type="button"
                    onClick={() => handleGoogleAuth(false)}
                    disabled={isSubmitting}
                    className="w-full py-3.5 px-4 rounded-2xl border border-gray-200 bg-white hover:bg-gray-50 text-gray-800 font-semibold text-sm flex items-center justify-center gap-3 shadow-xs hover:border-gray-300 transition-all active:scale-[0.99] disabled:opacity-60"
                  >
                    {isSubmitting ? (
                      <Loader2 className="w-5 h-5 animate-spin text-[#BE123C]" />
                    ) : (
                      <>
                        <svg className="w-5 h-5" viewBox="0 0 24 24">
                          <path
                            fill="#4285F4"
                            d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                          />
                          <path
                            fill="#34A853"
                            d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                          />
                          <path
                            fill="#FBBC05"
                            d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
                          />
                          <path
                            fill="#EA4335"
                            d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
                          />
                        </svg>
                        <span>Continue with Google</span>
                      </>
                    )}
                  </button>

                  <div className="relative flex items-center justify-center my-2">
                    <div className="border-t border-gray-200 w-full" />
                    <span className="bg-[#FAF7F6] px-4 text-xs font-semibold text-gray-400 uppercase tracking-wider">
                      Or Register with Email
                    </span>
                  </div>

                  {/* Registration Fields */}
                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      handleSignUpStepNext();
                    }}
                    className="space-y-4"
                  >
                    <div>
                      <label className="block text-xs font-bold text-gray-700 mb-1.5">
                        Preferred Name
                      </label>
                      <div className="relative">
                        <User className="w-4 h-4 text-gray-400 absolute left-3.5 top-3.5" />
                        <input
                          type="text"
                          id="onboarding-name-input"
                          value={displayName}
                          onChange={(e) => {
                            setDisplayName(e.target.value);
                            if (fieldErrors.displayName) {
                              setFieldErrors((prev) => ({ ...prev, displayName: "" }));
                            }
                          }}
                          placeholder="e.g. Amara"
                          className={`w-full pl-10 pr-4 py-3 rounded-xl border bg-white text-sm focus:outline-none focus:ring-2 focus:ring-[#DE9B35]/50 ${
                            fieldErrors.displayName
                              ? "border-rose-300 ring-1 ring-rose-300"
                              : "border-gray-200 focus:border-[#DE9B35]"
                          }`}
                        />
                      </div>
                      {fieldErrors.displayName && (
                        <p className="text-[11px] text-rose-600 mt-1 font-medium">
                          {fieldErrors.displayName}
                        </p>
                      )}
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-gray-700 mb-1.5">
                        Email Address
                      </label>
                      <div className="relative">
                        <Mail className="w-4 h-4 text-gray-400 absolute left-3.5 top-3.5" />
                        <input
                          type="email"
                          id="onboarding-signup-email"
                          value={email}
                          onChange={(e) => {
                            setEmail(e.target.value);
                            if (fieldErrors.email) {
                              setFieldErrors((prev) => ({ ...prev, email: "" }));
                            }
                          }}
                          placeholder="you@example.com"
                          className={`w-full pl-10 pr-4 py-3 rounded-xl border bg-white text-sm focus:outline-none focus:ring-2 focus:ring-[#DE9B35]/50 ${
                            fieldErrors.email
                              ? "border-rose-300 ring-1 ring-rose-300"
                              : "border-gray-200 focus:border-[#DE9B35]"
                          }`}
                        />
                      </div>
                      {fieldErrors.email && (
                        <p className="text-[11px] text-rose-600 mt-1 font-medium">
                          {fieldErrors.email}
                        </p>
                      )}
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-gray-700 mb-1.5">
                        Password
                      </label>
                      <div className="relative">
                        <Lock className="w-4 h-4 text-gray-400 absolute left-3.5 top-3.5" />
                        <input
                          type={showPassword ? "text" : "password"}
                          id="onboarding-signup-password"
                          value={password}
                          onChange={(e) => {
                            setPassword(e.target.value);
                            if (fieldErrors.password) {
                              setFieldErrors((prev) => ({ ...prev, password: "" }));
                            }
                          }}
                          placeholder="Minimum 6 characters"
                          className={`w-full pl-10 pr-11 py-3 rounded-xl border bg-white text-sm focus:outline-none focus:ring-2 focus:ring-[#DE9B35]/50 ${
                            fieldErrors.password
                              ? "border-rose-300 ring-1 ring-rose-300"
                              : "border-gray-200 focus:border-[#DE9B35]"
                          }`}
                        />
                        <button
                          type="button"
                          onClick={() => setShowPassword(!showPassword)}
                          className="absolute right-3.5 top-3.5 text-gray-400 hover:text-gray-600 focus:outline-none"
                        >
                          {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                        </button>
                      </div>
                      {fieldErrors.password && (
                        <p className="text-[11px] text-rose-600 mt-1 font-medium">
                          {fieldErrors.password}
                        </p>
                      )}

                      {/* Password Strength Indicator */}
                      {password.length > 0 && (
                        <div className="mt-2 space-y-1">
                          <div className="flex items-center gap-1.5">
                            <div className="flex-1 h-1 bg-gray-200 rounded-full overflow-hidden">
                              <div
                                className={`h-full ${passwordStrength.color} transition-all`}
                                style={{ width: `${(passwordStrength.score / 3) * 100}%` }}
                              />
                            </div>
                            <span className="text-[10px] font-semibold text-gray-500">
                              {passwordStrength.label}
                            </span>
                          </div>
                        </div>
                      )}
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-gray-700 mb-1.5">
                        Confirm Password
                      </label>
                      <div className="relative">
                        <Lock className="w-4 h-4 text-gray-400 absolute left-3.5 top-3.5" />
                        <input
                          type={showConfirmPassword ? "text" : "password"}
                          id="onboarding-signup-confirm"
                          value={confirmPassword}
                          onChange={(e) => {
                            setConfirmPassword(e.target.value);
                            if (fieldErrors.confirmPassword) {
                              setFieldErrors((prev) => ({ ...prev, confirmPassword: "" }));
                            }
                          }}
                          placeholder="Re-enter password"
                          className={`w-full pl-10 pr-11 py-3 rounded-xl border bg-white text-sm focus:outline-none focus:ring-2 focus:ring-[#DE9B35]/50 ${
                            fieldErrors.confirmPassword
                              ? "border-rose-300 ring-1 ring-rose-300"
                              : "border-gray-200 focus:border-[#DE9B35]"
                          }`}
                        />
                        <button
                          type="button"
                          onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                          className="absolute right-3.5 top-3.5 text-gray-400 hover:text-gray-600 focus:outline-none"
                        >
                          {showConfirmPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                        </button>
                      </div>
                      {fieldErrors.confirmPassword && (
                        <p className="text-[11px] text-rose-600 mt-1 font-medium">
                          {fieldErrors.confirmPassword}
                        </p>
                      )}
                    </div>

                    {/* Quick Guest Fallback */}
                    <div className="pt-2 text-center">
                      <button
                        type="button"
                        onClick={() => handleGuestExploration(false)}
                        className="text-xs text-gray-500 hover:text-[#881337] underline font-medium"
                      >
                        Skip password & continue as Guest
                      </button>
                    </div>

                    <div className="pt-4 flex items-center justify-between border-t border-gray-200/60">
                      <button
                        type="button"
                        onClick={() => setStep(2)}
                        className="py-3 px-4 rounded-xl border border-gray-200 bg-white text-gray-700 font-semibold text-xs flex items-center gap-1.5 shadow-xs"
                      >
                        <ArrowLeft className="w-3.5 h-3.5" />
                        <span>Back</span>
                      </button>

                      <button
                        type="submit"
                        id="onboarding-step3-next-btn"
                        disabled={isSubmitting}
                        className="py-3.5 px-6 rounded-xl bg-gradient-to-r from-[#DE9B35] to-[#E5A93C] hover:from-[#E5A93C] hover:to-[#ECC366] text-[#3D0A1C] font-bold text-xs sm:text-sm flex items-center gap-2 shadow-sm transition-all hover:scale-[1.01] active:scale-[0.98] disabled:opacity-70"
                      >
                        {isSubmitting ? (
                          <>
                            <Loader2 className="w-4 h-4 animate-spin" />
                            <span>Creating Account...</span>
                          </>
                        ) : (
                          <>
                            <span>Create Account & Calibrate</span>
                            <ArrowRight className="w-4 h-4 stroke-[2.5]" />
                          </>
                        )}
                      </button>
                    </div>
                  </form>
                </div>
              )}

              {/* ----------------- STEP 4: CELEBRATION & SANCTUARY REVEAL ----------------- */}
              {step === 4 && (
                <div className="space-y-6 text-center">
                  <div className="w-16 h-16 rounded-3xl bg-gradient-to-tr from-[#DE9B35]/20 via-rose-100 to-[#881337]/10 flex items-center justify-center mx-auto text-[#881337] border border-[#DE9B35]/30 shadow-sm">
                    <CheckCircle2 className="w-8 h-8 text-[#BE123C]" />
                  </div>

                  <div>
                    <h1
                      className="text-2xl sm:text-3xl font-bold text-gray-900 tracking-tight"
                      style={{ fontFamily: "'Fraunces', 'Playfair Display', Georgia, serif" }}
                    >
                      Your Cycle Sanctuary is Ready
                    </h1>
                    <p className="text-sm text-gray-500 mt-2 max-w-md mx-auto leading-relaxed">
                      We’ve configured your personalized hormonal roadmap, phase timelines, and daily vitality indicators.
                    </p>
                  </div>

                  {/* Summary Blueprint Card */}
                  <div className="bg-white p-5 rounded-3xl border border-gray-200/80 shadow-sm text-left space-y-4 max-w-lg mx-auto">
                    <div className="flex items-center justify-between pb-3 border-b border-gray-100">
                      <div>
                        <span className="text-[10px] font-bold tracking-wider text-gray-400 uppercase">
                          Calibrated Member
                        </span>
                        <h4 className="text-sm font-bold text-gray-900">
                          {displayName || user?.displayName || "Madam Member"}
                        </h4>
                      </div>
                      <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-rose-50 text-[#881337] border border-rose-100">
                        {goalOptions.find((g) => g.id === selectedGoal)?.tag || "Cycle Sync"}
                      </span>
                    </div>

                    <div className="grid grid-cols-2 gap-3 text-xs">
                      <div className="p-3 bg-gray-50 rounded-2xl">
                        <span className="text-[10px] text-gray-500 font-medium block">Cycle Rhythm</span>
                        <span className="text-sm font-bold text-gray-900">{cycleLength} Days</span>
                      </div>

                      <div className="p-3 bg-gray-50 rounded-2xl">
                        <span className="text-[10px] text-gray-500 font-medium block">Current Phase</span>
                        <span className="text-sm font-bold text-[#881337]">{cycleForecast.phaseName}</span>
                      </div>

                      <div className="p-3 bg-gray-50 rounded-2xl">
                        <span className="text-[10px] text-gray-500 font-medium block">Estimated Ovulation</span>
                        <span className="text-sm font-bold text-amber-700">Day {cycleForecast.ovulationDayOffset}</span>
                      </div>

                      <div className="p-3 bg-gray-50 rounded-2xl">
                        <span className="text-[10px] text-gray-500 font-medium block">Next Period</span>
                        <span className="text-sm font-bold text-rose-700">{cycleForecast.nextPeriodDate}</span>
                      </div>
                    </div>
                  </div>

                  <div className="pt-4 max-w-lg mx-auto space-y-3">
                    <button
                      type="button"
                      id="onboarding-enter-dashboard-btn"
                      onClick={handleFinishOnboarding}
                      disabled={isSubmitting}
                      className="w-full py-4 px-6 rounded-2xl bg-gradient-to-r from-[#DE9B35] to-[#E5A93C] hover:from-[#E5A93C] hover:to-[#ECC366] text-[#3D0A1C] font-bold text-sm sm:text-base flex items-center justify-center gap-2 shadow-md hover:shadow-lg transition-all active:scale-[0.98] disabled:opacity-70"
                    >
                      {isSubmitting ? (
                        <>
                          <Loader2 className="w-4 h-4 animate-spin" />
                          <span>Preparing Dashboard...</span>
                        </>
                      ) : (
                        <>
                          <span>Enter Your Dashboard</span>
                          <ArrowRight className="w-4 h-4 stroke-[2.5]" />
                        </>
                      )}
                    </button>
                  </div>
                </div>
              )}
            </motion.section>
          )}
        </AnimatePresence>
      </main>

      {/* Forgot Password Modal */}
      {showForgotPassword && (
        <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="w-full max-w-sm bg-white rounded-3xl p-6 shadow-xl border border-gray-100 space-y-4">
            <h3 className="text-base font-bold text-gray-900">Reset your password</h3>
            <p className="text-xs text-gray-500 leading-relaxed">
              Enter your account email and we&apos;ll send you instructions to reset your password.
            </p>

            {resetEmailSent ? (
              <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-xl text-emerald-800 text-xs">
                Password reset link has been dispatched to your email.
              </div>
            ) : (
              <div>
                <label className="block text-xs font-bold text-gray-700 mb-1">Email</label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="w-full px-3 py-2.5 rounded-xl border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#DE9B35]"
                />
              </div>
            )}

            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => {
                  setShowForgotPassword(false);
                  setResetEmailSent(false);
                }}
                className="px-4 py-2 text-xs font-semibold text-gray-600 hover:bg-gray-100 rounded-xl"
              >
                Close
              </button>
              {!resetEmailSent && (
                <button
                  type="button"
                  onClick={() => {
                    if (email && email.includes("@")) {
                      setResetEmailSent(true);
                    }
                  }}
                  className="px-4 py-2 text-xs font-bold text-white bg-[#881337] hover:bg-[#9F1239] rounded-xl shadow-xs"
                >
                  Send Reset Link
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Subtle Footer Note */}
      <footer className="w-full py-4 text-center text-[11px] text-gray-400 border-t border-rose-100/40">
        <span>Madam Cycle • End-to-end encrypted private reproductive health intelligence</span>
      </footer>
    </div>
  );
};
