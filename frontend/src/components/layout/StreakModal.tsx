"use client";

/**
 * Interactive Streak Calendar & Friend Streaks Modal matching frames 0:11-0:26
 * of Screen Recording 132620.mp4 (Personal Calendar + Streak Goal + Streak Society + Friends tab).
 */

import { useEffect, useMemo, useState } from "react";
import { createPortal } from "react-dom";
import { ChevronLeft, ChevronRight, Flag, Flame, Lock, Shield, UserPlus, X } from "lucide-react";
import { DuoOwl } from "@/components/mascot/DuoOwl";
import { DuoButton } from "@/components/ui/DuoButton";

interface StreakModalProps {
  open: boolean;
  initialTab?: "personal" | "friends";
  streakDays: number;
  practicedToday: boolean;
  onClose: () => void;
}

const WEEKDAY_HEADERS = ["S", "M", "T", "W", "T", "F", "S"];

export function StreakModal({
  open,
  initialTab = "personal",
  streakDays,
  practicedToday,
  onClose,
}: StreakModalProps) {
  const [tab, setTab] = useState<"personal" | "friends">(initialTab);
  const [viewMonthOffset, setViewMonthOffset] = useState(0);
  const [friendsNotice, setFriendsNotice] = useState(false);

  const today = useMemo(() => new Date(), []);

  // Build active streak date strings (YYYY-MM-DD) backwards from today (or yesterday if not practiced today).
  const activeDateKeys = useMemo(() => {
    const keys = new Set<string>();
    const startOffset = practicedToday ? 0 : 1;
    for (let i = 0; i < streakDays; i += 1) {
      const d = new Date(today.getFullYear(), today.getMonth(), today.getDate() - (startOffset + i));
      keys.add(`${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`);
    }
    return keys;
  }, [today, streakDays, practicedToday]);

  const displayedMonth = useMemo(() => {
    const d = new Date(today.getFullYear(), today.getMonth() + viewMonthOffset, 1);
    const year = d.getFullYear();
    const month = d.getMonth();
    const firstWeekday = d.getDay();
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const monthLabel = d.toLocaleDateString("en-US", { month: "long", year: "numeric" });
    return { year, month, firstWeekday, daysInMonth, monthLabel };
  }, [today, viewMonthOffset]);

  useEffect(() => {
    if (!open) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [open, onClose]);

  if (!open || typeof document === "undefined") return null;

  const todayKey = `${today.getFullYear()}-${today.getMonth()}-${today.getDate()}`;
  const goalPct = Math.min(100, Math.round((Math.min(streakDays, 7) / 7) * 100));

  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      className="fixed inset-0 z-[60] flex items-center justify-center bg-black/55 p-3 backdrop-blur-[2px] sm:p-4"
    >
      <div className="animate-duo-pop no-scrollbar max-h-[90vh] w-full max-w-[460px] overflow-y-auto rounded-3xl border-2 border-[#E5E5E5] bg-white shadow-2xl dark:border-[#37464F] dark:bg-[#131F24]">
        {/* Orange Streak Header with PERSONAL | FRIENDS tabs */}
        <div className="bg-[#FF9600] px-4 pt-4 text-white sm:px-6">
          <div className="relative flex items-center justify-center">
            <button
              type="button"
              onClick={onClose}
              aria-label="Close streak dialog"
              className="absolute left-0 flex h-8 w-8 items-center justify-center rounded-full bg-white/20 text-white hover:bg-white/30 cursor-pointer"
            >
              <X className="h-4 w-4 stroke-[3]" />
            </button>
            <h2 className="text-base font-black uppercase tracking-wider">Streak</h2>
          </div>

          <div className="mt-4 grid grid-cols-2 text-center text-xs font-black uppercase tracking-wider">
            {(["personal", "friends"] as const).map((key) => {
              const active = tab === key;
              return (
                <button
                  key={key}
                  type="button"
                  onClick={() => setTab(key)}
                  className={[
                    "border-b-4 pb-3 transition-colors cursor-pointer",
                    active ? "border-white text-white" : "border-transparent text-white/75 hover:text-white",
                  ].join(" ")}
                >
                  {key}
                </button>
              );
            })}
          </div>
        </div>

        {tab === "personal" ? (
          <div>
            {/* Orange Streak Hero */}
            <div className="bg-[#FF9600] px-4 pb-5 pt-4 text-white sm:px-6 sm:pb-6">
              <div className="flex items-center justify-between">
                <h3 className="text-2xl font-black">
                  {streakDays} {streakDays === 1 ? "day" : "days"} streak
                </h3>
                <Flame className="h-10 w-10 fill-[#FFC800] text-white" />
              </div>
              <div className="mt-3 flex items-center gap-2 rounded-xl bg-black/15 px-3.5 py-2.5 text-xs font-bold text-white">
                <Flag className="h-4 w-4 shrink-0 text-[#FFC800]" />
                <span>
                  {streakDays >= 7
                    ? "You reached the 7-day Streak Society milestone!"
                    : `Reach your 7-day streak milestone (${Math.max(0, 7 - streakDays)} days to go)!`}
                </span>
              </div>
            </div>

            <div className="space-y-5 p-4 sm:space-y-6 sm:p-6">
              {/* Monthly Calendar matching frame 0:15 */}
              <section>
                <h4 className="mb-3 text-lg font-black text-[#3C3C3C] dark:text-[#F1F7FB]">
                  Calendar
                </h4>
                <div className="rounded-2xl border-2 border-[#E5E5E5] bg-white p-3 dark:border-[#37464F] dark:bg-[#1A2B32] sm:p-4">
                  <div className="mb-4 flex items-center justify-between">
                    <button
                      type="button"
                      onClick={() => setViewMonthOffset((m) => m - 1)}
                      className="rounded-lg p-1 text-[#AFAFAF] hover:bg-[#F0F0F0] dark:hover:bg-[#243741] cursor-pointer"
                      aria-label="Previous month"
                    >
                      <ChevronLeft className="h-5 w-5" />
                    </button>
                    <span className="text-sm font-black uppercase tracking-wider text-[#3C3C3C] dark:text-[#F1F7FB]">
                      {displayedMonth.monthLabel}
                    </span>
                    <button
                      type="button"
                      onClick={() => setViewMonthOffset((m) => m + 1)}
                      className="rounded-lg p-1 text-[#AFAFAF] hover:bg-[#F0F0F0] dark:hover:bg-[#243741] cursor-pointer"
                      aria-label="Next month"
                    >
                      <ChevronRight className="h-5 w-5" />
                    </button>
                  </div>

                  <div className="grid grid-cols-7 gap-y-2 text-center text-xs font-black text-[#AFAFAF]">
                    {WEEKDAY_HEADERS.map((d, i) => (
                      <span key={`${d}-${i}`}>{d}</span>
                    ))}
                    {Array.from({ length: displayedMonth.firstWeekday }).map((_, i) => (
                      <span key={`empty-${i}`} />
                    ))}
                    {Array.from({ length: displayedMonth.daysInMonth }).map((_, idx) => {
                      const dayNum = idx + 1;
                      const key = `${displayedMonth.year}-${displayedMonth.month}-${dayNum}`;
                      const isLit = activeDateKeys.has(key);
                      const isToday = key === todayKey;

                      return (
                        <div key={key} className="flex items-center justify-center">
                          <span
                            className={[
                              "flex h-7 w-7 items-center justify-center rounded-full text-xs font-extrabold sm:h-8 sm:w-8",
                              isLit
                                ? "bg-[#FF9600] text-white shadow-2xs"
                                : "text-[#777777] dark:text-[#AFAFAF]",
                              isToday && !isLit
                                ? "border-2 border-[#FF9600] text-[#FF9600]"
                                : isToday
                                  ? "ring-2 ring-white dark:ring-[#131F24]"
                                  : "",
                            ].join(" ")}
                          >
                            {dayNum}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </section>

              {/* Streak Goal Bar matching frame 0:19 */}
              <section>
                <h4 className="mb-3 text-lg font-black text-[#3C3C3C] dark:text-[#F1F7FB]">
                  Streak Goal
                </h4>
                <div className="flex items-center gap-2 rounded-2xl border-2 border-[#E5E5E5] bg-white p-4 dark:border-[#37464F] dark:bg-[#1A2B32]">
                  <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-[#FF9600] text-xs font-black text-white">
                    {Math.min(streakDays, 7)}
                  </span>
                  <div className="h-3.5 flex-1 overflow-hidden rounded-full bg-[#E5E5E5] dark:bg-[#2A3B44]">
                    <div
                      className="h-full rounded-full bg-[#FF9600] transition-all duration-500"
                      style={{ width: `${Math.max(8, goalPct)}%` }}
                    />
                  </div>
                  <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border-2 border-[#E5E5E5] text-xs font-black text-[#FF9600] dark:border-[#37464F]">
                    7
                  </span>
                </div>
              </section>

              {/* Streak Society matching frame 0:21 */}
              <section>
                <h4 className="mb-3 text-lg font-black text-[#3C3C3C] dark:text-[#F1F7FB]">
                  Streak Society
                </h4>
                <div className="flex items-center gap-3.5 rounded-2xl border-2 border-[#E5E5E5] bg-white p-4 dark:border-[#37464F] dark:bg-[#1A2B32]">
                  <span
                    className={[
                      "flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl",
                      streakDays >= 7
                        ? "bg-[#FFC800] text-white"
                        : "bg-[#EFEFEF] text-[#AFAFAF] dark:bg-[#2A3B44]",
                    ].join(" ")}
                  >
                    {streakDays >= 7 ? <Shield className="h-6 w-6" /> : <Lock className="h-5 w-5" />}
                  </span>
                  <p className="text-xs font-bold leading-snug text-[#777777] dark:text-[#AFAFAF]">
                    {streakDays >= 7
                      ? "Unlocked! You're a member of Streak Society."
                      : "Reach a 7 day streak to join the Streak Society and earn exclusive rewards."}
                  </p>
                </div>
              </section>
            </div>
          </div>
        ) : (
          /* Friends Tab matching frames 0:11-0:13 */
          <div className="flex flex-col items-center p-5 text-center sm:p-8">
            <DuoOwl mood="happy" size={124} />
            <h3 className="mt-4 text-lg font-black text-[#3C3C3C] dark:text-[#F1F7FB]">
              Start Friend Streaks to make daily progress together!
            </h3>
            <p className="mt-1.5 text-sm font-semibold text-[#777777] dark:text-[#AFAFAF]">
              Friend Streaks & social invites are mocked placeholders in this demo app.
            </p>
            <DuoButton
              variant="secondary"
              fullWidth
              className="mt-5"
              onClick={() => setFriendsNotice(true)}
            >
              <UserPlus className="h-4 w-4" />
              <span>Add Friends</span>
            </DuoButton>
            {friendsNotice && (
              <p className="animate-duo-pop mt-3 rounded-xl bg-[#DDF4FF] px-3 py-2 text-xs font-extrabold text-[#1899D6] dark:bg-[#1B333E] dark:text-[#78D7FF]">
                Social friend invites are mocked placeholders per assignment scope.
              </p>
            )}
          </div>
        )}
      </div>
    </div>,
    document.body,
  );
}
