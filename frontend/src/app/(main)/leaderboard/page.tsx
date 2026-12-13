"use client";

/**
 * Weekly League Leaderboard page matching frames 0:42-0:46 of the reference video:
 * displays tier shields, promotion zone divider, ranked learners, and live status picker.
 */

import { Fragment, useEffect, useState } from "react";
import { ArrowUp, Clock, Flame, Shield } from "lucide-react";
import { api } from "@/lib/api";
import { useUser } from "@/context/UserContext";
import type { LeaderboardResponse } from "@/types";
import { DuoOwl } from "@/components/mascot/DuoOwl";

const LEAGUE_TIERS = [
  { name: "Bronze", color: "#CD7F32", bg: "#FFF3D6", active: true },
  { name: "Silver", color: "#B8C4CC", bg: "#F0F2F4", active: false },
  { name: "Gold", color: "#FFC800", bg: "#FFF8DB", active: false },
  { name: "Sapphire", color: "#1CB0F6", bg: "#E7F6FE", active: false },
  { name: "Ruby", color: "#FF4B4B", bg: "#FFECEC", active: false },
];

const STATUS_EMOJIS = ["🔥", "🦉", "⚡", "🎯", "💪", "✨"];

const MEDAL_STYLES: Record<number, { bg: string; border: string; text: string }> = {
  1: { bg: "#FFC800", border: "#E59800", text: "#7C4E00" },
  2: { bg: "#DCE3E8", border: "#9CAAB4", text: "#43515B" },
  3: { bg: "#E59E63", border: "#B06E38", text: "#FFFFFF" },
};

