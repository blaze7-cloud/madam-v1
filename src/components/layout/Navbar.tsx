import React from "react";
import {
  LayoutDashboard,
  Calendar,
  Sparkles,
  BookOpen,
  User,
  Plus,
  Heart,
  Droplet,
} from "lucide-react";
import { useCycle } from "@/src/lib/cycle/cycle-context";
import { useAuth } from "@/src/lib/firebase/auth-context";

export type NavTab = "dashboard" | "calendar" | "fertility" | "learn" | "profile";

interface NavbarProps {
  activeTab: NavTab;
  onTabChange: (tab: NavTab) => void;
}

export const Navbar: React.FC<NavbarProps> = ({ activeTab, onTabChange }) => {
  const { openLogModal, currentCycleDay, currentPhaseTitle } = useCycle();
  const { user } = useAuth();

  const navLinks: { id: NavTab; label: string; icon: React.FC<{ className?: string }> }[] = [
    { id: "dashboard", label: "Dashboard", icon: LayoutDashboard },
    { id: "calendar", label: "Cycle Calendar", icon: Calendar },
    { id: "fertility", label: "Fertility & Ovulation", icon: Sparkles },
    { id: "learn", label: "Health Library", icon: BookOpen },
    { id: "profile", label: "Settings & Profile", icon: User },
  ];

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-gray-100 shadow-xs">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo & Current Cycle Pill */}
          <div className="flex items-center gap-6">
            <button
              type="button"
              onClick={() => onTabChange("dashboard")}
              className="flex items-center gap-2.5 focus:outline-none group text-left"
            >
              <div className="w-9 h-9 rounded-2xl bg-gradient-to-br from-[#BE123C] to-[#881337] flex items-center justify-center text-white shadow-xs group-hover:scale-105 transition-transform">
                <Heart className="w-5 h-5 fill-white/20 stroke-[2.2]" />
              </div>
              <div>
                <span className="text-lg font-bold text-gray-900 tracking-tight block leading-tight">
                  Madam<span className="text-[#BE123C]">Cycle</span>
                </span>
                <span className="text-[10px] font-semibold text-gray-400 uppercase tracking-wider block">
                  Reproductive Health
                </span>
              </div>
            </button>

            {/* Live Cycle Pill on Desktop */}
            <div className="hidden lg:flex items-center gap-2 px-3 py-1 rounded-full bg-[#FFF1F2] border border-[#FFE4E6] text-xs">
              <span className="w-2 h-2 rounded-full bg-[#BE123C] animate-pulse" />
              <span className="font-bold text-[#881337]">Day {currentCycleDay}</span>
              <span className="text-gray-300">•</span>
              <span className="text-gray-600">{currentPhaseTitle}</span>
            </div>
          </div>

          {/* Navigation Links */}
          <nav className="hidden md:flex items-center space-x-1">
            {navLinks.map((tab) => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  id={`nav-link-${tab.id}`}
                  type="button"
                  onClick={() => onTabChange(tab.id)}
                  className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-semibold transition-all ${
                    isActive
                      ? "bg-[#FFF1F2] text-[#881337] shadow-xs"
                      : "text-gray-600 hover:text-gray-900 hover:bg-gray-50"
                  }`}
                >
                  <Icon className={`w-4 h-4 ${isActive ? "text-[#BE123C]" : "text-gray-400"}`} />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </nav>

          {/* Right Action Buttons */}
          <div className="flex items-center gap-3">
            <button
              type="button"
              id="header-log-symptoms-btn"
              onClick={() => openLogModal()}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold bg-[#BE123C] hover:bg-[#9F1239] text-white shadow-xs transition-all hover:shadow-md hover:scale-[1.02] active:scale-[0.98]"
            >
              <Plus className="w-4 h-4 stroke-[2.5]" />
              <span className="hidden sm:inline">Log Symptoms</span>
              <span className="sm:hidden">Log</span>
            </button>

            {/* Profile Avatar Clicker */}
            <button
              type="button"
              onClick={() => onTabChange("profile")}
              className="w-9 h-9 rounded-xl bg-gray-100 hover:bg-[#FFF1F2] text-gray-700 hover:text-[#BE123C] border border-gray-200 hover:border-rose-200 flex items-center justify-center font-bold text-xs transition-all"
              title="Profile & Settings"
            >
              {user?.displayName ? user.displayName.charAt(0).toUpperCase() : "A"}
            </button>
          </div>
        </div>
      </div>
    </header>
  );
};
