"use client";

/**
 * Top HUD StatsStrip (Course switcher, Streak popover + modal trigger,
 * Gems popover, and Hearts popover with quick refill links).
 */

import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { Check, ChevronDown, Flame, Gem, Heart, Lock, Plus, Sparkles, Users } from "lucide-react";
import { api } from "@/lib/api";
import { useUser } from "@/context/UserContext";
import type { CourseSummary } from "@/types";
import { DuoButton } from "@/components/ui/DuoButton";
import { StreakModal } from "@/components/layout/StreakModal";

type PopoverKind = "course" | "streak" | "gems" | "hearts" | null;

const WEEKDAY_LETTERS = ["S", "M", "T", "W", "T", "F", "S"];

function CourseFlag({ slug }: { slug: string }) {
  if (slug === "german") {
    return (
      <span className="inline-flex h-[22px] w-8 overflow-hidden rounded border border-black/15 shadow-xs">
        <span className="flex h-full w-full flex-col">
          <span className="flex-1 bg-[#1F1F1F]" />
          <span className="flex-1 bg-[#DD0000]" />
          <span className="flex-1 bg-[#FFCE00]" />
        </span>
      </span>
    );
  }
  return (
    <span className="inline-flex h-[22px] w-8 overflow-hidden rounded border border-black/15 shadow-xs">
      <span className="flex h-full w-full">
        <span className="flex-1 bg-[#0055A4]" />
        <span className="flex-1 bg-white" />
        <span className="flex-1 bg-[#EF4135]" />
      </span>
    </span>
  );
}

function formatCountdown(seconds: number): string {
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return `${mins}:${secs.toString().padStart(2, "0")}`;
}

