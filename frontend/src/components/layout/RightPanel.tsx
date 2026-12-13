"use client";

/**
 * Sticky right rail and reusable top StatsStrip (Course, Streak, Gems, Hearts).
 * Matches frames 0:01-0:33 and 1:05-1:38 of Screen Recording 132620.mp4.
 */

import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { Suspense, useEffect, useMemo, useRef, useState } from "react";
import {
  Award,
  Check,
  ChevronDown,
  ChevronRight,
  Flame,
  Gem,
  Heart,
  Lock,
  Mail,
  Plus,
  Search,
  Shield,
  Sparkles,
  Users,
  Zap,
} from "lucide-react";
import { api } from "@/lib/api";
import { useUser } from "@/context/UserContext";
import type { CourseSummary } from "@/types";
import { DuoButton } from "@/components/ui/DuoButton";
import { Modal } from "@/components/ui/Modal";
import { DuoOwl } from "@/components/mascot/DuoOwl";
import { StreakModal } from "@/components/layout/StreakModal";

type PopoverKind = "course" | "streak" | "gems" | "hearts" | null;

const STATUS_EMOJIS = ["🔥", "🦉", "⚡", "🎯", "💪", "✨", "🇫🇷", "🇩🇪", "🏆", "📚", "☕", "🥐"];
const WEEKDAY_LETTERS = ["S", "M", "T", "W", "T", "F", "S"];

const SETTINGS_ACCOUNT_LINKS = [
  { key: "preferences", label: "Preferences" },
  { key: "profile", label: "Profile" },
  { key: "notifications", label: "Notifications" },
  { key: "courses", label: "Courses" },
  { key: "goal", label: "Daily XP goal" },
  { key: "schools", label: "Duolingo for Schools" },
  { key: "social", label: "Social accounts" },
  { key: "privacy", label: "Privacy settings" },
];

