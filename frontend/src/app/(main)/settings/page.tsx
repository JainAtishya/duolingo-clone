"use client";

/**
 * Multi-tab Preferences & Settings page matching Screenshots 2 & 3:
 * - Default Preferences view matches official Duolingo exactly (Lesson experience + Appearance only)
 * - Dedicated Daily XP Goal, Courses, Streak Simulator, Profile, Notifications, Privacy, Subscription,
 *   and Help Center views switch via the RightPanel Settings rail (?tab=...).
 */

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Suspense, useEffect, useState } from "react";
import { Calendar, CheckCircle2, Flame, Target } from "lucide-react";
import { api } from "@/lib/api";
import { useUser } from "@/context/UserContext";
import type { CourseSummary } from "@/types";
import { DuoButton } from "@/components/ui/DuoButton";
import { DuoOwl } from "@/components/mascot/DuoOwl";
import {
  HelpCenterSettingsView,
  NotificationsSettingsView,
  PrivacySettingsView,
  ProfileSettingsView,
  SchoolsSettingsView,
  SocialSettingsView,
  SubscriptionSettingsView,
} from "@/components/settings/SettingsSubPages";

const DAILY_GOAL_OPTIONS = [
  { xp: 10, label: "Casual" },
  { xp: 20, label: "Regular" },
  { xp: 30, label: "Serious" },
  { xp: 50, label: "Intense" },
];

const MOBILE_TABS = [
  { key: "preferences", label: "Preferences" },
  { key: "goal", label: "Daily Goal" },
  { key: "courses", label: "Courses" },
  { key: "profile", label: "Profile" },
  { key: "notifications", label: "Notifications" },
  { key: "simulator", label: "Streak Sim" },
  { key: "help", label: "Help" },
];

function CleanToggleRow({
  title,
  checked,
  onToggle,
}: {
  title: string;
  checked: boolean;
  onToggle: (next: boolean) => void;
}) {
  return (
    <div className="flex items-center justify-between gap-4 py-4">
      <span className="text-[16px] font-extrabold text-[#3C3C3C] dark:text-[#F1F7FB] sm:text-[17px]">
        {title}
      </span>
      <button
        type="button"
        role="switch"
        aria-label={title}
        aria-checked={checked}
        onClick={() => onToggle(!checked)}
        className={[
          "relative inline-flex h-7 w-13 shrink-0 items-center rounded-full border-2 transition-colors cursor-pointer",
          checked
            ? "border-[#1899D6] bg-[#1CB0F6]"
            : "border-[#CECECE] bg-[#E5E5E5] dark:border-[#465761] dark:bg-[#2A3B44]",
        ].join(" ")}
      >
        <span
          className={[
            "inline-block h-5 w-5 transform rounded-full bg-white shadow-xs transition-transform",
            checked ? "translate-x-6" : "translate-x-0.5",
          ].join(" ")}
        />
      </button>
    </div>
  );
}

