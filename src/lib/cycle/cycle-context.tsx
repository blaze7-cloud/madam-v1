import React, { createContext, useContext, useEffect, useState, useMemo } from "react";
import {
  doc,
  collection,
  onSnapshot,
  setDoc,
  deleteDoc,
} from "firebase/firestore";
import { getFirebaseDb } from "../firebase/client";
import { useAuth } from "../firebase/auth-context";
import type {
  UserProfile,
  CycleRecord,
  DailyLog,
  CyclePhase,
  DataSufficiencyIndicator,
  SufficiencyConfidence,
} from "../firebase/types";

interface CycleContextValue {
  profile: UserProfile;
  cycles: CycleRecord[];
  dailyLogs: Record<string, DailyLog>;
  isLoading: boolean;
  
  // Computed Cycle Metrics
  currentCycleDay: number;
  currentPhase: CyclePhase;
  currentPhaseTitle: string;
  currentPhaseDescription: string;
  daysUntilNextPeriod: number;
  nextPeriodDate: string;
  ovulationDate: string;
  fertileWindowStart: string;
  fertileWindowEnd: string;
  dataSufficiency: DataSufficiencyIndicator;
  isPeriodLate: boolean;
  daysLate: number;
  isPeriodActiveToday: boolean;
  dynamicAverageCycleLength: number;
  
  // Action Handlers
  saveDailyLog: (log: Omit<DailyLog, "id" | "userId" | "loggedAt"> & { id?: string }) => Promise<void>;
  deleteDailyLog: (date: string) => Promise<void>;
  startNewPeriod: (startDate: string, periodLength?: number) => Promise<void>;
  deleteCycle: (cycleId: string) => Promise<void>;
  updateProfile: (updates: Partial<UserProfile>) => Promise<void>;
  
  // Modal & Navigation States
  isLogModalOpen: boolean;
  selectedLogDate: string;
  openLogModal: (date?: string) => void;
  closeLogModal: () => void;
  exportDataAsJson: () => void;
}

const STORAGE_KEYS = {
  PROFILE: "madam_cycle_user_profile_v2",
  CYCLES: "madam_cycle_records_v2",
  LOGS: "madam_cycle_daily_logs_v2",
};

// Helper: Format Date to YYYY-MM-DD
export function formatDateKey(date: Date = new Date()): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

// Helper: Add days to date string
export function addDaysToDate(dateStr: string, days: number): string {
  const [y, m, d] = dateStr.split("-").map(Number);
  const date = new Date(y, m - 1, d);
  date.setDate(date.getDate() + days);
  return formatDateKey(date);
}

// Helper: Difference in days between two YYYY-MM-DD strings (d2 - d1)
export function daysBetween(dateStr1: string, dateStr2: string): number {
  const [y1, m1, d1] = dateStr1.split("-").map(Number);
  const [y2, m2, d2] = dateStr2.split("-").map(Number);
  const t1 = new Date(y1, m1 - 1, d1).getTime();
  const t2 = new Date(y2, m2 - 1, d2).getTime();
  return Math.round((t2 - t1) / (1000 * 60 * 60 * 24));
}

// Initial Default Seed Data
const getInitialStartDate = () => {
  const today = new Date();
  const start = new Date(today);
  start.setDate(today.getDate() - 13); // Day 14 today (Ovulation phase)
  return formatDateKey(start);
};

const DEFAULT_START_DATE = getInitialStartDate();

const DEFAULT_PROFILE: UserProfile = {
  uid: "local-primary-user",
  email: "",
  displayName: "Amara",
  goal: "understand_cycle",
  averageCycleLength: 28,
  averagePeriodLength: 5,
  lastPeriodStartDate: DEFAULT_START_DATE,
  notificationsEnabled: true,
  createdAt: new Date().toISOString(),
  updatedAt: new Date().toISOString(),
};

const DEFAULT_CYCLES: CycleRecord[] = [
  {
    id: "cycle-current",
    userId: "local-primary-user",
    startDate: DEFAULT_START_DATE,
    periodLength: 5,
    cycleLength: 28,
    isPredicted: false,
  },
  {
    id: "cycle-prev-1",
    userId: "local-primary-user",
    startDate: addDaysToDate(DEFAULT_START_DATE, -28),
    endDate: DEFAULT_START_DATE,
    periodLength: 5,
    cycleLength: 28,
    isPredicted: false,
  },
  {
    id: "cycle-prev-2",
    userId: "local-primary-user",
    startDate: addDaysToDate(DEFAULT_START_DATE, -57),
    endDate: addDaysToDate(DEFAULT_START_DATE, -28),
    periodLength: 4,
    cycleLength: 29,
    isPredicted: false,
  }
];

