"use client";

/**
 * Global learner HUD state (XP, hearts, streak, gems) and persisted UI preferences.
 * Using React Context avoids Redux/Zustand boilerplate for a single global learner store.
 */

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  useSyncExternalStore,
  type ReactNode,
} from "react";
import { api } from "@/lib/api";
import type { CourseSummary, UserPreferences, UserProfile } from "@/types";

const PREFS_STORAGE_KEY = "duo_clone_preferences_v1";
const PREFS_EVENT = "duo-preferences-change";

const DEFAULT_PREFERENCES: UserPreferences = {
  darkMode: false,
  soundEffects: true,
  animations: true,
  motivationalMessages: true,
  listeningExercises: true,
  statusEmoji: "🦉",
};

let cachedRawPrefs: string | null = null;
let cachedParsedPrefs: UserPreferences = DEFAULT_PREFERENCES;

function readPreferencesSnapshot(): UserPreferences {
  if (typeof window === "undefined") return DEFAULT_PREFERENCES;
  try {
    const raw = window.localStorage.getItem(PREFS_STORAGE_KEY);
    if (raw === cachedRawPrefs) return cachedParsedPrefs;
    cachedRawPrefs = raw;
    cachedParsedPrefs = raw
      ? { ...DEFAULT_PREFERENCES, ...(JSON.parse(raw) as Partial<UserPreferences>) }
      : DEFAULT_PREFERENCES;
    return cachedParsedPrefs;
  } catch {
    return DEFAULT_PREFERENCES;
  }
}

function getServerPreferencesSnapshot(): UserPreferences {
  return DEFAULT_PREFERENCES;
}

function subscribeToPreferences(onStoreChange: () => void): () => void {
  if (typeof window === "undefined") return () => {};
  const handler = () => onStoreChange();
  window.addEventListener("storage", handler);
  window.addEventListener(PREFS_EVENT, handler);
  return () => {
    window.removeEventListener("storage", handler);
    window.removeEventListener(PREFS_EVENT, handler);
  };
}

interface UserContextValue {
  user: UserProfile | null;
  activeCourse: CourseSummary | null;
  loading: boolean;
  error: string | null;
  heartCountdown: number | null;
  preferences: UserPreferences;
  refreshUser: () => Promise<UserProfile | null>;
  setUser: (profile: UserProfile) => void;
  updatePreferences: (patch: Partial<UserPreferences>) => void;
}

const UserContext = createContext<UserContextValue | null>(null);

export function UserProvider({ children }: { children: ReactNode }) {
  const [user, setUserState] = useState<UserProfile | null>(null);
  const [courses, setCourses] = useState<CourseSummary[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [heartCountdown, setHeartCountdown] = useState<number | null>(null);

  // Sync localStorage via useSyncExternalStore so SSR and initial hydration stay consistent.
  const preferences = useSyncExternalStore(
    subscribeToPreferences,
    readPreferencesSnapshot,
    getServerPreferencesSnapshot,
  );

  const setUser = useCallback((profile: UserProfile) => {
    setUserState(profile);
    setHeartCountdown(profile.next_heart_in_seconds);
    setError(null);
  }, []);

  const refreshUser = useCallback(async (): Promise<UserProfile | null> => {
    try {
      const profile = await api.getProfile();
      setUser(profile);
      return profile;
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "Could not connect to learning server.";
      setError(message);
      return null;
    } finally {
      setLoading(false);
    }
  }, [setUser]);

  useEffect(() => {
    let active = true;
    api
      .getProfile()
      .then((profile) => {
        if (active) setUser(profile);
      })
      .catch((err) => {
        if (active) {
          setError(
            err instanceof Error ? err.message : "Could not connect to learning server.",
          );
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [setUser]);

  useEffect(() => {
    let active = true;
    api
      .getPath()
      .then((path) => {
        if (active) setCourses(path.available_courses);
      })
      .catch(() => undefined);
    return () => {
      active = false;
    };
  }, [user?.active_course_id]);

  const activeCourse =
    courses.find((c) => c.id === user?.active_course_id) ??
    courses.find((c) => c.is_active) ??
    null;

  useEffect(() => {
    document.documentElement.classList.toggle("dark", preferences.darkMode);
    document.documentElement.dataset.theme = preferences.darkMode ? "dark" : "light";
    document.documentElement.dataset.animations = String(preferences.animations);
  }, [preferences.darkMode, preferences.animations]);

  useEffect(() => {
    const langLabel = activeCourse?.title ?? "French";
    document.title = `Duolingo - Learn ${langLabel} with lessons that work`;
  }, [activeCourse?.title]);

  const updatePreferences = useCallback((patch: Partial<UserPreferences>) => {
    const next = { ...readPreferencesSnapshot(), ...patch };
    try {
      window.localStorage.setItem(PREFS_STORAGE_KEY, JSON.stringify(next));
      window.dispatchEvent(new Event(PREFS_EVENT));
    } catch {
      // Ignore storage quota errors cleanly.
    }
  }, []);

  // Tick down next-heart countdown locally and re-fetch once it hits 0 to claim regeneration.
  const hasHeartTimer = heartCountdown !== null;
  useEffect(() => {
    if (!hasHeartTimer) return;

    const timer = window.setInterval(() => {
      setHeartCountdown((prev) => {
        if (prev === null) return null;
        if (prev <= 1) {
          void refreshUser();
          return null;
        }
        return prev - 1;
      });
    }, 1000);

    return () => window.clearInterval(timer);
  }, [hasHeartTimer, refreshUser]);

  return (
    <UserContext.Provider
      value={{
        user,
        activeCourse,
        loading,
        error,
        heartCountdown,
        preferences,
        refreshUser,
        setUser,
        updatePreferences,
      }}
    >
      {children}
    </UserContext.Provider>
  );
}

export function useUser(): UserContextValue {
  const ctx = useContext(UserContext);
  if (!ctx) {
    throw new Error("useUser must be used inside <UserProvider>");
  }
  return ctx;
}
