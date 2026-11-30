import React, { useState } from "react";
import { AuthProvider, useAuth } from "./lib/firebase/auth-context";
import { CycleProvider } from "./lib/cycle/cycle-context";
import { Navbar, type NavTab } from "./components/layout/Navbar";
import { BottomNav } from "./components/layout/BottomNav";
import { Footer } from "./components/layout/Footer";
import { DashboardPage } from "./pages/DashboardPage";
import { CycleCalendarPage } from "./pages/CycleCalendarPage";
import { FertilityPage } from "./pages/FertilityPage";
import { EducationPage } from "./pages/EducationPage";
import { ProfilePage } from "./pages/ProfilePage";
import { DailyLogModal } from "./components/shared/DailyLogModal";
import { SplashScreen } from "./components/splash/SplashScreen";
import { OnboardingWizard } from "./components/onboarding/OnboardingWizard";

function AppContent() {
  const { user, loading: authLoading, isAuthenticated } = useAuth();
  const [activeTab, setActiveTab] = useState<NavTab>("dashboard");
  const [showSplash, setShowSplash] = useState<boolean>(() => {
    try {
      return !sessionStorage.getItem("madam_cycle_splash_viewed");
    } catch {
      return false;
    }
  });
  const [showManualOnboarding, setShowManualOnboarding] = useState<boolean>(false);

  const handleSplashComplete = () => {
    try {
      sessionStorage.setItem("madam_cycle_splash_viewed", "true");
    } catch {}
    setShowSplash(false);
  };

  // 1. Initial Splash Screen (only runs once per browser session)
  if (showSplash) {
    return <SplashScreen onComplete={handleSplashComplete} />;
  }

  // 2. Auth Loading Spinner
  if (authLoading) {
    return (
      <div className="min-h-screen bg-[#FAF7F6] flex flex-col items-center justify-center">
        <div className="flex flex-col items-center gap-3">
          <div className="w-12 h-12 rounded-2xl bg-[#3D0A1C] border border-[#DE9B35]/30 flex items-center justify-center shadow-md animate-pulse">
            <div className="w-6 h-6 rounded-full border-2 border-t-[#DE9B35] border-r-[#DE9B35] border-b-[#BE123C] border-l-[#E27B9D] animate-spin" />
          </div>
          <span className="text-xs font-semibold text-[#881337] tracking-wider uppercase">
            Madam Cycle
          </span>
        </div>
      </div>
    );
  }

  // 3. AUTH WALL: If user is not authenticated AND has no stored session, show OnboardingWizard
  const hasLocalSession = Boolean(
    typeof window !== "undefined" && localStorage.getItem("madam_cycle_local_auth_user")
  );
  const isAuthWallActive = (!user && !isAuthenticated && !hasLocalSession) || showManualOnboarding;

  if (isAuthWallActive) {
    return (
      <OnboardingWizard
        onComplete={() => {
          setShowManualOnboarding(false);
        }}
      />
    );
  }

  // 4. Authenticated Main Application
  return (
    <div className="min-h-screen bg-[#FAF7F6] text-gray-900 flex flex-col font-sans selection:bg-rose-200 selection:text-rose-900">
      {/* Main Top Navigation */}
      <Navbar
        activeTab={activeTab}
        onTabChange={setActiveTab}
      />

      {/* Primary View Container */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 flex-1 w-full">
        {activeTab === "dashboard" && <DashboardPage onNavigate={setActiveTab} />}
        {activeTab === "calendar" && <CycleCalendarPage />}
        {activeTab === "fertility" && <FertilityPage />}
        {activeTab === "learn" && <EducationPage />}
        {activeTab === "profile" && <ProfilePage />}
      </main>

      {/* Web Footer */}
      <Footer onTabChange={setActiveTab} />

      {/* Mobile-First Bottom Navigation Dock */}
      <BottomNav activeTab={activeTab} onTabChange={setActiveTab} />

      {/* Global Daily Log Modal */}
      <DailyLogModal />
    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <CycleProvider>
        <AppContent />
      </CycleProvider>
    </AuthProvider>
  );
}
