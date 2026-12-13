"use client";

/**
 * Daily Quests and Monthly Challenges page matching frames 0:47-0:49 of the reference video:
 * tracks live daily XP goal progress alongside daily streak activity and upcoming quests.
 */

import Link from "next/link";
import { Award, CheckCircle2, Clock, Flame, Lock, Zap } from "lucide-react";
import { useUser } from "@/context/UserContext";
import { DuoButton } from "@/components/ui/DuoButton";
import { DuoOwl } from "@/components/mascot/DuoOwl";

export default function QuestsPage() {
  const { user } = useUser();

  const dailyGoal = user?.daily_xp_goal ?? 30;
  const dailyDone = user?.daily_xp_today ?? 0;
  const xpQuestDone = dailyDone >= dailyGoal;
  const xpPct = Math.min(100, Math.round((dailyDone / Math.max(1, dailyGoal)) * 100));

  const practicedToday = dailyDone > 0;

  return (
    <div className="space-y-7 pb-8">
      {/* Purple Welcome Banner matching frame 0:47 */}
      <section className="flex items-center justify-between gap-3 rounded-2xl bg-[#9069CD] p-4 text-white shadow-xs dark:bg-[#6B48A3] sm:gap-4 sm:p-6">
        <div className="min-w-0 flex-1 max-w-[360px]">
          <h1 className="text-xl font-black sm:text-2xl">Welcome!</h1>
          <p className="mt-1 text-xs font-bold text-white/90 sm:text-sm">
            Complete quests to earn rewards! Quests refresh every day.
          </p>
        </div>
        <div className="shrink-0 max-sm:scale-90">
          <DuoOwl mood="happy" size={86} />
        </div>
      </section>

      {/* Daily Quests List */}
      <section>
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-xl font-black text-[#3C3C3C] dark:text-[#F1F7FB]">
            Daily Quests
          </h2>
          <span className="inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-[#FF9600]">
            <Clock className="h-3.5 w-3.5" />
            <span>Today</span>
          </span>
        </div>

        <div className="divide-y-2 divide-[#E5E5E5] overflow-hidden rounded-2xl border-2 border-[#E5E5E5] bg-white dark:divide-[#37464F] dark:border-[#37464F] dark:bg-[#1A2B32]">
          {/* Live Daily XP Quest */}
          <div className="flex items-center gap-3 p-4 sm:gap-4 sm:p-5">
            <Zap className="h-8 w-8 shrink-0 fill-[#FFC800] text-[#FF9600] sm:h-9 sm:w-9" />
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="text-base font-extrabold text-[#3C3C3C] dark:text-[#F1F7FB]">
                  Earn {dailyGoal} XP
                </h3>
                {xpQuestDone && (
                  <span className="inline-flex items-center gap-1 text-xs font-black uppercase text-[#58CC02]">
                    <CheckCircle2 className="h-4 w-4" />
                    Complete
                  </span>
                )}
              </div>

              <div className="mt-2.5 flex items-center">
                <div className="relative h-6 flex-1 overflow-hidden rounded-l-full rounded-r-sm bg-[#E5E5E5] dark:bg-[#2C3C44]">
                  <div
                    className="h-full rounded-l-full bg-[#FFC800] transition-all duration-500"
                    style={{ width: `${xpPct}%` }}
                  />
                  <span className="absolute inset-0 flex items-center justify-center text-xs font-black text-[#7C4E00] dark:text-white">
                    {dailyDone} / {dailyGoal}
                  </span>
                </div>
                <span
                  className={[
                    "-ml-1 z-10 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border-2 shadow-xs",
                    xpQuestDone
                      ? "border-[#D69200] bg-[#FFC800] text-white"
                      : "border-[#9B5A1F] bg-[#D9822B] text-white",
                  ].join(" ")}
                >
                  <Award className="h-5 w-5" />
                </span>
              </div>
            </div>
          </div>

          {/* Live Daily Practice Quest */}
          <div className="flex items-center gap-3 p-4 sm:gap-4 sm:p-5">
            <Flame className="h-8 w-8 shrink-0 fill-[#FF9600] text-[#FF9600] sm:h-9 sm:w-9" />
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="text-base font-extrabold text-[#3C3C3C] dark:text-[#F1F7FB]">
                  Complete a lesson today
                </h3>
                {practicedToday && (
                  <span className="inline-flex items-center gap-1 text-xs font-black uppercase text-[#58CC02]">
                    <CheckCircle2 className="h-4 w-4" />
                    Complete
                  </span>
                )}
              </div>

              <div className="mt-2.5 flex items-center">
                <div className="relative h-6 flex-1 overflow-hidden rounded-l-full rounded-r-sm bg-[#E5E5E5] dark:bg-[#2C3C44]">
                  <div
                    className="h-full rounded-l-full bg-[#58CC02] transition-all duration-500"
                    style={{ width: practicedToday ? "100%" : "0%" }}
                  />
                  <span className="absolute inset-0 flex items-center justify-center text-xs font-black text-[#3C3C3C] dark:text-white">
                    {practicedToday ? "1 / 1" : "0 / 1"}
                  </span>
                </div>
                <span className="-ml-1 z-10 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border-2 border-[#46A302] bg-[#58CC02] text-white shadow-xs">
                  <Flame className="h-4 w-4 fill-white" />
                </span>
              </div>
            </div>
          </div>

          {/* Locked Upcoming Quest matching screenshot 3 & frame 0:48 */}
          <div className="flex items-center gap-4 bg-[#FAFAFA] p-5 text-[#AFAFAF] dark:bg-[#16242A] dark:text-[#7F919B]">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#E5E5E5] dark:bg-[#2A3B44]">
              <Lock className="h-5 w-5" />
            </span>
            <h3 className="text-sm font-extrabold">More quests unlock soon</h3>
          </div>
        </div>
      </section>

      {/* Monthly Challenge Callout matching frame 0:48 (desktop renders in sticky RightPanel) */}
      <section className="flex flex-col items-center justify-between gap-4 rounded-2xl border-2 border-[#E5E5E5] bg-white p-5 text-center dark:border-[#37464F] dark:bg-[#1A2B32] sm:flex-row sm:text-left lg:hidden">
        <div className="flex items-center gap-4">
          <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-[#FFF3D6] dark:bg-[#3A2B12]">
            <Award className="h-8 w-8 text-[#FFC800]" />
          </div>
          <div>
            <h3 className="text-base font-black text-[#3C3C3C] dark:text-[#F1F7FB]">
              Monthly challenges unlock soon!
            </h3>
            <p className="mt-0.5 text-sm font-semibold text-[#777777] dark:text-[#AFAFAF]">
              Keep hitting your daily XP goal on the path to qualify for exclusive badges.
            </p>
          </div>
        </div>

        <Link href="/" className="w-full shrink-0 sm:w-auto">
          <DuoButton variant="secondary" size="md" className="w-full sm:w-auto">
            Start a Lesson
          </DuoButton>
        </Link>
      </section>
    </div>
  );
}
