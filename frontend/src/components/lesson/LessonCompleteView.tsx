"use client";

/**
 * Two-step celebratory end-of-lesson summary matching frames 2:11-2:28 of the reference video:
 * Step 1 rolls up XP, accuracy, and gems alongside cheering Duo and unlocked badges;
 * Step 2 celebrates the learner's daily streak with Duo beside an animated campfire.
 */

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { Award, Check, Flame, Gem, Target, Zap } from "lucide-react";
import type { LessonCompleteResponse } from "@/types";
import { DuoButton } from "@/components/ui/DuoButton";
import { DuoOwl } from "@/components/mascot/DuoOwl";

interface LessonCompleteViewProps {
  result: LessonCompleteResponse;
}

const WEEKDAY_LETTERS = ["S", "M", "T", "W", "T", "F", "S"];

export function LessonCompleteView({ result }: LessonCompleteViewProps) {
  const router = useRouter();
  const [step, setStep] = useState<"stats" | "streak">("stats");
  const [xpDisplay, setXpDisplay] = useState(0);
  const [accDisplay, setAccDisplay] = useState(0);
  const [gemsDisplay, setGemsDisplay] = useState(0);

  // Smooth count-up roll for stat tiles matching frames 2:11-2:14.
  useEffect(() => {
    const start = performance.now();
    const duration = 520;
    let rafId = 0;

    const tick = (now: number) => {
      const progress = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - progress, 3);
      setXpDisplay(Math.round(result.xp_earned * eased));
      setAccDisplay(Math.round(result.accuracy * eased));
      setGemsDisplay(Math.round(result.gems_earned * eased));
      if (progress < 1) {
        rafId = window.requestAnimationFrame(tick);
      }
    };

    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, [result.xp_earned, result.accuracy, result.gems_earned]);

  const headline =
    result.accuracy === 100
      ? "Perfect lesson!"
      : result.accuracy >= 85
        ? "Lesson complete!"
        : "Practice complete!";

  const accuracyLabel =
    result.accuracy === 100
      ? "Perfect"
      : result.accuracy >= 80
        ? "Great!"
        : "Accuracy";

  const weekSlots = useMemo(() => {
    const todayIndex = new Date().getDay();
    const activeCount = Math.min(7, Math.max(1, result.streak_days));
    return Array.from({ length: 7 }, (_, slot) => {
      const weekdayIdx = (todayIndex - (6 - slot) + 7) % 7;
      const isToday = slot === 6;
      const isLit = slot >= 7 - activeCount;
      return {
        key: `${slot}-${weekdayIdx}`,
        label: WEEKDAY_LETTERS[weekdayIdx],
        isToday,
        isLit,
      };
    });
  }, [result.streak_days]);

  const goalPct = Math.min(
    100,
    Math.round((result.daily_xp_today / Math.max(1, result.daily_xp_goal)) * 100),
  );

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== "Enter") return;
      event.preventDefault();
      if (step === "stats") {
        setStep("streak");
      } else {
        router.push("/");
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [step, router]);

  return (
    <div className="flex min-h-screen flex-col justify-between bg-white text-[#3C3C3C] dark:bg-[#131F24] dark:text-[#F1F7FB]">
      {step === "stats" ? (
        <div className="mx-auto flex w-full max-w-[540px] flex-1 flex-col items-center justify-center px-4 py-8 text-center sm:px-6 sm:py-10">
          <DuoOwl mood="celebrate" spinLoop size={150} />

          <h1 className="animate-duo-pop mt-4 text-2xl font-black text-[#FFC800] sm:text-3xl">
            {headline}
          </h1>
          <p className="mt-1 text-sm font-bold text-[#777777] dark:text-[#AFAFAF] sm:text-base">
            Keep your momentum going—every completed lesson builds fluency!
          </p>

          {/* Signature 3-card stat summary with animated roll-up counters */}
          <div className="mt-7 grid w-full grid-cols-3 gap-2 sm:gap-3">
            <div className="animate-duo-pop rounded-2xl border-2 border-[#FFC800] bg-[#FFC800] p-1">
              <p className="py-1 text-[10px] font-black uppercase tracking-wider text-white sm:text-[11px]">
                Total XP
              </p>
              <div className="flex items-center justify-center gap-1 rounded-xl bg-white py-2.5 text-base font-black text-[#FF9600] dark:bg-[#1A2B32] sm:gap-1.5 sm:py-3 sm:text-xl">
                <Zap className="h-4 w-4 shrink-0 fill-[#FFC800] text-[#FF9600] sm:h-5 sm:w-5" />
                <span>+{xpDisplay}</span>
              </div>
            </div>

            <div className="animate-duo-pop rounded-2xl border-2 border-[#58CC02] bg-[#58CC02] p-1">
              <p className="py-1 text-[10px] font-black uppercase tracking-wider text-white sm:text-[11px]">
                {accuracyLabel}
              </p>
              <div className="flex items-center justify-center gap-1 rounded-xl bg-white py-2.5 text-base font-black text-[#58CC02] dark:bg-[#1A2B32] sm:gap-1.5 sm:py-3 sm:text-xl">
                <Target className="h-4 w-4 shrink-0 text-[#58CC02] sm:h-5 sm:w-5" />
                <span>{accDisplay}%</span>
              </div>
            </div>

            <div className="animate-duo-pop rounded-2xl border-2 border-[#1CB0F6] bg-[#1CB0F6] p-1">
              <p className="py-1 text-[10px] font-black uppercase tracking-wider text-white sm:text-[11px]">
                Gems
              </p>
              <div className="flex items-center justify-center gap-1 rounded-xl bg-white py-2.5 text-base font-black text-[#1CB0F6] dark:bg-[#1A2B32] sm:gap-1.5 sm:py-3 sm:text-xl">
                <Gem className="h-4 w-4 shrink-0 fill-[#1CB0F6] text-[#1899D6] sm:h-5 sm:w-5" />
                <span>+{gemsDisplay}</span>
              </div>
            </div>
          </div>

          {/* Newly Unlocked Achievements */}
          {result.newly_unlocked_achievements.length > 0 && (
            <div className="mt-6 w-full space-y-2 text-left">
              <p className="text-xs font-black uppercase tracking-wider text-[#FFC800]">
                New Achievement Unlocked!
              </p>
              {result.newly_unlocked_achievements.map((ach) => (
                <div
                  key={ach.id}
                  className="animate-duo-pop flex items-center gap-3 rounded-2xl border-2 border-[#FFC800] bg-[#FFF8DB] px-4 py-3 dark:bg-[#2A2616]"
                >
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#FFC800] text-white">
                    <Award className="h-5 w-5" />
                  </div>
                  <div>
                    <p className="text-sm font-black text-[#3C3C3C] dark:text-[#F1F7FB]">
                      {ach.title}
                    </p>
                    <p className="text-xs font-bold text-[#777777] dark:text-[#AFAFAF]">
                      {ach.description}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      ) : (
        <div className="mx-auto flex w-full max-w-[520px] flex-1 flex-col items-center justify-center px-4 py-8 text-center sm:px-6 sm:py-10">
          {/* Duo + Campfire scene matching frame 2:25 */}
          <div className="animate-duo-pop flex items-end justify-center gap-3">
            <DuoOwl mood="happy" size={118} />
            <div className="relative mb-1 flex flex-col items-center">
              <div className="animate-duo-campfire">
                <Flame className="h-16 w-16 fill-[#FF9600] text-[#FF4B4B]" />
              </div>
              <div className="-mt-2 flex gap-1">
                <span className="h-2.5 w-11 -rotate-6 rounded-full bg-[#8B5E3C]" />
                <span className="h-2.5 w-11 -ml-8 rotate-6 rounded-full bg-[#6F472B]" />
              </div>
            </div>
          </div>

          <h1 className="animate-duo-pop mt-5 text-4xl font-black text-[#FF9600]">
            {result.streak_days} {result.streak_days === 1 ? "day" : "days"}
          </h1>
          <p className="mt-1 text-lg font-black text-[#3C3C3C] dark:text-[#F1F7FB]">
            {result.streak_days <= 1
              ? "You started a streak!"
              : "Day streak! Keep the fire burning!"}
          </p>

          {/* 7-day calendar strip ending on Today */}
          <div className="mt-7 w-full rounded-2xl border-2 border-[#E5E5E5] bg-white p-3.5 dark:border-[#37464F] dark:bg-[#1A2B32] sm:p-5">
            <div className="grid grid-cols-7 gap-1 sm:gap-2">
              {weekSlots.map((slot) => (
                <div key={slot.key} className="flex flex-col items-center gap-2">
                  <span
                    className={[
                      "text-xs font-black uppercase",
                      slot.isToday
                        ? "text-[#FF9600]"
                        : "text-[#AFAFAF] dark:text-[#7F919B]",
                    ].join(" ")}
                  >
                    {slot.label}
                  </span>
                  <div
                    className={[
                      "flex h-8 w-8 items-center justify-center rounded-full transition-all sm:h-10 sm:w-10",
                      slot.isLit
                        ? "bg-[#FF9600] text-white shadow-xs"
                        : "bg-[#E5E5E5] text-transparent dark:bg-[#2A3B44]",
                      slot.isToday ? "ring-4 ring-[#FFE0A6] dark:ring-[#573E14]" : "",
                    ].join(" ")}
                  >
                    {slot.isLit && <Check className="h-5 w-5 stroke-[3]" />}
                  </div>
                </div>
              ))}
            </div>

            <div className="mt-5 border-t border-[#E5E5E5] pt-4 text-left dark:border-[#37464F]">
              <div className="flex items-center justify-between text-xs font-black uppercase tracking-wider">
                <span className="text-[#777777] dark:text-[#AFAFAF]">Daily XP Goal</span>
                <span className="text-[#FF9600]">
                  {result.daily_xp_today} / {result.daily_xp_goal} XP
                </span>
              </div>
              <div className="mt-2 h-3.5 w-full overflow-hidden rounded-full bg-[#E5E5E5] dark:bg-[#2A3B44]">
                <div
                  className="h-full rounded-full bg-[#FFC800] transition-all duration-500"
                  style={{ width: `${Math.max(4, goalPct)}%` }}
                />
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Bottom Bar */}
      <footer className="border-t-2 border-[#E5E5E5] bg-white px-6 py-5 dark:border-[#37464F] dark:bg-[#131F24]">
        <div className="mx-auto flex max-w-[960px] justify-end">
          {step === "stats" ? (
            <DuoButton
              variant="primary"
              size="lg"
              onClick={() => setStep("streak")}
              className="w-full sm:min-w-[180px] sm:w-auto"
            >
              Continue
            </DuoButton>
          ) : (
            <DuoButton
              variant="primary"
              size="lg"
              onClick={() => router.push("/")}
              className="w-full sm:min-w-[180px] sm:w-auto"
            >
              Continue
            </DuoButton>
          )}
        </div>
      </footer>
    </div>
  );
}