const DEFAULT_LOGS: Record<string, DailyLog> = {
  [DEFAULT_START_DATE]: {
    id: `log-${DEFAULT_START_DATE}`,
    userId: "local-primary-user",
    date: DEFAULT_START_DATE,
    flow: "heavy",
    symptoms: ["cramps", "fatigue"],
    moods: ["exhausted", "sensitive"],
    loggedAt: new Date().toISOString(),
  },
  [addDaysToDate(DEFAULT_START_DATE, 1)]: {
    id: `log-${addDaysToDate(DEFAULT_START_DATE, 1)}`,
    userId: "local-primary-user",
    date: addDaysToDate(DEFAULT_START_DATE, 1),
    flow: "medium",
    symptoms: ["cramps"],
    moods: ["calm"],
    loggedAt: new Date().toISOString(),
  },
  [addDaysToDate(DEFAULT_START_DATE, 7)]: {
    id: `log-${addDaysToDate(DEFAULT_START_DATE, 7)}`,
    userId: "local-primary-user",
    date: addDaysToDate(DEFAULT_START_DATE, 7),
    flow: "none",
    symptoms: [],
    moods: ["energetic", "happy"],
    cervicalMucus: "creamy",
    basalBodyTemp: 36.3,
    loggedAt: new Date().toISOString(),
  },
  [formatDateKey()]: {
    id: `log-${formatDateKey()}`,
    userId: "local-primary-user",
    date: formatDateKey(),
    flow: "none",
    symptoms: ["tender_breasts"],
    moods: ["happy", "energetic"],
    cervicalMucus: "egg_white",
    basalBodyTemp: 36.6,
    notes: "Feeling high energy and focused. Slight mild pelvic twinge.",
    loggedAt: new Date().toISOString(),
  }
};

const CycleContext = createContext<CycleContextValue | null>(null);

