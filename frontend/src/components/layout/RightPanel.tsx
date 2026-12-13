"use client";

/**
 * Sticky right rail and reusable top StatsStrip (Course, Streak, Gems, Hearts).
 * Matches frames 0:01-0:33 and 1:05-1:38 of Screen Recording 132620.mp4.
 */

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Suspense, useEffect, useRef, useState } from "react";
import {
  Award,
  ChevronRight,
  Mail,
  Search,
  Shield,
  Sparkles,
  Zap,
} from "lucide-react";
import { api } from "@/lib/api";
import { useUser } from "@/context/UserContext";
import { DuoButton } from "@/components/ui/DuoButton";
import { Modal } from "@/components/ui/Modal";
import { DuoOwl } from "@/components/mascot/DuoOwl";
import { StatsStrip } from "@/components/layout/StatsStrip";
import { SettingsNavCards } from "@/components/settings/SettingsNavCards";

const STATUS_EMOJIS = ["🔥", "🦉", "⚡", "🎯", "💪", "✨", "🇫🇷", "🇩🇪", "🏆", "📚", "☕", "🥐"];

const FOOTER_LINKS = [
  { href: "/practice", label: "Practice" },
  { href: "/leaderboard", label: "Leaderboard" },
  { href: "/shop", label: "Shop" },
  { href: "/profile", label: "Profile" },
  { href: "/quests", label: "Quests" },
  { href: "/settings?tab=help", label: "Help" },
];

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
