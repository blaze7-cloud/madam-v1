import React from "react";
import { Plus } from "lucide-react";
import type { NavTab } from "./Navbar";
import { useCycle } from "@/src/lib/cycle/cycle-context";

interface BottomNavProps {
  activeTab: NavTab;
  onTabChange: (tab: NavTab) => void;
}

export const BottomNav: React.FC<BottomNavProps> = ({ activeTab, onTabChange }) => {
  const { openLogModal } = useCycle();

  return (
    <nav
      id="madam-cycle-bottom-dock"
      aria-label="Bottom Navigation"
      className="fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-lg border-t border-rose-100/70 shadow-[0_-4px_20px_rgba(0,0,0,0.04)]"
    >
      <div className="max-w-md mx-auto px-6 h-18 sm:h-20 flex items-center justify-between relative">
        {/* Left Item 1: Home */}
        <button
          type="button"
          id="bottom-nav-home"
          onClick={() => onTabChange("dashboard")}
          className={`flex-1 py-2 text-center text-sm font-semibold transition-colors ${
            activeTab === "dashboard"
              ? "text-[#7E1B38] font-bold"
              : "text-gray-400 hover:text-gray-600"
          }`}
        >
          <span>Home</span>
        </button>

        {/* Left Item 2: Calendar */}
        <button
          type="button"
          id="bottom-nav-calendar"
          onClick={() => onTabChange("calendar")}
          className={`flex-1 py-2 text-center text-sm font-semibold transition-colors ${
            activeTab === "calendar"
              ? "text-[#7E1B38] font-bold"
              : "text-gray-400 hover:text-gray-600"
          }`}
        >
          <span>Calendar</span>
        </button>

        {/* Center Elevated Quick Log '+' Button */}
        <div className="relative -top-5 flex flex-col items-center px-3">
          <button
            type="button"
            id="bottom-nav-quick-log"
            onClick={() => openLogModal()}
            aria-label="Quick Log Today"
            className="w-14 h-14 rounded-full bg-gradient-to-br from-[#A8385A] via-[#881337] to-[#67132C] text-white flex items-center justify-center shadow-lg shadow-rose-950/30 ring-4 ring-[#FAF7F6] hover:scale-105 active:scale-95 transition-transform cursor-pointer"
          >
            <Plus className="w-7 h-7 stroke-[2.5]" />
          </button>
        </div>

        {/* Right Item 1: Learn */}
        <button
          type="button"
          id="bottom-nav-learn"
          onClick={() => onTabChange("learn")}
          className={`flex-1 py-2 text-center text-sm font-semibold transition-colors ${
            activeTab === "learn"
              ? "text-[#7E1B38] font-bold"
              : "text-gray-400 hover:text-gray-600"
          }`}
        >
          <span>Learn</span>
        </button>

        {/* Right Item 2: Profile */}
        <button
          type="button"
          id="bottom-nav-profile"
          onClick={() => onTabChange("profile")}
          className={`flex-1 py-2 text-center text-sm font-semibold transition-colors ${
            activeTab === "profile"
              ? "text-[#7E1B38] font-bold"
              : "text-gray-400 hover:text-gray-600"
          }`}
        >
          <span>Profile</span>
        </button>
      </div>
    </nav>
  );
};