export function StatsStrip() {
  const { user, setUser, heartCountdown } = useUser();
  const [courses, setCourses] = useState<CourseSummary[]>([]);
  const [activePopover, setActivePopover] = useState<PopoverKind>(null);
  const [streakModalTab, setStreakModalTab] = useState<"personal" | "friends" | null>(null);
  const [actionMsg, setActionMsg] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const closeTimerRef = useRef<number | null>(null);

  const openPopover = (kind: Exclude<PopoverKind, null>) => {
    if (closeTimerRef.current !== null) {
      window.clearTimeout(closeTimerRef.current);
      closeTimerRef.current = null;
    }
    setActionMsg(null);
    setActivePopover(kind);
  };

  const keepPopoverOpen = () => {
    if (closeTimerRef.current !== null) {
      window.clearTimeout(closeTimerRef.current);
      closeTimerRef.current = null;
    }
  };

  const scheduleClosePopover = () => {
    closeTimerRef.current = window.setTimeout(() => {
      setActivePopover(null);
      closeTimerRef.current = null;
    }, 160);
  };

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

  const activeCourse = courses.find((c) => c.id === user?.active_course_id) ?? courses[0];
  const streakDays = user?.streak_days ?? 0;
  const practicedToday = (user?.daily_xp_today ?? 0) > 0;
  const gems = user?.gems ?? 0;
  const hearts = user?.hearts ?? 5;
  const maxHearts = user?.max_hearts ?? 5;

  const weekStrip = useMemo(() => {
    const todayIdx = new Date().getDay();
    const litCount = Math.min(7, Math.max(0, streakDays));
    return Array.from({ length: 7 }, (_, slot) => {
      const wd = (todayIdx - (6 - slot) + 7) % 7;
      return {
        key: `${slot}-${wd}`,
        label: WEEKDAY_LETTERS[wd],
        isLit: slot >= 7 - litCount,
      };
    });
  }, [streakDays]);

  async function handleSwitchCourse(courseId: number) {
    setActivePopover(null);
    if (!user || user.active_course_id === courseId) return;
    try {
      const updated = await api.switchCourse(courseId);
      setUser(updated);
    } catch {
      // Errors surface in main path fetch if network drops.
    }
  }

  async function handleGemRefill() {
    setBusy(true);
    setActionMsg(null);
    try {
      const updated = await api.refillHearts("gems");
      setUser(updated);
      setActionMsg("Hearts refilled to full!");
    } catch (err) {
      setActionMsg(err instanceof Error ? err.message : "Could not refill hearts.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      {activePopover && (
        <div
          className="fixed inset-0 z-20"
          onClick={() => setActivePopover(null)}
        />
      )}

      <div
        className="relative z-40 flex items-center justify-between gap-1 sm:gap-2"
        onMouseLeave={scheduleClosePopover}
      >
        <button
          type="button"
          onMouseEnter={() => openPopover("course")}
          onClick={() => setActivePopover((p) => (p === "course" ? null : "course"))}
          className="flex items-center gap-1 rounded-xl px-1.5 py-1 transition-colors hover:bg-[#F7F7F7] dark:hover:bg-[#1E2E35] sm:gap-1.5 sm:px-2 sm:py-1.5 cursor-pointer"
          aria-label="Switch course"
        >
          <CourseFlag slug={activeCourse?.slug ?? "french"} />
          <ChevronDown className="h-4 w-4 text-[#AFAFAF]" />
        </button>

        <button
          type="button"
          onMouseEnter={() => openPopover("streak")}
          onClick={() => setActivePopover((p) => (p === "streak" ? null : "streak"))}
          className="flex items-center gap-1 rounded-xl px-1.5 py-1 text-sm font-extrabold text-[#FF9600] hover:bg-[#F7F7F7] dark:hover:bg-[#1E2E35] sm:gap-1.5 sm:px-2 sm:text-base cursor-pointer"
          title="Daily Streak"
        >
          <Flame className="h-5 w-5 fill-[#FF9600] text-[#FF9600] sm:h-6 sm:w-6" />
          <span>{streakDays}</span>
        </button>

        <button
          type="button"
          onMouseEnter={() => openPopover("gems")}
          onClick={() => setActivePopover((p) => (p === "gems" ? null : "gems"))}
          className="flex items-center gap-1 rounded-xl px-1.5 py-1 text-sm font-extrabold text-[#1CB0F6] hover:bg-[#F7F7F7] dark:hover:bg-[#1E2E35] sm:gap-1.5 sm:px-2 sm:text-base cursor-pointer"
          title="Gems"
        >
          <Gem className="h-5 w-5 fill-[#1CB0F6] text-[#1899D6] sm:h-6 sm:w-6" />
          <span>{gems}</span>
        </button>

        <button
          type="button"
          onMouseEnter={() => openPopover("hearts")}
          onClick={() => {
            setActionMsg(null);
            setActivePopover((p) => (p === "hearts" ? null : "hearts"));
          }}
          className="flex items-center gap-1 rounded-xl px-1.5 py-1 text-sm font-extrabold text-[#FF4B4B] hover:bg-[#F7F7F7] dark:hover:bg-[#1E2E35] sm:gap-1.5 sm:px-2 sm:text-base cursor-pointer"
          title="Hearts"
        >
          <Heart className="h-5 w-5 fill-[#FF4B4B] text-[#FF4B4B] sm:h-6 sm:w-6" />
          <span>{hearts}</span>
        </button>

        {activePopover === "course" && (
          <div
            onMouseEnter={keepPopoverOpen}
            className="animate-duo-pop absolute top-9 left-0 z-50 pt-2"
          >
            <div className="w-56 rounded-2xl border-2 border-[#E5E5E5] bg-white p-2 shadow-xl dark:border-[#37464F] dark:bg-[#131F24]">
              <p className="px-2.5 py-1 text-xs font-extrabold uppercase tracking-wider text-[#AFAFAF]">
                My Courses
              </p>
              {courses.map((course) => {
                const selected = course.id === activeCourse?.id;
                return (
                  <button
                    key={course.id}
                    type="button"
                    onClick={() => void handleSwitchCourse(course.id)}
                    className={[
                      "mt-1 flex w-full items-center justify-between rounded-xl px-2.5 py-2 text-sm font-bold transition-colors cursor-pointer",
                      selected
                        ? "bg-[#DDF4FF] text-[#1CB0F6] dark:bg-[#1E3540]"
                        : "text-[#3C3C3C] hover:bg-[#F7F7F7] dark:text-[#F1F7FB] dark:hover:bg-[#1E2E35]",
                    ].join(" ")}
                  >
                    <span className="flex items-center gap-2.5">
                      <CourseFlag slug={course.slug} />
                      {course.title}
                    </span>
                    {selected && <Check className="h-4 w-4 stroke-[3]" />}
                  </button>
                );
              })}
              <Link
                href="/settings?tab=courses"
                onClick={() => setActivePopover(null)}
                className="mt-1 flex items-center gap-2.5 border-t border-[#E5E5E5] px-2.5 pt-2.5 pb-1 text-xs font-extrabold text-[#AFAFAF] hover:text-[#1CB0F6] dark:border-[#37464F]"
              >
                <Plus className="h-4 w-4" />
                <span>Manage courses</span>
              </Link>
            </div>
          </div>
        )}

        {activePopover === "streak" && (
          <div
            onMouseEnter={keepPopoverOpen}
            className="animate-duo-pop absolute top-9 right-0 z-50 pt-2"
          >
            <div className="w-[336px] max-w-[calc(100vw-2rem)] overflow-hidden rounded-2xl border-2 border-[#E5E5E5] bg-white shadow-xl dark:border-[#37464F] dark:bg-[#131F24]">
              <div className="bg-[#FF9600] p-4 text-white">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h3 className="text-xl font-black">
                      {streakDays} {streakDays === 1 ? "day" : "days"} streak
                    </h3>
                    <p className="mt-0.5 text-xs font-bold text-white/90">
                      {practicedToday
                        ? "You kept your streak alive today!"
                        : "Finish a lesson today to extend your streak!"}
                    </p>
                  </div>
                  <Flame className="h-9 w-9 shrink-0 fill-[#FFC800] text-white" />
                </div>

                <div className="mt-4 grid grid-cols-7 gap-1 rounded-xl bg-black/15 px-2 py-2.5 text-center">
                  {weekStrip.map((slot) => (
                    <div key={slot.key} className="flex flex-col items-center gap-1.5">
                      <span className="text-[11px] font-black uppercase text-white/85">
                        {slot.label}
                      </span>
                      <span
                        className={[
                          "flex h-6 w-6 items-center justify-center rounded-full text-xs font-black",
                          slot.isLit ? "bg-[#FFC800] text-[#7C4E00]" : "bg-white/25 text-transparent",
                        ].join(" ")}
                      >
                        {slot.isLit && <Check className="h-3.5 w-3.5 stroke-[3]" />}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="space-y-3 p-4">
                <div className="flex items-center justify-between gap-3 rounded-xl border-2 border-[#E5E5E5] p-3 dark:border-[#37464F]">
                  <div className="flex items-center gap-2.5">
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#D7FFB8] text-[#46A302] dark:bg-[#1A3314] dark:text-[#7CE827]">
                      <Users className="h-5 w-5" />
                    </span>
                    <div>
                      <p className="text-xs font-black text-[#3C3C3C] dark:text-[#F1F7FB]">
                        Friend Streaks
                      </p>
                      <p className="text-[11px] font-semibold text-[#777777] dark:text-[#AFAFAF]">
                        0 active Friend Streaks
                      </p>
                    </div>
                  </div>
                  <DuoButton
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      setActivePopover(null);
                      setStreakModalTab("friends");
                    }}
                  >
                    View List
                  </DuoButton>
                </div>

                <div className="flex items-center gap-2.5 rounded-xl border-2 border-[#E5E5E5] p-3 dark:border-[#37464F]">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#EFEFEF] text-[#AFAFAF] dark:bg-[#2A3B44]">
                    <Lock className="h-4 w-4" />
                  </span>
                  <div>
                    <p className="text-xs font-black text-[#3C3C3C] dark:text-[#F1F7FB]">
                      Streak Society
                    </p>
                    <p className="text-[11px] font-semibold text-[#777777] dark:text-[#AFAFAF]">
                      Reach a 7 day streak to unlock exclusive rewards.
                    </p>
                  </div>
                </div>

                <DuoButton
                  variant="secondary"
                  fullWidth
                  size="sm"
                  onClick={() => {
                    setActivePopover(null);
                    setStreakModalTab("personal");
                  }}
                >
                  View More
                </DuoButton>
              </div>
            </div>
          </div>
        )}

        {activePopover === "gems" && (
          <div
            onMouseEnter={keepPopoverOpen}
            className="animate-duo-pop absolute top-9 right-0 z-50 pt-2"
          >
            <div className="w-72 max-w-[calc(100vw-2rem)] rounded-2xl border-2 border-[#E5E5E5] bg-white p-4 shadow-xl dark:border-[#37464F] dark:bg-[#131F24]">
              <div className="flex items-center gap-3.5">
                <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[#DDF4FF] dark:bg-[#1B333E]">
                  <Gem className="h-7 w-7 fill-[#1CB0F6] text-[#1899D6]" />
                </span>
                <div>
                  <h3 className="text-base font-black text-[#3C3C3C] dark:text-[#F1F7FB]">Gems</h3>
                  <p className="text-xs font-semibold text-[#777777] dark:text-[#AFAFAF]">
                    You have {gems} gems
                  </p>
                  <Link
                    href="/shop"
                    onClick={() => setActivePopover(null)}
                    className="mt-1 inline-block text-xs font-black uppercase tracking-wider text-[#1CB0F6] hover:underline"
                  >
                    Go to Shop
                  </Link>
                </div>
              </div>
            </div>
          </div>
        )}

        {activePopover === "hearts" && (
          <div
            onMouseEnter={keepPopoverOpen}
            className="animate-duo-pop absolute top-9 right-0 z-50 pt-2"
          >
            <div className="w-[336px] max-w-[calc(100vw-2rem)] rounded-2xl border-2 border-[#E5E5E5] bg-white p-5 shadow-xl dark:border-[#37464F] dark:bg-[#131F24]">
              <h3 className="text-center text-base font-black text-[#3C3C3C] dark:text-[#F1F7FB]">
                Hearts
              </h3>
              <div className="my-3 flex items-center justify-center gap-2">
                {Array.from({ length: maxHearts }).map((_, idx) => {
                  const filled = idx < hearts;
                  return (
                    <Heart
                      key={idx}
                      className={`h-7 w-7 ${
                        filled
                          ? "fill-[#FF4B4B] text-[#FF4B4B]"
                          : "fill-[#E5E5E5] text-[#E5E5E5] dark:fill-[#37464F] dark:text-[#37464F]"
                      }`}
                    />
                  );
                })}
              </div>
              <p className="text-center text-xs font-bold text-[#777777] dark:text-[#AFAFAF]">
                {hearts < maxHearts
                  ? `Next heart in ${heartCountdown ? formatCountdown(heartCountdown) : "30:00"}`
                  : "You still have hearts left! Keep on learning"}
              </p>

              {actionMsg && (
                <p className="mt-3 rounded-xl bg-[#D7FFB8] px-3 py-2 text-center text-xs font-extrabold text-[#46A302]">
                  {actionMsg}
                </p>
              )}

              <div className="mt-4 space-y-2.5">
                <Link
                  href="/shop"
                  onClick={() => setActivePopover(null)}
                  className="flex items-center justify-between rounded-xl border-2 border-[#E5E5E5] px-3.5 py-2.5 text-xs font-black uppercase tracking-wider text-[#5B4CEB] hover:bg-[#F7F7F7] dark:border-[#37464F] dark:hover:bg-[#1E2E35]"
                >
                  <span className="flex items-center gap-2">
                    <Sparkles className="h-4 w-4 text-[#1CB0F6]" />
                    <span>Unlimited Hearts</span>
                  </span>
                  <span>Free Trial</span>
                </Link>

                <button
                  type="button"
                  disabled={busy || hearts >= maxHearts || gems < 50}
                  onClick={() => void handleGemRefill()}
                  className="flex w-full items-center justify-between rounded-xl border-2 border-[#E5E5E5] px-3.5 py-2.5 text-xs font-black uppercase tracking-wider text-[#3C3C3C] hover:bg-[#F7F7F7] disabled:cursor-not-allowed disabled:opacity-50 dark:border-[#37464F] dark:text-[#F1F7FB] dark:hover:bg-[#1E2E35] cursor-pointer"
                >
                  <span className="flex items-center gap-2">
                    <Heart className="h-4 w-4 fill-[#FF4B4B] text-[#FF4B4B]" />
                    <span>{hearts >= maxHearts ? "Hearts Full" : "Refill Hearts"}</span>
                  </span>
                  <span className="text-[#1CB0F6]">50 Gems</span>
                </button>

                <Link
                  href="/practice"
                  onClick={() => setActivePopover(null)}
                  className="flex items-center justify-between rounded-xl border-2 border-[#E5E5E5] px-3.5 py-2.5 text-xs font-black uppercase tracking-wider text-[#3C3C3C] hover:bg-[#F7F7F7] dark:border-[#37464F] dark:text-[#F1F7FB] dark:hover:bg-[#1E2E35]"
                >
                  <span className="flex items-center gap-2">
                    <Heart className="h-4 w-4 text-[#FF4B4B]" />
                    <span>Practice to Earn Hearts</span>
                  </span>
                  <span className="text-[#58CC02]">+1</span>
                </Link>
              </div>
            </div>
          </div>
        )}
      </div>

      {streakModalTab && (
        <StreakModal
          key={streakModalTab}
          open={true}
          initialTab={streakModalTab}
          streakDays={streakDays}
          practicedToday={practicedToday}
          onClose={() => setStreakModalTab(null)}
        />
      )}
    </>
  );
}
