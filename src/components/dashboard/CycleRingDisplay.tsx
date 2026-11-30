import React from "react";
import { motion } from "motion/react";
import { useCycle } from "@/src/lib/cycle/cycle-context";

interface CycleRingDisplayProps {
  currentDay: number;
  totalDays: number;
  phaseTitle: string;
  isFertile?: boolean;
}

export const CycleRingDisplay: React.FC<CycleRingDisplayProps> = ({
  currentDay = 14,
  totalDays = 28,
  phaseTitle = "OVULATION",
  isFertile = true,
}) => {
  const { currentPhase, daysUntilNextPeriod, isPeriodLate, daysLate } = useCycle();

  // SVG Geometry calculations
  const size = 280;
  const center = size / 2; // 140
  const radius = 105;
  const strokeWidth = 24;
  const circumference = 2 * Math.PI * radius; // ~659.73

  // Active segment proportion (e.g. Period/Active Phase in top-right or current day fraction)
  const periodDaysRatio = Math.min(0.3, 5 / totalDays);
  const periodStrokeLength = circumference * periodDaysRatio;

  // Day indicator angle (0 deg = 12 o'clock / top, rotates clockwise)
  const clampedDay = Math.min(totalDays, currentDay);
  const dayFraction = Math.max(1, clampedDay) / totalDays;
  const angleInDegrees = dayFraction * 360 - 90; // -90 offset so 0 is at top
  const angleInRadians = (angleInDegrees * Math.PI) / 180;

  // Coordinates for the gold indicator tab along the ring's center path
  const indicatorX = center + radius * Math.cos(angleInRadians);
  const indicatorY = center + radius * Math.sin(angleInRadians);

  // Dynamic phase headline text matching the design reference
  const getPhaseHeadline = () => {
    if (isPeriodLate) {
      return (
        <span>
          Your period is <strong className="text-[#BE123C] font-bold">{daysLate} {daysLate === 1 ? "day" : "days"} late</strong>
        </span>
      );
    }
    switch (currentPhase) {
      case "ovulatory":
        return (
          <span>
            Your <strong className="text-[#7E1B38] font-bold">fertile window</strong> is open
          </span>
        );
      case "menstrual":
        return (
          <span>
            Your <strong className="text-[#7E1B38] font-bold">period flow</strong> is active
          </span>
        );
      case "follicular":
        return (
          <span>
            Your <strong className="text-[#7E1B38] font-bold">energy & estrogen</strong> are rising
          </span>
        );
      case "luteal":
        return (
          <span>
            Your <strong className="text-[#7E1B38] font-bold">luteal phase</strong> is underway
          </span>
        );
      default:
        return (
          <span>
            Your <strong className="text-[#7E1B38] font-bold">fertile window</strong> is open
          </span>
        );
    }
  };

  return (
    <div className="flex flex-col items-center justify-center my-2 select-none">
      {/* SVG Ring */}
      <div className="relative w-[280px] h-[280px] sm:w-[310px] sm:h-[310px] flex items-center justify-center">
        <svg
          viewBox={`0 0 ${size} ${size}`}
          className="w-full h-full transform -rotate-90"
        >
          <defs>
            {/* Soft pink blush background track */}
            <linearGradient id="ringBgGradient" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#F9D6DE" />
              <stop offset="100%" stopColor="#F4CBD4" />
            </linearGradient>

            {/* Deep burgundy/wine segment gradient */}
            <linearGradient id="wineSegmentGradient" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#962243" />
              <stop offset="60%" stopColor="#7E1B38" />
              <stop offset="100%" stopColor="#67132C" />
            </linearGradient>

            {/* Warm gold indicator gradient */}
            <linearGradient id="goldIndicatorGradient" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#E5AC44" />
              <stop offset="100%" stopColor="#C88526" />
            </linearGradient>
          </defs>

          {/* 1. Base Ring (Soft Pink Blush) */}
          <circle
            cx={center}
            cy={center}
            r={radius}
            fill="none"
            stroke="url(#ringBgGradient)"
            strokeWidth={strokeWidth}
            strokeLinecap="round"
          />

          {/* 2. Deep Wine Segment (Menstrual / Active Arc in Top-Right as shown in design) */}
          <circle
            cx={center}
            cy={center}
            r={radius}
            fill="none"
            stroke="url(#wineSegmentGradient)"
            strokeWidth={strokeWidth}
            strokeDasharray={`${periodStrokeLength} ${circumference}`}
            strokeDashoffset={0}
            strokeLinecap="round"
          />
        </svg>

        {/* 3. Golden Indicator Marker Tab (with inner white dot) matching screenshot */}
        <div
          className="absolute pointer-events-none transition-all duration-700 ease-out"
          style={{
            left: `${(indicatorX / size) * 100}%`,
            top: `${(indicatorY / size) * 100}%`,
            transform: `translate(-50%, -50%) rotate(${angleInDegrees + 90}deg)`,
          }}
        >
          <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-[#DE9B35] to-[#B8751E] p-1 flex items-center justify-center shadow-md shadow-[#DE9B35]/30 ring-2 ring-white">
            <div className="w-3.5 h-3.5 rounded-full bg-white shadow-xs" />
          </div>
        </div>

        {/* Center Typography & Numbers */}
        <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
          <div className="flex items-baseline justify-center">
            <span
              className="text-5xl sm:text-6xl font-bold text-[#2E0513] font-serif-brand tracking-tight"
              style={{ fontFamily: "'Fraunces', 'Playfair Display', Georgia, serif" }}
            >
              {currentDay}
            </span>
            <span
              className="text-2xl sm:text-3xl font-normal text-[#6D4954] font-serif-brand ml-1"
              style={{ fontFamily: "'Fraunces', 'Playfair Display', Georgia, serif" }}
            >
              / {totalDays}
            </span>
          </div>

          <span className="text-xs sm:text-sm font-bold tracking-[0.25em] text-[#A8385A] uppercase mt-1">
            {phaseTitle || "OVULATION"}
          </span>
        </div>
      </div>

      {/* Subtext headline below the ring */}
      <p className="text-base sm:text-lg text-[#2E0513] font-medium text-center mt-3 tracking-normal">
        {getPhaseHeadline()}
      </p>
    </div>
  );
};