function SettingsContent() {
  const searchParams = useSearchParams();
  const activeTab = searchParams.get("tab") ?? "preferences";
  const { user, setUser, preferences, updatePreferences } = useUser();

  const [courses, setCourses] = useState<CourseSummary[]>([]);
  const [busyAction, setBusyAction] = useState<string | null>(null);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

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
  }, []);

  async function runUserAction(
    key: string,
    action: () => ReturnType<typeof api.getProfile>,
    successText: (nextStreak: number, goal: number) => string,
  ) {
    setBusyAction(key);
    setStatusMessage(null);
    setErrorMessage(null);
    try {
      const updated = await action();
      setUser(updated);
      setStatusMessage(successText(updated.streak_days, updated.daily_xp_goal));
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : "Could not save setting.");
    } finally {
      setBusyAction(null);
    }
  }

  return (
    <div className="space-y-8 pb-8">
      {/* Compact mobile section switcher (desktop uses sticky RightPanel tabs) */}
      <div className="flex gap-2 overflow-x-auto pb-1 lg:hidden">
        {MOBILE_TABS.map((t) => (
          <Link
            key={t.key}
            href={`/settings?tab=${t.key}`}
            className={[
              "shrink-0 rounded-xl border-2 px-3 py-1.5 text-xs font-extrabold uppercase tracking-wider",
              activeTab === t.key
                ? "border-[#84D8FF] bg-[#DDF4FF] text-[#1CB0F6] dark:border-[#1CB0F6] dark:bg-[#1B333E]"
                : "border-[#E5E5E5] bg-white text-[#777777] dark:border-[#37464F] dark:bg-[#131F24] dark:text-[#AFAFAF]",
            ].join(" ")}
          >
            {t.label}
          </Link>
        ))}
      </div>

      {statusMessage && (
        <div className="animate-duo-pop flex items-center gap-2 rounded-2xl border-2 border-[#A5ED6E] bg-[#D7FFB8] px-4 py-3 text-sm font-extrabold text-[#46A302] dark:border-[#2E5A1E] dark:bg-[#1A3314] dark:text-[#7CE827]">
          <CheckCircle2 className="h-5 w-5 shrink-0" />
          <span>{statusMessage}</span>
        </div>
      )}
      {errorMessage && (
        <p className="rounded-2xl bg-[#FFDFE0] px-4 py-3 text-sm font-bold text-[#EA2B2B]">
          {errorMessage}
        </p>
      )}

      {activeTab === "profile" ? (
        <ProfileSettingsView user={user} />
      ) : activeTab === "notifications" ? (
        <NotificationsSettingsView />
      ) : activeTab === "schools" ? (
        <SchoolsSettingsView />
      ) : activeTab === "social" ? (
        <SocialSettingsView />
      ) : activeTab === "privacy" ? (
        <PrivacySettingsView />
      ) : activeTab === "subscription" ? (
        <SubscriptionSettingsView />
      ) : activeTab === "help" ? (
        <HelpCenterSettingsView />
      ) : activeTab === "courses" ? (
        /* Courses Tab matching frames 1:20-1:21 */
        <div className="space-y-6">
          <h1 className="text-[26px] font-black text-[#3C3C3C] dark:text-[#F1F7FB]">Courses</h1>
          <div className="divide-y-2 divide-[#E5E5E5] border-t-2 border-[#E5E5E5] dark:divide-[#37464F] dark:border-[#37464F]">
            {courses.map((course) => {
              const active = course.id === user?.active_course_id;
              return (
                <div key={course.id} className="flex items-center justify-between gap-3 py-5 sm:gap-4">
                  <div className="flex min-w-0 flex-1 items-center gap-3 sm:gap-4">
                    <span className="shrink-0 text-3xl">{course.flag_emoji}</span>
                    <div className="min-w-0">
                      <p className="text-[17px] font-extrabold text-[#3C3C3C] dark:text-[#F1F7FB]">
                        {course.title}
                      </p>
                      <p className="text-sm font-semibold text-[#777777] dark:text-[#AFAFAF]">
                        {course.description}
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    disabled={active || busyAction !== null}
                    onClick={() =>
                      void runUserAction(
                        `course-${course.id}`,
                        () => api.switchCourse(course.id),
                        () => `Switched active course to ${course.title}!`,
                      )
                    }
                    className={[
                      "shrink-0 rounded-xl px-4 py-2 text-xs font-black uppercase tracking-wider transition-colors",
                      active
                        ? "bg-[#EAFFD9] text-[#46A302] dark:bg-[#1A3314] dark:text-[#7CE827]"
                        : "text-[#1CB0F6] hover:bg-[#DDF4FF] dark:hover:bg-[#1B333E] cursor-pointer",
                    ].join(" ")}
                  >
                    {active ? "Active" : "Switch"}
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      ) : activeTab === "goal" ? (
        /* Dedicated Live Daily XP Goal Tab */
        <div className="space-y-6">
          <div className="flex items-center gap-2.5">
            <Target className="h-6 w-6 text-[#FFC800]" />
            <h1 className="text-[26px] font-black text-[#3C3C3C] dark:text-[#F1F7FB]">
              Daily XP Goal
            </h1>
          </div>
          <p className="text-sm font-semibold text-[#777777] dark:text-[#AFAFAF]">
            Choose how much XP you want to earn each day. Changes sync live with Daily Quests.
          </p>

          <div className="divide-y-2 divide-[#E5E5E5] overflow-hidden rounded-2xl border-2 border-[#E5E5E5] bg-white dark:divide-[#37464F] dark:border-[#37464F] dark:bg-[#131F24]">
            {DAILY_GOAL_OPTIONS.map((opt) => {
              const active = user?.daily_xp_goal === opt.xp;
              return (
                <button
                  key={opt.xp}
                  type="button"
                  disabled={busyAction !== null}
                  onClick={() =>
                    void runUserAction(
                      `goal-${opt.xp}`,
                      () => api.updateDailyGoal(opt.xp),
                      (_streak, goal) => `Daily XP goal updated to ${goal} XP.`,
                    )
                  }
                  className={[
                    "flex w-full items-center justify-between gap-2 px-4 py-3.5 text-left transition-colors sm:px-5 sm:py-4 cursor-pointer",
                    active
                      ? "bg-[#DDF4FF] text-[#1899D6] dark:bg-[#1B333E] dark:text-[#78D7FF]"
                      : "hover:bg-[#F7F7F7] dark:hover:bg-[#1A2B32]",
                  ].join(" ")}
                >
                  <span className="text-base font-black">{opt.label}</span>
                  <span className="shrink-0 text-xs font-extrabold opacity-85 sm:text-sm">{opt.xp} XP per day</span>
                </button>
              );
            })}
          </div>
        </div>
      ) : activeTab === "simulator" ? (
        /* Dedicated Streak Simulator Tab for Testing Streak Rules */
        <div className="space-y-6">
          <div className="flex items-center gap-2.5">
            <Flame className="h-6 w-6 fill-[#FF9600] text-[#FF9600]" />
            <h1 className="text-[26px] font-black text-[#3C3C3C] dark:text-[#F1F7FB]">
              Streak Day Simulator
            </h1>
          </div>

          <div className="rounded-2xl border-2 border-[#E5E5E5] bg-white p-4 dark:border-[#37464F] dark:bg-[#131F24] sm:p-6">
            <div className="inline-flex flex-wrap items-center gap-2 text-sm font-extrabold text-[#FF9600]">
              <Calendar className="h-4 w-4 shrink-0" />
              <span>
                Current Streak: {user?.streak_days ?? 0}d · Last Active:{" "}
                {user?.last_activity_date ?? "N/A"}
              </span>
            </div>

            <p className="mt-2 text-sm font-semibold text-[#777777] dark:text-[#AFAFAF]">
              Simulate consecutive days (+1) or missed days (+2) to verify backend streak progression and expiration rules immediately.
            </p>

            <div className="mt-5 flex flex-col gap-2.5 sm:flex-row sm:flex-wrap sm:gap-3">
              <DuoButton
                variant="primary"
                size="md"
                disabled={busyAction !== null}
                onClick={() =>
                  void runUserAction(
                    "sim-1",
                    () => api.simulateStreak(1),
                    (streak) => `Simulated +1 day! Streak is now ${streak} days.`,
                  )
                }
              >
                Simulate +1 Day
              </DuoButton>
              <DuoButton
                variant="danger"
                size="md"
                disabled={busyAction !== null}
                onClick={() =>
                  void runUserAction(
                    "sim-2",
                    () => api.simulateStreak(2),
                    (streak) => `Simulated +2 missed days. Effective streak is now ${streak}.`,
                  )
                }
              >
                Simulate +2 Missed Days
              </DuoButton>
              <DuoButton
                variant="outline"
                size="md"
                disabled={busyAction !== null}
                onClick={() =>
                  void runUserAction(
                    "sim-0",
                    () => api.simulateStreak(0),
                    (streak) => `Synced streak state with today (${streak} days).`,
                  )
                }
              >
                Sync Today
              </DuoButton>
            </div>
          </div>
        </div>
      ) : (
        /* Exact Official Preferences View matching Screenshots 2 & 3 */
        <div className="space-y-9">
          <h1 className="text-[26px] font-black text-[#3C3C3C] dark:text-[#F1F7FB]">
            Preferences
          </h1>

          {/* Lesson experience */}
          <section>
            <h2 className="border-b-2 border-[#E5E5E5] pb-3 text-[19px] font-black text-[#3C3C3C] dark:border-[#37464F] dark:text-[#F1F7FB]">
              Lesson experience
            </h2>
            <div className="pt-2">
              <CleanToggleRow
                title="Sound effects"
                checked={preferences.soundEffects}
                onToggle={(soundEffects) => updatePreferences({ soundEffects })}
              />
              <CleanToggleRow
                title="Animations"
                checked={preferences.animations}
                onToggle={(animations) => updatePreferences({ animations })}
              />
              <CleanToggleRow
                title="Motivational messages"
                checked={preferences.motivationalMessages}
                onToggle={(motivationalMessages) => updatePreferences({ motivationalMessages })}
              />
              <CleanToggleRow
                title="Listening exercises"
                checked={preferences.listeningExercises}
                onToggle={(listeningExercises) => updatePreferences({ listeningExercises })}
              />
            </div>
          </section>

          {/* Appearance */}
          <section>
            <h2 className="border-b-2 border-[#E5E5E5] pb-3 text-[19px] font-black text-[#3C3C3C] dark:border-[#37464F] dark:text-[#F1F7FB]">
              Appearance
            </h2>
            <div className="pt-4">
              <label
                htmlFor="dark-mode-select"
                className="mb-2.5 block text-[16px] font-extrabold text-[#3C3C3C] dark:text-[#F1F7FB]"
              >
                Dark mode
              </label>
              <select
                id="dark-mode-select"
                aria-label="Dark mode"
                value={preferences.darkMode ? "on" : "off"}
                onChange={(event) => updatePreferences({ darkMode: event.target.value === "on" })}
                className="w-full rounded-2xl border-2 border-[#E5E5E5] bg-[#F7F7F7] px-4 py-3.5 text-sm font-extrabold uppercase tracking-wider text-[#3C3C3C] outline-none focus:border-[#1CB0F6] dark:border-[#37464F] dark:bg-[#131F24] dark:text-[#F1F7FB] cursor-pointer"
              >
                <option value="off">OFF</option>
                <option value="on">ON</option>
              </select>
            </div>
          </section>
        </div>
      )}
    </div>
  );
}

export default function SettingsPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-[45vh] flex-col items-center justify-center">
          <DuoOwl mood="idle" size={88} />
        </div>
      }
    >
      <SettingsContent />
    </Suspense>
  );
}
