import React, { useEffect } from "react";
import { motion } from "motion/react";

interface SplashScreenProps {
  onComplete: () => void;
  duration?: number;
}

export const SplashScreen: React.FC<SplashScreenProps> = ({
  onComplete,
  duration = 2400,
}) => {
  useEffect(() => {
    const timer = setTimeout(() => {
      onComplete();
    }, duration);
    return () => clearTimeout(timer);
  }, [onComplete, duration]);

  return (
    <motion.div
      id="madam-cycle-splash-screen"
      initial={{ opacity: 1 }}
      exit={{ opacity: 0, transition: { duration: 0.6, ease: "easeInOut" } }}
      className="fixed inset-0 z-[100] flex items-center justify-center bg-[#3D0A1C] select-none overflow-hidden touch-none"
      style={{
        background: "radial-gradient(circle at 50% 45%, #52132A 0%, #3D0A1C 65%, #240410 100%)",
      }}
    >
      {/* Subtle Ambient Radial Glow Orbs */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-80 sm:w-96 h-80 sm:h-96 bg-[#BE123C]/20 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-64 h-64 bg-[#DE9B35]/15 rounded-full blur-2xl pointer-events-none" />

      {/* Main Centered Brand Layout - Matching Screenshot Exactly */}
      <div className="relative flex flex-col items-center justify-center text-center px-6 z-10">
        
        {/* Madam Cycle Segmented Ring Emblem */}
        <motion.div
          initial={{ scale: 0.85, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
          className="relative mb-8 group"
        >
          {/* Subtle breathing glow */}
          <motion.div
            animate={{ scale: [1, 1.08, 1], opacity: [0.35, 0.65, 0.35] }}
            transition={{ duration: 2.2, repeat: Infinity, ease: "easeInOut" }}
            className="absolute -inset-3 rounded-full bg-gradient-to-tr from-[#DE9B35]/30 via-[#C65A7F]/20 to-transparent blur-md"
          />

          <svg
            id="splash-cycle-ring-svg"
            className="w-36 h-36 sm:w-44 sm:h-44 drop-shadow-[0_12px_28px_rgba(0,0,0,0.55)]"
            viewBox="0 0 160 160"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
          >
            <defs>
              {/* Segment Gradients matching user screenshot */}
              <linearGradient id="goldSegment" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#ECC366" />
                <stop offset="60%" stopColor="#DE9B35" />
                <stop offset="100%" stopColor="#C48024" />
              </linearGradient>

              <linearGradient id="roseMauveSegment" x1="0%" y1="100%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#A84365" />
                <stop offset="50%" stopColor="#C65A7F" />
                <stop offset="100%" stopColor="#E27B9D" />
              </linearGradient>

              <linearGradient id="deepBerrySegment" x1="100%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" stopColor="#DE9B35" />
                <stop offset="40%" stopColor="#C24F75" />
                <stop offset="100%" stopColor="#7E2442" />
              </linearGradient>
            </defs>

            {/* Inner background track */}
            <circle
              cx="80"
              cy="80"
              r="56"
              stroke="#240410"
              strokeWidth="15"
              opacity="0.6"
            />

            {/* Left Dusty Rose Arc */}
            <path
              d="M 80 24 A 56 56 0 0 0 35 115"
              stroke="url(#roseMauveSegment)"
              strokeWidth="14"
              strokeLinecap="round"
            />

            {/* Bottom Deep Berry Arc */}
            <path
              d="M 35 115 A 56 56 0 0 0 80 136"
              stroke="url(#deepBerrySegment)"
              strokeWidth="14"
              strokeLinecap="round"
            />

            {/* Right Warm Golden Arc */}
            <path
              d="M 80 136 A 56 56 0 0 0 80 24"
              stroke="url(#goldSegment)"
              strokeWidth="14"
              strokeLinecap="round"
            />
          </svg>
        </motion.div>

        {/* Brand Name with Serif Typography */}
        <motion.h1
          id="splash-brand-title"
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.2, ease: "easeOut" }}
          className="text-4xl sm:text-5xl font-semibold tracking-tight text-white mb-2.5 drop-shadow-md"
          style={{ fontFamily: "'Fraunces', 'Playfair Display', Georgia, serif" }}
        >
          Madam Cycle
        </motion.h1>

        {/* Golden Tagline */}
        <motion.p
          id="splash-brand-tagline"
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.35, ease: "easeOut" }}
          className="text-xs sm:text-sm font-bold tracking-[0.32em] uppercase text-[#DE9B35] drop-shadow-sm"
        >
          BEYOND THE PERIOD
        </motion.p>

        {/* Three Dots Brand Marker at bottom (Visual brand accent from image) */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.8, delay: 0.5 }}
          className="mt-20 flex items-center justify-center gap-2"
        >
          <span className="w-6 h-1.5 rounded-full bg-[#DE9B35]/90" />
          <span className="w-1.5 h-1.5 rounded-full bg-[#DE9B35]/40" />
          <span className="w-1.5 h-1.5 rounded-full bg-[#DE9B35]/40" />
        </motion.div>

      </div>
    </motion.div>
  );
};