export const CycleProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user } = useAuth();
  const userId = user?.uid || "local-primary-user";

  // Local state with localStorage fallback
  const [profile, setProfile] = useState<UserProfile>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.PROFILE);
      return saved ? JSON.parse(saved) : DEFAULT_PROFILE;
    } catch {
      return DEFAULT_PROFILE;
    }
  });

  const [cycles, setCycles] = useState<CycleRecord[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.CYCLES);
      return saved ? JSON.parse(saved) : DEFAULT_CYCLES;
    } catch {
      return DEFAULT_CYCLES;
    }
  });

  const [dailyLogs, setDailyLogs] = useState<Record<string, DailyLog>>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.LOGS);
      return saved ? JSON.parse(saved) : DEFAULT_LOGS;
    } catch {
      return DEFAULT_LOGS;
    }
  });

  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [isLogModalOpen, setIsLogModalOpen] = useState<boolean>(false);
  const [selectedLogDate, setSelectedLogDate] = useState<string>(formatDateKey());

  // Auto-sync profile name and email when user account logs in or changes
  useEffect(() => {
    if (user) {
      setProfile((prev) => {
        const isDefaultOrPlaceholder =
          !prev.displayName ||
          prev.displayName === "Sarah" ||
          prev.displayName === "Amara" ||
          prev.email === "sarah.cycle@example.com" ||
          prev.email === "";

        const dynamicName =
          user.displayName ||
          (user.email ? user.email.split("@")[0] : prev.displayName || "Amara");

        if (isDefaultOrPlaceholder && (user.displayName || user.email)) {
          const updated = {
            ...prev,
            uid: user.uid,
            email: user.email || prev.email,
            displayName: dynamicName,
          };
          try {
            localStorage.setItem(STORAGE_KEYS.PROFILE, JSON.stringify(updated));
          } catch {}
          return updated;
        }

        return {
          ...prev,
          uid: user.uid,
          email: user.email || prev.email,
        };
      });
    }
  }, [user?.uid, user?.email, user?.displayName]);

  // Synchronize with Firestore if user is authenticated
  useEffect(() => {
    if (!userId || userId === "local-primary-user") {
      return;
    }

    try {
      const db = getFirebaseDb();
      setIsLoading(true);

      // Listen to user profile document
      const profileRef = doc(db, "users", userId);
      const unsubProfile = onSnapshot(profileRef, (snap) => {
        if (snap.exists()) {
          const data = snap.data() as UserProfile;
          setProfile(data);
          localStorage.setItem(STORAGE_KEYS.PROFILE, JSON.stringify(data));
        } else {
          // Initialize user profile in Firestore using active account details
          const fallbackName =
            user?.displayName ||
            (user?.email ? user.email.split("@")[0] : profile.displayName || "Amara");
          const initProfile: UserProfile = {
            ...profile,
            uid: userId,
            email: user?.email || profile.email || "",
            displayName:
              profile.displayName && profile.displayName !== "Sarah"
                ? profile.displayName
                : fallbackName,
          };
          setProfile(initProfile);
          setDoc(profileRef, initProfile, { merge: true }).catch(console.warn);
        }
      });

      // Listen to cycles subcollection
      const cyclesRef = collection(db, "users", userId, "cycles");
      const unsubCycles = onSnapshot(cyclesRef, (snap) => {
        if (!snap.empty) {
          const loadedCycles = snap.docs.map((d) => ({ id: d.id, ...d.data() } as CycleRecord));
          loadedCycles.sort((a, b) => new Date(b.startDate).getTime() - new Date(a.startDate).getTime());
          setCycles(loadedCycles);
          localStorage.setItem(STORAGE_KEYS.CYCLES, JSON.stringify(loadedCycles));
        }
      });

      // Listen to dailyLogs subcollection
      const logsRef = collection(db, "users", userId, "dailyLogs");
      const unsubLogs = onSnapshot(logsRef, (snap) => {
        if (!snap.empty) {
          const loadedLogs: Record<string, DailyLog> = {};
          snap.docs.forEach((d) => {
            const data = { id: d.id, ...d.data() } as DailyLog;
            loadedLogs[data.date] = data;
          });
          setDailyLogs(loadedLogs);
          localStorage.setItem(STORAGE_KEYS.LOGS, JSON.stringify(loadedLogs));
        }
        setIsLoading(false);
      });

      return () => {
        unsubProfile();
        unsubCycles();
        unsubLogs();
      };
    } catch (err) {
      console.warn("Firestore sync fallback to local cache:", err);
      setIsLoading(false);
    }
  }, [userId]);

  // Save to localStorage as backup
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.PROFILE, JSON.stringify(profile));
    } catch (e) {
      console.warn(e);
    }
  }, [profile]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.CYCLES, JSON.stringify(cycles));
    } catch (e) {
      console.warn(e);
    }
  }, [cycles]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.LOGS, JSON.stringify(dailyLogs));
    } catch (e) {
      console.warn(e);
    }
  }, [dailyLogs]);

  // Compute Cycle Calculations
  const computedMetrics = useMemo(() => {
    const todayStr = formatDateKey();

    // Dynamically calculate average cycle length from real completed cycles
    const completedCycles = cycles.filter(
      (c) => typeof c.cycleLength === "number" && c.cycleLength >= 18 && c.cycleLength <= 60 && !c.isPredicted
    );
    const dynamicAverageCycleLength =
      completedCycles.length >= 2
        ? Math.round(completedCycles.reduce((sum, c) => sum + (c.cycleLength || 28), 0) / completedCycles.length)
        : profile.averageCycleLength || 28;

    const cycleLength = dynamicAverageCycleLength;
    const periodLength = profile.averagePeriodLength || 5;

    // Get latest active cycle start date
    const latestCycle = cycles[0];
    const lastStartDate = latestCycle?.startDate || profile.lastPeriodStartDate || DEFAULT_START_DATE;

    const diffDays = daysBetween(lastStartDate, todayStr);

    // Check if period flow is explicitly logged today or falls within active period window
    const todayLog = dailyLogs[todayStr];
    const hasLoggedPeriodFlowToday = Boolean(
      todayLog?.flow && todayLog.flow !== "none"
    );
    const isWithinInitialPeriodWindow =
      diffDays >= 0 && diffDays < (latestCycle?.periodLength || periodLength);

    const isPeriodActiveToday = hasLoggedPeriodFlowToday || (isWithinInitialPeriodWindow && todayLog?.flow !== "none");

    // Overdue / Late Status:
    // If today is past the expected cycle length and no new period has been logged yet
    const isPeriodLate = diffDays >= cycleLength && !hasLoggedPeriodFlowToday;
    const daysLate = isPeriodLate ? diffDays - cycleLength + 1 : 0;

    // Real cycle day without modulo wrap-around
    const currentCycleDay = Math.max(1, diffDays + 1);

    const ovulationDay = Math.max(10, cycleLength - 14); // Standard luteal phase is ~14 days

    // Accurate Phase Determination
    let currentPhase: CyclePhase = "follicular";
    let currentPhaseTitle = "Follicular Phase";
    let currentPhaseDescription = "Estrogen is rising, boosting your physical energy and mental focus.";

    if (hasLoggedPeriodFlowToday || (currentCycleDay <= periodLength && todayLog?.flow !== "none")) {
      currentPhase = "menstrual";
      currentPhaseTitle = "Menstrual Phase";
      currentPhaseDescription = "Uterine lining is shedding. Rest, recharge, and prioritize warm nourishing foods.";
    } else if (isPeriodLate) {
      currentPhase = "luteal";
      currentPhaseTitle = `Late by ${daysLate} ${daysLate === 1 ? "day" : "days"}`;
      currentPhaseDescription = `Your period is currently ${daysLate} ${daysLate === 1 ? "day" : "days"} past the expected date based on your ${cycleLength}-day cycle baseline.`;
    } else if (currentCycleDay < ovulationDay - 2) {
      currentPhase = "follicular";
      currentPhaseTitle = "Follicular Phase";
      currentPhaseDescription = "Estrogen is steadily rising. Peak time for creative projects and endurance training.";
    } else if (currentCycleDay <= ovulationDay + 2) {
      currentPhase = "ovulatory";
      currentPhaseTitle = "Ovulatory Window";
      currentPhaseDescription = "Peak fertility window. High LH and estrogen levels support social energy and communication.";
    } else {
      currentPhase = "luteal";
      currentPhaseTitle = "Luteal Phase";
      currentPhaseDescription = "Progesterone is dominant. Wind down, focus on restorative movement, and hydrate.";
    }

    // Next period prediction date
    const nextPeriodDate = isPeriodLate
      ? todayStr
      : addDaysToDate(lastStartDate, cycleLength);
    const daysUntilNextPeriod = isPeriodLate ? 0 : Math.max(0, daysBetween(todayStr, nextPeriodDate));

    // Fertile window estimation (5 days prior to ovulation + ovulation day)
    const ovulationDate = addDaysToDate(lastStartDate, ovulationDay - 1);
    const fertileWindowStart = addDaysToDate(ovulationDate, -5);
    const fertileWindowEnd = addDaysToDate(ovulationDate, 1);

    // Data Sufficiency Assessment
    const loggedCount = cycles.filter((c) => !c.isPredicted).length;
    let confidence: SufficiencyConfidence = "insufficient_history";

    if (loggedCount >= 6) {
      confidence = "high_confidence";
    } else if (loggedCount >= 3) {
      confidence = "moderate_confidence";
    } else if (loggedCount >= 1) {
      confidence = "low_confidence";
    }

    const dataSufficiency: DataSufficiencyIndicator = {
      confidence,
      cycleCountLogged: loggedCount,
      requiredCyclesForPrecision: 3,
      disclaimer: "Cycle and fertile predictions are mathematical estimations based on your logged history and standard endocrinological averages.",
      isEstimateOnly: true,
    };

    return {
      currentCycleDay,
      currentPhase,
      currentPhaseTitle,
      currentPhaseDescription,
      daysUntilNextPeriod,
      nextPeriodDate,
      ovulationDate,
      fertileWindowStart,
      fertileWindowEnd,
      dataSufficiency,
      isPeriodLate,
      daysLate,
      isPeriodActiveToday,
      dynamicAverageCycleLength,
    };
  }, [profile, cycles, dailyLogs]);

  // Actions
  const saveDailyLog = async (logData: Omit<DailyLog, "id" | "userId" | "loggedAt"> & { id?: string }) => {
    const id = logData.id || `log-${logData.date}`;
    const newLog: DailyLog = {
      ...logData,
      id,
      userId,
      loggedAt: new Date().toISOString(),
    };

    setDailyLogs((prev) => ({
      ...prev,
      [newLog.date]: newLog,
    }));

    let newCycleToPersist: CycleRecord | null = null;
    let prevCycleToUpdate: CycleRecord | null = null;
    let profileUpdate: Partial<UserProfile> | null = null;

    // If marked as period flow and not currently tracked, auto-record new cycle
    if (newLog.flow && newLog.flow !== "none" && newLog.flow !== "spotting") {
      const latestCycle = cycles[0];
      const daysSinceStart = latestCycle ? daysBetween(latestCycle.startDate, newLog.date) : 999;
      // If it's more than 20 days since last cycle start, record new cycle
      if (daysSinceStart >= 21) {
        newCycleToPersist = {
          id: `cycle-${newLog.date}`,
          userId,
          startDate: newLog.date,
          periodLength: profile.averagePeriodLength || 5,
          cycleLength: profile.averageCycleLength || 28,
          isPredicted: false,
        };

        if (latestCycle) {
          prevCycleToUpdate = {
            ...latestCycle,
            endDate: newLog.date,
            cycleLength: daysSinceStart,
          };
        }

        setCycles((prev) => {
          const others = prev.filter((c) => c.startDate !== newLog.date && c.id !== latestCycle?.id);
          const list = [newCycleToPersist!, ...(prevCycleToUpdate ? [prevCycleToUpdate] : []), ...others];
          return list.sort((a, b) => new Date(b.startDate).getTime() - new Date(a.startDate).getTime());
        });

        profileUpdate = {
          lastPeriodStartDate: newLog.date,
          updatedAt: new Date().toISOString(),
        };
        setProfile((prev) => ({ ...prev, ...profileUpdate }));
      }
    }

    if (userId && userId !== "local-primary-user") {
      try {
        const db = getFirebaseDb();
        await setDoc(doc(db, "users", userId, "dailyLogs", newLog.date), newLog, { merge: true });
        if (newCycleToPersist) {
          await setDoc(doc(db, "users", userId, "cycles", newCycleToPersist.id), newCycleToPersist);
        }
        if (prevCycleToUpdate) {
          await setDoc(doc(db, "users", userId, "cycles", prevCycleToUpdate.id), prevCycleToUpdate, { merge: true });
        }
        if (profileUpdate) {
          await setDoc(doc(db, "users", userId), profileUpdate, { merge: true });
        }
      } catch (err) {
        console.warn("Error saving daily log to Firestore:", err);
      }
    }
  };

  const deleteDailyLog = async (date: string) => {
    setDailyLogs((prev) => {
      const next = { ...prev };
      delete next[date];
      return next;
    });

    if (userId && userId !== "local-primary-user") {
      try {
        const db = getFirebaseDb();
        await deleteDoc(doc(db, "users", userId, "dailyLogs", date));
      } catch (err) {
        console.warn("Error deleting log:", err);
      }
    }
  };

  const startNewPeriod = async (startDate: string, periodLength = profile.averagePeriodLength || 5) => {
    const newCycle: CycleRecord = {
      id: `cycle-${startDate}`,
      userId,
      startDate,
      periodLength,
      cycleLength: profile.averageCycleLength || 28,
      isPredicted: false,
    };

    // Calculate length of previous cycle if applicable
    const existingOtherCycles = cycles.filter((c) => c.startDate !== startDate);
    const earlierCycles = existingOtherCycles
      .filter((c) => c.startDate < startDate)
      .sort((a, b) => new Date(b.startDate).getTime() - new Date(a.startDate).getTime());

    let previousCycleUpdated: CycleRecord | null = null;
    if (earlierCycles.length > 0) {
      const prev = earlierCycles[0];
      const lengthInDays = daysBetween(prev.startDate, startDate);
      if (lengthInDays > 0) {
        previousCycleUpdated = {
          ...prev,
          endDate: startDate,
          cycleLength: lengthInDays,
        };
      }
    }

    const updatedCycles = [
      newCycle,
      ...existingOtherCycles.map((c) =>
        previousCycleUpdated && c.id === previousCycleUpdated.id ? previousCycleUpdated : c
      ),
    ].sort((a, b) => new Date(b.startDate).getTime() - new Date(a.startDate).getTime());

    setCycles(updatedCycles);

    // Update profile if this is the newest cycle
    const isNewest = !cycles.some((c) => c.startDate > startDate);
    let updatedProfile = profile;
    if (isNewest) {
      updatedProfile = {
        ...profile,
        lastPeriodStartDate: startDate,
        updatedAt: new Date().toISOString(),
      };
      setProfile(updatedProfile);
    }

    // Also auto-create/update daily log for this period start
    const existingLog = dailyLogs[startDate];
    const todayLog: DailyLog = {
      id: `log-${startDate}`,
      userId,
      date: startDate,
      flow: existingLog?.flow && existingLog.flow !== "none" ? existingLog.flow : "medium",
      symptoms: existingLog?.symptoms || ["cramps"],
      moods: existingLog?.moods || ["calm"],
      loggedAt: new Date().toISOString(),
    };
    setDailyLogs((prev) => ({ ...prev, [startDate]: todayLog }));

    if (userId && userId !== "local-primary-user") {
      try {
        const db = getFirebaseDb();
        await setDoc(doc(db, "users", userId, "cycles", newCycle.id), newCycle);
        if (previousCycleUpdated) {
          await setDoc(doc(db, "users", userId, "cycles", previousCycleUpdated.id), previousCycleUpdated, { merge: true });
        }
        if (isNewest) {
          await setDoc(doc(db, "users", userId), updatedProfile, { merge: true });
        }
        await setDoc(doc(db, "users", userId, "dailyLogs", startDate), todayLog, { merge: true });
      } catch (err) {
        console.warn("Error recording new period in Firestore:", err);
      }
    }
  };

  const deleteCycle = async (cycleId: string) => {
    const remaining = cycles.filter((c) => c.id !== cycleId);
    setCycles(remaining);

    if (remaining.length > 0) {
      const newest = remaining[0];
      const updatedProfile = {
        ...profile,
        lastPeriodStartDate: newest.startDate,
        updatedAt: new Date().toISOString(),
      };
      setProfile(updatedProfile);

      if (userId && userId !== "local-primary-user") {
        try {
          const db = getFirebaseDb();
          await setDoc(doc(db, "users", userId), updatedProfile, { merge: true });
        } catch (e) {
          console.warn(e);
        }
      }
    }

    if (userId && userId !== "local-primary-user") {
      try {
        const db = getFirebaseDb();
        await deleteDoc(doc(db, "users", userId, "cycles", cycleId));
      } catch (err) {
        console.warn("Error deleting cycle:", err);
      }
    }
  };

  const updateProfile = async (updates: Partial<UserProfile>) => {
    const updated = {
      ...profile,
      ...updates,
      updatedAt: new Date().toISOString(),
    };
    setProfile(updated);

    if (userId && userId !== "local-primary-user") {
      try {
        const db = getFirebaseDb();
        await setDoc(doc(db, "users", userId), updated, { merge: true });
      } catch (err) {
        console.warn("Error updating profile in Firestore:", err);
      }
    }
  };

  const openLogModal = (date?: string) => {
    setSelectedLogDate(date || formatDateKey());
    setIsLogModalOpen(true);
  };

  const closeLogModal = () => {
    setIsLogModalOpen(false);
  };

  const exportDataAsJson = () => {
    const exportPayload = {
      exportedAt: new Date().toISOString(),
      user: {
        displayName: profile.displayName,
        averageCycleLength: profile.averageCycleLength,
        averagePeriodLength: profile.averagePeriodLength,
        goal: profile.goal,
      },
      cycles,
      dailyLogs: Object.values(dailyLogs),
    };

    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(exportPayload, null, 2));
    const downloadAnchor = document.createElement("a");
    downloadAnchor.setAttribute("href", dataStr);
    downloadAnchor.setAttribute("download", `madam_cycle_export_${formatDateKey()}.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
  };

  return (
    <CycleContext.Provider
      value={{
        profile,
        cycles,
        dailyLogs,
        isLoading,
        ...computedMetrics,
        saveDailyLog,
        deleteDailyLog,
        startNewPeriod,
        deleteCycle,
        updateProfile,
        isLogModalOpen,
        selectedLogDate,
        openLogModal,
        closeLogModal,
        exportDataAsJson,
      }}
    >
      {children}
    </CycleContext.Provider>
  );
};

export function useCycle() {
  const context = useContext(CycleContext);
  if (!context) {
    throw new Error("useCycle must be used within a CycleProvider");
  }
  return context;
}