export default function LeaderboardPage() {
  const { preferences, updatePreferences } = useUser();
  const [data, setData] = useState<LeaderboardResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    api
      .getLeaderboard(20)
      .then((res) => {
        if (!active) return;
        setData(res);
        setError(null);
      })
      .catch((err) => {
        if (!active) return;
        setError(err instanceof Error ? err.message : "Could not load leaderboard.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  if (loading) {
    return (
      <div className="flex min-h-[55vh] flex-col items-center justify-center">
        <DuoOwl mood="idle" size={96} />
        <p className="mt-3 text-sm font-extrabold text-[#777777] dark:text-[#AFAFAF]">
          Loading weekly standings...
        </p>
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="flex min-h-[55vh] flex-col items-center justify-center text-center">
        <DuoOwl mood="sad" size={96} />
        <h2 className="mt-3 text-xl font-black text-[#3C3C3C] dark:text-[#F1F7FB]">
          Could not load leaderboard
        </h2>
        <p className="mt-1 text-sm font-semibold text-[#777777] dark:text-[#AFAFAF]">{error}</p>
      </div>
    );
  }

  return (
    <div className="space-y-6 pb-8">
      {/* League Header matching frame 0:42 */}
      <div className="flex flex-col items-center border-b-2 border-[#E5E5E5] pb-5 text-center dark:border-[#37464F]">
        <div className="flex items-center justify-center gap-2 sm:gap-3">
          {LEAGUE_TIERS.map((tier) => (
            <div
              key={tier.name}
              title={tier.active ? `${tier.name} League (Current)` : `${tier.name} League (Locked)`}
              className={[
                "flex items-center justify-center rounded-2xl border-2 transition-transform",
                tier.active
                  ? "h-14 w-14 scale-105 border-[#E2A86B] bg-[#FFF3D6] shadow-xs dark:bg-[#2F271B] sm:h-16 sm:w-16"
                  : "h-10 w-10 border-transparent bg-[#F0F0F0] opacity-45 dark:bg-[#1E2E35] sm:h-12 sm:w-12",
              ].join(" ")}
            >
              <Shield
                className={tier.active ? "h-8 w-8 sm:h-9 sm:w-9" : "h-5 w-5 sm:h-6 sm:w-6"}
                style={{
                  color: tier.active ? "#A46020" : "#9CA3AF",
                  fill: tier.active ? tier.color : "#D1D5DB",
                }}
              />
            </div>
          ))}
        </div>

        <h1 className="mt-4 text-2xl font-black text-[#3C3C3C] dark:text-[#F1F7FB]">
          Bronze League
        </h1>
        <p className="mt-1 text-sm font-bold text-[#777777] dark:text-[#AFAFAF]">
          Top 3 advance to the next league · You&apos;re ranked{" "}
          <span className="font-black text-[#58CC02]">#{data.current_user_rank}</span>
        </p>
        <div className="mt-2 inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-[#FF9600]">
          <Clock className="h-3.5 w-3.5" />
          <span>4 days left</span>
        </div>

        {/* Mobile Status Picker (desktop picks from sticky RightPanel matching frame 0:43) */}
        <div className="mt-4 flex flex-wrap items-center justify-center gap-2 lg:hidden">
          <span className="text-xs font-extrabold uppercase tracking-wider text-[#AFAFAF]">
            Your status:
          </span>
          {STATUS_EMOJIS.map((emoji) => {
            const active = preferences.statusEmoji === emoji;
            return (
              <button
                key={emoji}
                type="button"
                onClick={() => updatePreferences({ statusEmoji: active ? null : emoji })}
                className={[
                  "flex h-9 w-9 items-center justify-center rounded-xl border-2 text-lg transition-all cursor-pointer",
                  active
                    ? "border-[#1CB0F6] bg-[#DDF4FF] scale-105 dark:bg-[#1B333E]"
                    : "border-[#E5E5E5] bg-white hover:bg-[#F7F7F7] dark:border-[#37464F] dark:bg-[#1A2B32]",
                ].join(" ")}
              >
                {emoji}
              </button>
            );
          })}
        </div>
      </div>

      {/* Ranked Leaderboard Table */}
      <div className="space-y-1.5">
        {data.entries.map((entry, idx) => {
          const initial = entry.display_name.charAt(0).toUpperCase() || "L";
          const medal = MEDAL_STYLES[entry.rank];

          return (
            <Fragment key={entry.user_id}>
              <div
                className={[
                  "flex items-center justify-between gap-2.5 rounded-2xl px-3 py-2.5 transition-colors sm:gap-3 sm:px-4 sm:py-3",
                  entry.is_current_user
                    ? "border-2 border-[#A5ED6E] bg-[#EAFFD9] dark:border-[#2E5A1E] dark:bg-[#1A3314]"
                    : "hover:bg-[#F7F7F7] dark:hover:bg-[#1A2B32]",
                ].join(" ")}
              >
                <div className="flex min-w-0 items-center gap-3.5">
                  {medal ? (
                    <span
                      style={{
                        backgroundColor: medal.bg,
                        borderColor: medal.border,
                        color: medal.text,
                      }}
                      className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border-b-2 text-xs font-black shadow-2xs"
                    >
                      {entry.rank}
                    </span>
                  ) : (
                    <span className="w-7 shrink-0 text-center text-sm font-black text-[#777777] dark:text-[#AFAFAF]">
                      {entry.rank}
                    </span>
                  )}

                  <div className="relative shrink-0">
                    <div
                      className="flex h-11 w-11 items-center justify-center rounded-full text-base font-black text-white shadow-xs"
                      style={{ backgroundColor: entry.avatar_color }}
                    >
                      {initial}
                    </div>
                    {entry.is_current_user && preferences.statusEmoji && (
                      <span className="absolute -right-1 -bottom-1 flex h-5 w-5 items-center justify-center rounded-full border border-[#E5E5E5] bg-white text-xs shadow-xs dark:border-[#37464F] dark:bg-[#131F24]">
                        {preferences.statusEmoji}
                      </span>
                    )}
                  </div>

                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <p className="truncate text-sm font-extrabold text-[#3C3C3C] dark:text-[#F1F7FB]">
                        {entry.display_name}
                      </p>
                      {entry.is_current_user && (
                        <span className="rounded-md bg-[#58CC02] px-1.5 py-0.5 text-[10px] font-black uppercase text-white">
                          You
                        </span>
                      )}
                    </div>
                    <p className="flex items-center gap-1 text-xs font-bold text-[#777777] dark:text-[#AFAFAF]">
                      <Flame className="h-3.5 w-3.5 fill-[#FF9600] text-[#FF9600]" />
                      <span>{entry.streak_days}d streak</span>
                    </p>
                  </div>
                </div>

                <span className="shrink-0 text-sm font-extrabold text-[#777777] dark:text-[#AFAFAF]">
                  {entry.xp} XP
                </span>
              </div>

              {/* Promotion Zone Divider after Rank 3 matching frame 0:43 */}
              {idx === 2 && data.entries.length > 3 && (
                <div className="my-2 flex items-center justify-center gap-2 py-2 text-xs font-black uppercase tracking-widest text-[#58CC02]">
                  <ArrowUp className="h-4 w-4 stroke-[3]" />
                  <span>Promotion Zone</span>
                  <ArrowUp className="h-4 w-4 stroke-[3]" />
                </div>
              )}
            </Fragment>
          );
        })}
      </div>
    </div>
  );
}