const FOOTER_LINKS = [
  { href: "/practice", label: "Practice" },
  { href: "/leaderboard", label: "Leaderboard" },
  { href: "/shop", label: "Shop" },
  { href: "/profile", label: "Profile" },
  { href: "/quests", label: "Quests" },
  { href: "/settings?tab=help", label: "Help" },
];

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
        className="relative z-40 flex items-center justify-between gap-2"
        onMouseLeave={scheduleClosePopover}
      >
        {/* Course Flag Switcher */}
        <button
          type="button"
          onMouseEnter={() => openPopover("course")}
          onClick={() => setActivePopover((p) => (p === "course" ? null : "course"))}
          className="flex items-center gap-1.5 rounded-xl px-2 py-1.5 transition-colors hover:bg-[#F7F7F7] dark:hover:bg-[#1E2E35] cursor-pointer"
          aria-label="Switch course"
        >
          <CourseFlag slug={activeCourse?.slug ?? "french"} />
          <ChevronDown className="h-4 w-4 text-[#AFAFAF]" />
        </button>

        {/* Streak */}
        <button
          type="button"
          onMouseEnter={() => openPopover("streak")}
          onClick={() => setActivePopover((p) => (p === "streak" ? null : "streak"))}
          className="flex items-center gap-1.5 rounded-xl px-2 py-1 text-base font-extrabold text-[#FF9600] hover:bg-[#F7F7F7] dark:hover:bg-[#1E2E35] cursor-pointer"
          title="Daily Streak"
        >
          <Flame className="h-6 w-6 fill-[#FF9600] text-[#FF9600]" />
          <span>{streakDays}</span>
        </button>

        {/* Gems */}
        <button
          type="button"
          onMouseEnter={() => openPopover("gems")}
          onClick={() => setActivePopover((p) => (p === "gems" ? null : "gems"))}
          className="flex items-center gap-1.5 rounded-xl px-2 py-1 text-base font-extrabold text-[#1CB0F6] hover:bg-[#F7F7F7] dark:hover:bg-[#1E2E35] cursor-pointer"
          title="Gems"
        >
          <Gem className="h-6 w-6 fill-[#1CB0F6] text-[#1899D6]" />
          <span>{gems}</span>
        </button>

        {/* Hearts */}
        <button
          type="button"
          onMouseEnter={() => openPopover("hearts")}
          onClick={() => {
            setActionMsg(null);
            setActivePopover((p) => (p === "hearts" ? null : "hearts"));
          }}
          className="flex items-center gap-1.5 rounded-xl px-2 py-1 text-base font-extrabold text-[#FF4B4B] hover:bg-[#F7F7F7] dark:hover:bg-[#1E2E35] cursor-pointer"
          title="Hearts"
        >
          <Heart className="h-6 w-6 fill-[#FF4B4B] text-[#FF4B4B]" />
          <span>{hearts}</span>
        </button>

        {/* Course Dropdown (pt-2 creates seamless hover bridge) */}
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

        {/* Streak Popover */}
        {activePopover === "streak" && (
          <div
            onMouseEnter={keepPopoverOpen}
            className="animate-duo-pop absolute top-9 right-0 z-50 pt-2"
          >
            <div className="w-[336px] max-w-[92vw] overflow-hidden rounded-2xl border-2 border-[#E5E5E5] bg-white shadow-xl dark:border-[#37464F] dark:bg-[#131F24]">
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

        {/* Gems Popover */}
        {activePopover === "gems" && (
          <div
            onMouseEnter={keepPopoverOpen}
            className="animate-duo-pop absolute top-9 right-0 z-50 pt-2"
          >
            <div className="w-72 rounded-2xl border-2 border-[#E5E5E5] bg-white p-4 shadow-xl dark:border-[#37464F] dark:bg-[#131F24]">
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

        {/* Hearts Popover */}
        {activePopover === "hearts" && (
          <div
            onMouseEnter={keepPopoverOpen}
            className="animate-duo-pop absolute top-9 right-0 z-50 pt-2"
          >
            <div className="w-[336px] max-w-[92vw] rounded-2xl border-2 border-[#E5E5E5] bg-white p-5 shadow-xl dark:border-[#37464F] dark:bg-[#131F24]">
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

      {/* Full Streak Calendar & Friends Modal */}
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

function SettingsNavCards({ onOpenLogout }: { onOpenLogout: () => void }) {
  const searchParams = useSearchParams();
  const activeTab = searchParams.get("tab") ?? "preferences";

  const linkClass = (key: string) =>
    [
      "block rounded-xl px-3 py-2 text-[15px] font-extrabold transition-colors",
      activeTab === key
        ? "bg-[#F0F0F0] text-[#3C3C3C] dark:bg-[#1E2E35] dark:text-white"
        : "text-[#3C3C3C]/80 hover:bg-[#F7F7F7] dark:text-[#DCE6EC] dark:hover:bg-[#1A2B32]",
    ].join(" ");

  return (
    <div className="space-y-4">
      <div className="rounded-2xl border-2 border-[#E5E5E5] bg-white p-5 dark:border-[#37464F] dark:bg-[#131F24]">
        <h3 className="mb-2.5 px-3 text-[18px] font-black text-[#3C3C3C] dark:text-[#F1F7FB]">
          Account
        </h3>
        <nav className="space-y-0.5">
          {SETTINGS_ACCOUNT_LINKS.map((item) => (
            <Link
              key={item.key}
              href={`/settings?tab=${item.key}`}
              className={linkClass(item.key)}
            >
              {item.label}
            </Link>
          ))}
        </nav>
      </div>

      <div className="rounded-2xl border-2 border-[#E5E5E5] bg-white p-5 dark:border-[#37464F] dark:bg-[#131F24]">
        <h3 className="mb-2.5 px-3 text-[18px] font-black text-[#3C3C3C] dark:text-[#F1F7FB]">
          Subscription
        </h3>
        <Link href="/settings?tab=subscription" className={linkClass("subscription")}>
          Choose a plan
        </Link>
      </div>

      <div className="rounded-2xl border-2 border-[#E5E5E5] bg-white p-5 dark:border-[#37464F] dark:bg-[#131F24]">
        <h3 className="mb-2.5 px-3 text-[18px] font-black text-[#3C3C3C] dark:text-[#F1F7FB]">
          Support
        </h3>
        <nav className="space-y-0.5">
          <Link href="/settings?tab=help" className={linkClass("help")}>
            Help Center
          </Link>
          <Link href="/settings?tab=simulator" className={linkClass("simulator")}>
            Streak Simulator (Demo)
          </Link>
        </nav>
      </div>

      <DuoButton variant="outline" fullWidth onClick={onOpenLogout}>
        Log Out
      </DuoButton>
    </div>
  );
}

export function RightPanel() {
  const pathname = usePathname();
  const { user, preferences, updatePreferences } = useUser();
  const [rank, setRank] = useState<number | null>(null);
  const [superModalOpen, setSuperModalOpen] = useState(false);
  const [logoutModalOpen, setLogoutModalOpen] = useState(false);
  const [aboutModalOpen, setAboutModalOpen] = useState(false);
  const [socialTab, setSocialTab] = useState<"following" | "followers">("following");
  const [stickyTop, setStickyTop] = useState(0);
  const asideRef = useRef<HTMLElement | null>(null);

  // Scroll the right rail naturally with the page, then pin its bottom edge once fully revealed.
  useEffect(() => {
    const el = asideRef.current;
    if (!el) return;

    const updateTop = () => {
      setStickyTop(Math.min(0, window.innerHeight - el.offsetHeight));
    };

    updateTop();
    const observer = new ResizeObserver(updateTop);
    observer.observe(el);
    window.addEventListener("resize", updateTop);
    return () => {
      observer.disconnect();
      window.removeEventListener("resize", updateTop);
    };
  }, [pathname]);

  useEffect(() => {
    let active = true;
    api
      .getLeaderboard(10)
      .then((res) => {
        if (active) setRank(res.current_user_rank);
      })
      .catch(() => undefined);
    return () => {
      active = false;
    };
  }, [user?.xp]);

  const dailyGoal = user?.daily_xp_goal ?? 30;
  const dailyDone = user?.daily_xp_today ?? 0;
  const goalPct = Math.min(100, Math.round((dailyDone / Math.max(1, dailyGoal)) * 100));
  const initial = user?.display_name?.charAt(0).toUpperCase() || "A";

  const isLeaderboard = pathname.startsWith("/leaderboard");
  const isQuests = pathname.startsWith("/quests");
  const isProfile = pathname.startsWith("/profile");
  const isSettings = pathname.startsWith("/settings");

  return (
    <>
      <Modal
        open={aboutModalOpen}
        onClose={() => setAboutModalOpen(false)}
        title="About Duolingo"
      >
        <div className="space-y-4">
          <div className="flex items-center gap-4 rounded-2xl border-2 border-[#E5E5E5] bg-[#F7F7F7] p-4 dark:border-[#37464F] dark:bg-[#1B2A32]">
            <DuoOwl mood="happy" size={64} className="shrink-0" />
            <div>
              <p className="text-base font-black text-[#3C3C3C] dark:text-[#F1F7FB]">
                Learn French &amp; German with lessons that work
              </p>
              <p className="mt-1 text-xs font-semibold leading-relaxed text-[#777777] dark:text-[#AFAFAF]">
                Bite-sized interactive lessons combining listening, matching, word-bank, and translation drills backed by persistent progress tracking.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2.5 text-center">
            <div className="rounded-xl border-2 border-[#E5E5E5] p-3 dark:border-[#37464F]">
              <p className="text-lg font-black text-[#58CC02]">6 Units</p>
              <p className="text-xs font-bold text-[#777777] dark:text-[#AFAFAF]">French Curriculum</p>
            </div>
            <div className="rounded-xl border-2 border-[#E5E5E5] p-3 dark:border-[#37464F]">
              <p className="text-lg font-black text-[#1CB0F6]">5 Drills</p>
              <p className="text-xs font-bold text-[#777777] dark:text-[#AFAFAF]">Interactive Exercise Types</p>
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            <Link
              href="/settings?tab=help"
              onClick={() => setAboutModalOpen(false)}
              className="flex-1 rounded-xl border-2 border-[#E5E5E5] px-4 py-2.5 text-center text-xs font-extrabold uppercase tracking-wider text-[#1CB0F6] transition-colors hover:bg-[#DDF4FF]/50 dark:border-[#37464F] dark:hover:bg-[#1B333E]"
            >
              Help Center
            </Link>
            <DuoButton
              variant="primary"
              className="flex-1"
              onClick={() => setAboutModalOpen(false)}
            >
              Keep Learning
            </DuoButton>
          </div>
        </div>
      </Modal>
      {/* Right rail scrolls naturally until its footer reaches the viewport bottom, then pins in place */}
      <aside
        ref={asideRef}
        style={{ top: stickyTop }}
        className="sticky z-40 hidden w-[364px] shrink-0 self-start flex-col gap-5 px-4 py-6 lg:flex xl:w-[404px] xl:px-6"
      >
        <StatsStrip />
        <div className="flex flex-col gap-5">

        {isLeaderboard ? (
          /* Set Your Status Card matching frame 0:43 */
          <div className="rounded-2xl border-2 border-[#E5E5E5] bg-white p-5 dark:border-[#37464F] dark:bg-[#131F24]">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-extrabold text-[#3C3C3C] dark:text-[#F1F7FB]">
                Set your status
              </h3>
              {preferences.statusEmoji && (
                <button
                  type="button"
                  onClick={() => updatePreferences({ statusEmoji: null })}
                  className="text-xs font-extrabold uppercase tracking-wider text-[#1CB0F6] hover:underline cursor-pointer"
                >
                  Clear
                </button>
              )}
            </div>

            <div className="my-4 flex justify-center">
              <div className="relative">
                <div
                  className="flex h-16 w-16 items-center justify-center rounded-full text-2xl font-black text-white shadow-xs"
                  style={{ backgroundColor: user?.avatar_color ?? "#58CC02" }}
                >
                  {initial}
                </div>
                {preferences.statusEmoji && (
                  <span className="animate-duo-pop absolute -top-1 -right-2 flex h-8 w-8 items-center justify-center rounded-full border-2 border-[#E5E5E5] bg-white text-base shadow-sm dark:border-[#37464F] dark:bg-[#131F24]">
                    {preferences.statusEmoji}
                  </span>
                )}
              </div>
            </div>

            <div className="grid grid-cols-6 gap-2">
              {STATUS_EMOJIS.map((emoji) => {
                const selected = preferences.statusEmoji === emoji;
                return (
                  <button
                    key={emoji}
                    type="button"
                    onClick={() => updatePreferences({ statusEmoji: selected ? null : emoji })}
                    className={[
                      "flex h-10 items-center justify-center rounded-xl border-2 text-lg transition-all cursor-pointer",
                      selected
                        ? "border-[#1CB0F6] bg-[#DDF4FF] scale-105 dark:bg-[#1B333E]"
                        : "border-[#E5E5E5] bg-[#FAFAFA] hover:bg-[#F0F0F0] dark:border-[#37464F] dark:bg-[#131F24]",
                    ].join(" ")}
                  >
                    {emoji}
                  </button>
                );
              })}
            </div>
          </div>
        ) : isQuests ? (
          /* Monthly Challenges Teaser matching frame 0:48 */
          <div className="rounded-2xl border-2 border-[#E5E5E5] bg-white p-5 dark:border-[#37464F] dark:bg-[#131F24]">
            <div className="flex items-start justify-between gap-3">
              <div>
                <h3 className="text-lg font-black text-[#3C3C3C] dark:text-[#F1F7FB]">
                  Monthly challenges unlock soon!
                </h3>
                <p className="mt-1.5 text-sm font-semibold text-[#777777] dark:text-[#AFAFAF]">
                  Complete daily quests each week to earn exclusive monthly badges.
                </p>
              </div>
              <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-[#FFF3D6] dark:bg-[#3A2B12]">
                <Award className="h-7 w-7 text-[#FFC800]" />
              </span>
            </div>
            <Link href="/" className="mt-5 block">
              <DuoButton variant="outline" fullWidth>
                Start a Lesson
              </DuoButton>
            </Link>
          </div>
        ) : isProfile ? (
          /* Social Following + Add Friends matching screenshots */
          <>
            <div className="overflow-hidden rounded-2xl border-2 border-[#E5E5E5] bg-white dark:border-[#37464F] dark:bg-[#131F24]">
              <div className="grid grid-cols-2 border-b-2 border-[#E5E5E5] text-center text-xs font-black uppercase tracking-wider dark:border-[#37464F]">
                {(["following", "followers"] as const).map((tab) => (
                  <button
                    key={tab}
                    type="button"
                    onClick={() => setSocialTab(tab)}
                    className={[
                      "py-3.5 transition-colors cursor-pointer",
                      socialTab === tab
                        ? "border-b-2 border-[#1CB0F6] text-[#1CB0F6]"
                        : "text-[#AFAFAF]",
                    ].join(" ")}
                  >
                    {tab}
                  </button>
                ))}
              </div>
              <div className="flex flex-col items-center px-5 py-6 text-center">
                {/* Playful community character strip + owl matching screenshot */}
                <div className="flex items-end justify-center gap-1.5 border-b-2 border-[#E5E5E5] px-4 pb-1 dark:border-[#37464F]">
                  <span className="flex h-10 w-10 items-center justify-center rounded-full bg-[#CE82FF] text-sm font-black text-white">
                    M
                  </span>
                  <span className="flex h-11 w-11 items-center justify-center rounded-full bg-[#1CB0F6] text-sm font-black text-white">
                    L
                  </span>
                  <DuoOwl mood="happy" size={56} className="-mb-1" />
                  <span className="flex h-11 w-11 items-center justify-center rounded-full bg-[#FF9600] text-sm font-black text-white">
                    P
                  </span>
                  <span className="flex h-10 w-10 items-center justify-center rounded-full bg-[#FF4B4B] text-sm font-black text-white">
                    K
                  </span>
                </div>
                <p className="mt-4 text-sm font-bold leading-snug text-[#777777] dark:text-[#AFAFAF]">
                  {socialTab === "following" ? "0 Following — " : "0 Followers — "}
                  Learning is more fun and effective when you connect with others.
                </p>
              </div>
            </div>

            <div className="rounded-2xl border-2 border-[#E5E5E5] bg-white p-5 dark:border-[#37464F] dark:bg-[#131F24]">
              <h3 className="mb-3 text-base font-black text-[#3C3C3C] dark:text-[#F1F7FB]">
                Add friends
              </h3>
              <div className="space-y-1">
                <button
                  type="button"
                  onClick={() => setSuperModalOpen(true)}
                  className="flex w-full items-center justify-between rounded-xl px-2 py-2.5 text-left text-sm font-extrabold text-[#3C3C3C] hover:bg-[#F7F7F7] dark:text-[#F1F7FB] dark:hover:bg-[#22343D] cursor-pointer"
                >
                  <span className="flex items-center gap-3">
                    <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#DDF4FF] text-[#1CB0F6] dark:bg-[#1B333E]">
                      <Search className="h-4 w-4 stroke-[2.5]" />
                    </span>
                    <span>Find friends</span>
                  </span>
                  <ChevronRight className="h-4 w-4 text-[#AFAFAF]" />
                </button>

                <button
                  type="button"
                  onClick={() => setSuperModalOpen(true)}
                  className="flex w-full items-center justify-between rounded-xl px-2 py-2.5 text-left text-sm font-extrabold text-[#3C3C3C] hover:bg-[#F7F7F7] dark:text-[#F1F7FB] dark:hover:bg-[#22343D] cursor-pointer"
                >
                  <span className="flex items-center gap-3">
                    <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#D7FFB8] text-[#46A302] dark:bg-[#1A3314] dark:text-[#7CE827]">
                      <Mail className="h-4 w-4 stroke-[2.5]" />
                    </span>
                    <span>Invite friends</span>
                  </span>
                  <ChevronRight className="h-4 w-4 text-[#AFAFAF]" />
                </button>
              </div>
            </div>
          </>
        ) : isSettings ? (
          /* Settings Navigation Rail matching frames 1:05-1:38 */
          <Suspense fallback={null}>
            <SettingsNavCards onOpenLogout={() => setLogoutModalOpen(true)} />
          </Suspense>
        ) : (
          /* Default Learn / Practice / Shop Right Rail */
          <>
            <div className="rounded-2xl border-2 border-[#E5E5E5] bg-white p-5 dark:border-[#37464F] dark:bg-[#131F24]">
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0 flex-1">
                  <span className="inline-block rounded-lg bg-gradient-to-r from-[#2EE59D] via-[#1CB0F6] to-[#CE82FF] px-2.5 py-0.5 text-xs font-black italic tracking-wider text-white">
                    SUPER
                  </span>
                  <h3 className="mt-2 whitespace-nowrap text-[19px] font-black text-[#3C3C3C] dark:text-[#F1F7FB]">
                    Try Super for free
                  </h3>
                  <p className="mt-1.5 text-[15px] font-semibold leading-snug text-[#777777] dark:text-[#AFAFAF]">
                    No ads, personalized practice, and unlimited Legendary!
                  </p>
                </div>
                <DuoOwl mood="super" size={76} className="shrink-0" />
              </div>
              <DuoButton
                variant="super"
                fullWidth
                className="mt-4"
                onClick={() => setSuperModalOpen(true)}
              >
                Start My Free Month
              </DuoButton>
            </div>

            <div className="rounded-2xl border-2 border-[#E5E5E5] bg-white p-5 dark:border-[#37464F] dark:bg-[#131F24]">
              <div className="flex items-center justify-between">
                <h3 className="text-[19px] font-black text-[#3C3C3C] dark:text-[#F1F7FB]">
                  Bronze League
                </h3>
                <Link
                  href="/leaderboard"
                  className="text-xs font-extrabold uppercase tracking-wider text-[#1CB0F6] hover:underline"
                >
                  View League
                </Link>
              </div>
              <div className="mt-4 flex items-center gap-4">
                <div className="flex h-13 w-13 shrink-0 items-center justify-center rounded-2xl bg-[#FFF3D6] dark:bg-[#2A3327]">
                  <Shield className="h-8 w-8 fill-[#CD7F32] text-[#A46020]" />
                </div>
                <div>
                  <p className="text-base font-extrabold text-[#3C3C3C] dark:text-[#F1F7FB]">
                    You&apos;re ranked{" "}
                    <span className="text-[#58CC02]">#{rank ?? 5}</span>
                  </p>
                  <p className="mt-0.5 text-[15px] font-semibold leading-snug text-[#777777] dark:text-[#AFAFAF]">
                    You&apos;ve earned {user?.xp ?? 0} XP this week so far
                  </p>
                </div>
              </div>
            </div>

            <div className="rounded-2xl border-2 border-[#E5E5E5] bg-white p-5 dark:border-[#37464F] dark:bg-[#131F24]">
              <div className="flex items-center justify-between">
                <h3 className="text-[19px] font-black text-[#3C3C3C] dark:text-[#F1F7FB]">
                  Daily Quests
                </h3>
                <Link
                  href="/quests"
                  className="text-xs font-extrabold uppercase tracking-wider text-[#1CB0F6] hover:underline"
                >
                  View All
                </Link>
              </div>
              <div className="mt-4 flex items-center gap-3.5">
                <Zap className="h-9 w-9 shrink-0 fill-[#FFC800] text-[#FF9600]" />
                <div className="flex-1">
                  <div className="text-base font-extrabold text-[#3C3C3C] dark:text-[#F1F7FB]">
                    Earn {dailyGoal} XP
                  </div>
                  <div className="mt-2 flex items-center">
                    <div className="relative h-5 flex-1 overflow-hidden rounded-l-full rounded-r-sm bg-[#E5E5E5] dark:bg-[#37464F]">
                      <div
                        className="h-full rounded-l-full bg-[#FFC800] transition-all duration-500"
                        style={{ width: `${goalPct}%` }}
                      />
                      <span className="absolute inset-0 flex items-center justify-center text-xs font-black text-[#7C4E00] dark:text-white">
                        {dailyDone} / {dailyGoal}
                      </span>
                    </div>
                    <span className="-ml-1 z-10 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border-2 border-[#9B5A1F] bg-[#D9822B] text-white shadow-xs">
                      <Award className="h-4 w-4" />
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </>
        )}

        <nav
          aria-label="Footer navigation"
          className="mt-2 flex flex-wrap items-center justify-center gap-x-2 gap-y-1.5 px-2 text-center text-xs font-extrabold uppercase tracking-wider text-[#AFAFAF]"
        >
          <button
            type="button"
            onClick={() => setAboutModalOpen(true)}
            className="cursor-pointer transition-colors hover:text-[#1CB0F6] dark:hover:text-[#49C0F8]"
          >
            About
          </button>
          {FOOTER_LINKS.map((item) => (
            <span key={item.href} className="inline-flex items-center gap-2">
              <span aria-hidden="true">·</span>
              <Link
                href={item.href}
                className="transition-colors hover:text-[#1CB0F6] dark:hover:text-[#49C0F8]"
              >
                {item.label}
              </Link>
            </span>
          ))}
        </nav>
        </div>
      </aside>

      <Modal
        open={superModalOpen}
        onClose={() => setSuperModalOpen(false)}
        title="Super Duolingo"
      >
        <div className="flex flex-col items-center text-center">
          <DuoOwl mood="super" size={108} />
          <div className="mt-3 inline-flex items-center gap-1.5 rounded-full bg-[#DDF4FF] px-3 py-1 text-xs font-extrabold text-[#1CB0F6]">
            <Sparkles className="h-3.5 w-3.5" />
            Coming Soon
          </div>
          <p className="mt-3 text-sm font-semibold text-[#777777] dark:text-[#AFAFAF]">
            In-app purchases and Super subscriptions are mocked placeholders for this assignment.
            You can still earn gems and refill hearts for free anytime!
          </p>
          <DuoButton
            variant="secondary"
            fullWidth
            className="mt-5"
            onClick={() => setSuperModalOpen(false)}
          >
            Got It
          </DuoButton>
        </div>
      </Modal>

      <Modal
        open={logoutModalOpen}
        onClose={() => setLogoutModalOpen(false)}
        title="Demo Account"
      >
        <div className="text-center">
          <DuoOwl mood="idle" size={92} className="mx-auto" />
          <p className="mt-3 text-sm font-semibold text-[#777777] dark:text-[#AFAFAF]">
            Authentication is simplified to the seeded learner (@{user?.username ?? "alex_learner"})
            so reviewers can explore lessons and gamification right away.
          </p>
          <DuoButton
            variant="primary"
            fullWidth
            className="mt-5"
            onClick={() => setLogoutModalOpen(false)}
          >
            Continue Learning
          </DuoButton>
        </div>
      </Modal>
    </>
  );
}
