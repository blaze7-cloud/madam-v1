import React from "react";
import { ShieldCheck, Heart, Sparkles, BookOpen, AlertCircle } from "lucide-react";
import type { NavTab } from "./Navbar";

interface FooterProps {
  onTabChange: (tab: NavTab) => void;
}

export const Footer: React.FC<FooterProps> = ({ onTabChange }) => {
  return (
    <footer className="mt-16 bg-white border-t border-gray-100 py-10 text-xs text-gray-500">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 pb-8 border-b border-gray-100">
          {/* Brand & Purpose */}
          <div className="md:col-span-2 space-y-3">
            <div className="flex items-center gap-2">
              <div className="w-6 h-6 rounded-lg bg-[#BE123C] text-white flex items-center justify-center">
                <Heart className="w-3.5 h-3.5 fill-white/20" />
              </div>
              <span className="font-bold text-gray-900 text-sm">
                Madam<span className="text-[#BE123C]">Cycle</span>
              </span>
            </div>
            <p className="text-xs text-gray-500 leading-relaxed max-w-md">
              A comprehensive reproductive health and menstrual cycle platform designed for bodily autonomy, cycle synchronization, and physiological empowerment.
            </p>
            <div className="flex items-center gap-2 text-[11px] text-emerald-700 bg-emerald-50 border border-emerald-100 px-2.5 py-1 rounded-lg w-fit">
              <ShieldCheck className="w-3.5 h-3.5" />
              <span>Private & Client-Encrypted Health Data</span>
            </div>
          </div>

          {/* Navigation */}
          <div>
            <h4 className="font-bold text-gray-900 mb-2 uppercase tracking-wider text-[11px]">
              Features
            </h4>
            <ul className="space-y-1.5">
              <li>
                <button
                  type="button"
                  onClick={() => onTabChange("dashboard")}
                  className="hover:text-[#BE123C] transition-colors"
                >
                  Daily Dashboard
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onTabChange("calendar")}
                  className="hover:text-[#BE123C] transition-colors"
                >
                  Cycle Calendar & Flow
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onTabChange("fertility")}
                  className="hover:text-[#BE123C] transition-colors"
                >
                  Fertility & Ovulation Insights
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onTabChange("learn")}
                  className="hover:text-[#BE123C] transition-colors"
                >
                  Hormone & Cycle Library
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onTabChange("profile")}
                  className="hover:text-[#BE123C] transition-colors"
                >
                  Settings & Data Export
                </button>
              </li>
            </ul>
          </div>

          {/* Medical Disclaimer */}
          <div>
            <h4 className="font-bold text-gray-900 mb-2 uppercase tracking-wider text-[11px] flex items-center gap-1">
              <AlertCircle className="w-3.5 h-3.5 text-amber-500" />
              Medical Disclaimer
            </h4>
            <p className="text-[11px] text-gray-500 leading-relaxed">
              Madam Cycle provides mathematical predictions and evidence-based educational insights. It is not intended as a substitute for professional medical advice, clinical diagnosis, or certified contraception.
            </p>
          </div>
        </div>

        <div className="pt-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-[11px] text-gray-400">
          <p>© {new Date().getFullYear()} Madam Cycle. All rights reserved.</p>
          <div className="flex items-center gap-4">
            <button
              type="button"
              onClick={() => onTabChange("learn")}
              className="hover:text-gray-600 transition-colors"
            >
              Evidence-based guides
            </button>
            <span>•</span>
            <button
              type="button"
              onClick={() => onTabChange("profile")}
              className="hover:text-gray-600 transition-colors"
            >
              Export JSON Data
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
};
