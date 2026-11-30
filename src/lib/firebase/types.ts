/**
 * Madam Cycle — Domain Models & Type Definitions
 * Designed for Firestore schemas, Cloud Functions payloads, and client states.
 */

export type UserGoal =
  | "understand_cycle"
  | "avoid_pregnancy"
  | "plan_pregnancy"
  | "monitor_health";

export type CyclePhase =
  | "menstrual"
  | "follicular"
  | "ovulatory"
  | "luteal";

export type FlowIntensity =
  | "none"
  | "spotting"
  | "light"
  | "medium"
  | "heavy";

export type SymptomType =
  | "cramps"
  | "headache"
  | "bloating"
  | "tender_breasts"
  | "fatigue"
  | "acne"
  | "backache"
  | "nausea"
  | "mood_swings"
  | "cravings";

export type MoodType =
  | "calm"
  | "happy"
  | "energetic"
  | "sensitive"
  | "anxious"
  | "irritated"
  | "sad"
  | "exhausted";

export interface UserProfile {
  uid: string;
  email: string | null;
  displayName: string | null;
  goal: UserGoal;
  averageCycleLength: number; // default 28
  averagePeriodLength: number; // default 5
  lastPeriodStartDate: string | null; // ISO YYYY-MM-DD
  birthYear?: number;
  age?: number;
  onboardingCompleted?: boolean;
  notificationsEnabled: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface CycleRecord {
  id: string;
  userId: string;
  startDate: string; // ISO date string YYYY-MM-DD
  endDate?: string;
  cycleLength?: number;
  periodLength?: number;
  isPredicted?: boolean;
}

export interface DailyLog {
  id: string;
  userId: string;
  date: string; // ISO YYYY-MM-DD
  flow?: FlowIntensity;
  symptoms: SymptomType[];
  moods: MoodType[];
  cervicalMucus?: "dry" | "sticky" | "creamy" | "egg_white" | "watery";
  basalBodyTemp?: number; // in Celsius or Fahrenheit
  sexualActivity?: {
    hadSex: boolean;
    protected: boolean;
  };
  notes?: string;
  loggedAt: string;
}

/**
 * Domain Guardrail Requirement:
 * Fertility/ovulation predictions must include a data-sufficiency indicator
 * to downgrade confidence language when history is limited.
 */
export type SufficiencyConfidence =
  | "insufficient_history"
  | "low_confidence"
  | "moderate_confidence"
  | "high_confidence";

export interface DataSufficiencyIndicator {
  confidence: SufficiencyConfidence;
  cycleCountLogged: number;
  requiredCyclesForPrecision: number;
  disclaimer: string;
  isEstimateOnly: true;
}

export interface FertilityEstimate {
  userId: string;
  cycleStartDate: string;
  estimatedOvulationDate: string;
  fertileWindowStart: string;
  fertileWindowEnd: string;
  nextPeriodStartDate: string;
  sufficiency: DataSufficiencyIndicator;
  calculatedAt: string;
}

export interface EducationArticle {
  id: string;
  title: string;
  subtitle: string;
  category: "cycle_basics" | "fertility" | "hormones" | "wellness" | "contraception";
  readTimeMinutes: number;
  summary: string;
  contentMarkdown: string;
  featured?: boolean;
}

export interface AuthUserState {
  user: {
    uid: string;
    email: string | null;
    displayName: string | null;
  } | null;
  loading: boolean;
  isAuthenticated: boolean;
  isStub: boolean;
}
