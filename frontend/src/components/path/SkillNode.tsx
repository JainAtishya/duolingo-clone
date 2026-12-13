"use client";

/**
 * Interactive circular 3D disc node with SVG progress ring, floating START bubble,
 * and speech-bubble popover card matching frames 0:00–0:07 of the official UI recording.
 */

import Link from "next/link";
import { type CSSProperties, useState } from "react";
import {
  Check,
  Clock,
  Cloud,
  Coffee,
  Compass,
  Crown,
  Hand,
  Hash,
  Home,
  Lock,
  Music,
  Palette,
  ShoppingBag,
  Smile,
  Sparkles,
  Star,
  Sun,
  Train,
  Users,
  Utensils,
  type LucideIcon,
} from "lucide-react";
import type { SkillNode as SkillNodeType } from "@/types";
import { DuoButton } from "@/components/ui/DuoButton";

const SKILL_ICONS: Record<string, LucideIcon> = {
  wave: Hand,
  smile: Smile,
  sparkles: Sparkles,
  hash: Hash,
  coffee: Coffee,
  utensils: Utensils,
  shopping: ShoppingBag,
  compass: Compass,
  train: Train,
  clock: Clock,
  sun: Sun,
  music: Music,
  users: Users,
  home: Home,
  palette: Palette,
  cloud: Cloud,
};

const LIP_COLOR_MAP: Record<string, string> = {
  "#58CC02": "#46A302",
  "#CE82FF": "#A560E8",
  "#00CD9C": "#00A67E",
  "#1CB0F6": "#1899D6",
  "#FF9600": "#D97E00",
  "#FF5CA8": "#D93D86",
};

interface SkillNodeProps {
  skill: SkillNodeType;
  unitColor: string;
  offsetX: number;
  isCurrentFocus: boolean;
  isOpen: boolean;
  hearts: number;
  onToggle: () => void;
}

export function SkillNode({
  skill,
  unitColor,
  offsetX,
  isCurrentFocus,
  isOpen,
  hearts,
  onToggle,
}: SkillNodeProps) {
  const [shaking, setShaking] = useState(false);
  const Icon = SKILL_ICONS[skill.icon_name] ?? Star;

  const isCompleted = skill.status === "completed";
  const isLocked = skill.status === "locked";
  const lipColor = LIP_COLOR_MAP[unitColor] ?? "#46A302";

  const radius = 44;
  const circumference = 2 * Math.PI * radius;
  const progressRatio =
    skill.total_lessons > 0 ? skill.completed_lessons / skill.total_lessons : 0;
  const strokeDashoffset = circumference * (1 - progressRatio);

  const nextLesson =
    skill.lessons.find((lesson) => !lesson.is_completed && !lesson.is_locked) ??
    skill.lessons[0];

  function handleNodeClick() {
    if (isLocked) {
      setShaking(true);
      window.setTimeout(() => setShaking(false), 380);
    }
    onToggle();
  }

  const completedDisplayLesson = Math.min(
    skill.total_lessons,
    skill.completed_lessons + 1,
  );

  return (
    <div
      className="relative flex flex-col items-center"
      style={{ transform: `translateX(${offsetX}px)` }}
    >
      {/* Floating START pill matching frame 0:04 */}
      {isCurrentFocus && !isOpen && (
        <div className="animate-duo-float pointer-events-none relative z-10 -mb-2 rounded-xl border-2 border-[#E5E5E5] bg-white px-4 py-1.5 text-sm font-black uppercase tracking-wider text-[#58CC02] shadow-sm dark:border-[#37464F] dark:bg-[#1A2B32]">
          Start
          <span className="absolute -bottom-[7px] left-1/2 h-3 w-3 -translate-x-1/2 rotate-45 border-r-2 border-b-2 border-[#E5E5E5] bg-white dark:border-[#37464F] dark:bg-[#1A2B32]" />
        </div>
      )}

      {/* 3D Oval-Disc Node + Outer Progress Ring */}
      <div
        className={`relative flex h-[96px] w-[96px] items-center justify-center ${
          shaking ? "animate-duo-shake" : ""
        }`}
      >
        {!isLocked && !isCompleted && (
          <svg
            className="pointer-events-none absolute inset-0 h-full w-full -rotate-90"
            viewBox="0 0 104 104"
          >
            <circle
              cx="52"
              cy="52"
              r={radius}
              fill="none"
              strokeWidth="8"
              className="stroke-[#E5E5E5] dark:stroke-[#37464F]"
            />
            {progressRatio > 0 && (
              <circle
                cx="52"
                cy="52"
                r={radius}
                fill="none"
                strokeWidth="8"
                strokeLinecap="round"
                stroke={unitColor}
                strokeDasharray={circumference}
                strokeDashoffset={strokeDashoffset}
                className="transition-all duration-500"
              />
            )}
          </svg>
        )}

        <button
          type="button"
          title={skill.title}
          onClick={handleNodeClick}
          aria-expanded={isOpen}
          aria-label={`${skill.title} (${skill.status})`}
          style={
            isLocked
              ? undefined
              : {
                  backgroundColor: unitColor,
                  borderBottomColor: lipColor,
                }
          }
          className={[
            "relative flex h-[65px] w-[72px] items-center justify-center rounded-full border-b-[7px] transition-transform cursor-pointer active:translate-y-[3px] active:border-b-[3px]",
            isLocked
              ? "border-[#CECECE] bg-[#E5E5E5] text-[#AFAFAF] dark:border-[#24323A] dark:bg-[#2F414A] dark:text-[#637682]"
              : "text-white shadow-sm",
          ].join(" ")}
        >
          {!isLocked && (
            <span className="pointer-events-none absolute top-2 left-3.5 h-2 w-5 -rotate-12 rounded-full bg-white/25" />
          )}
          {isLocked ? (
            <Lock className="h-6 w-6 stroke-[2.5]" />
          ) : isCompleted ? (
            <Check className="h-8 w-8 stroke-[4]" />
          ) : isCurrentFocus ? (
            <Star className="h-8 w-8 fill-white stroke-white" />
          ) : (
            <Icon className="h-7 w-7 stroke-[2.5]" />
          )}
        </button>
      </div>

      {/* Speech-bubble Popover Card matching frame 0:06 */}
      {isOpen && (
        <div
          style={{ "--popover-shift": `${-offsetX}px` } as CSSProperties}
          className="relative z-20 mt-2 max-sm:[transform:translateX(var(--popover-shift))]"
        >
          <div
            style={!isLocked ? { backgroundColor: unitColor } : undefined}
            className={[
              "animate-duo-pop relative w-[min(300px,calc(100vw-2rem))] rounded-2xl p-4 text-left shadow-xl sm:w-[300px] sm:p-5",
              isLocked
                ? "border-2 border-[#E5E5E5] bg-white text-[#3C3C3C] dark:border-[#37464F] dark:bg-[#1A2B32] dark:text-[#F1F7FB]"
                : "text-white",
            ].join(" ")}
          >
            <span
              style={
                {
                  ...(!isLocked ? { backgroundColor: unitColor } : {}),
                  "--caret-offset": `${offsetX}px`,
                } as CSSProperties
              }
              className={[
                "absolute -top-2 left-1/2 h-4 w-4 -translate-x-1/2 rotate-45 max-sm:[left:calc(50%_+_var(--caret-offset))]",
                isLocked ? "border-t-2 border-l-2 border-[#E5E5E5] bg-white dark:border-[#37464F] dark:bg-[#1A2B32]" : "",
              ].join(" ")}
            />

          <div className="flex items-center justify-between gap-2">
            <p className="text-lg font-black leading-tight">{skill.title}</p>
            {skill.crowns > 0 && (
              <span className="inline-flex items-center gap-1 rounded-full bg-black/15 px-2 py-0.5 text-xs font-black text-[#FFE066]">
                <Crown className="h-3.5 w-3.5 fill-[#FFC800] text-[#FFC800]" />
                {skill.crowns}
              </span>
            )}
          </div>

          <p className="mt-1 text-sm font-bold opacity-90">
            {isLocked
              ? "Complete all levels above to unlock!"
              : isCompleted
                ? `Completed • ${skill.total_lessons}/${skill.total_lessons} lessons`
                : `Lesson ${completedDisplayLesson} of ${skill.total_lessons}`}
          </p>

          {isLocked ? (
            <button
              type="button"
              disabled
              className="mt-4 w-full cursor-not-allowed rounded-xl bg-black/5 px-4 py-3 text-center text-sm font-black uppercase tracking-wider text-[#AFAFAF] dark:bg-[#2F414A]/70 dark:text-[#637682]"
            >
              Locked
            </button>
          ) : (
            <>
              {hearts <= 0 ? (
                <Link href="/shop" className="mt-4 block">
                  <DuoButton variant="danger" fullWidth size="sm">
                    0 Hearts — Refill in Shop
                  </DuoButton>
                </Link>
              ) : (
                nextLesson && (
                  <Link
                    href={`/lesson/${nextLesson.id}`}
                    style={{ color: unitColor }}
                    className="mt-4 block w-full rounded-xl border-b-4 border-[#E5E5E5] bg-white px-4 py-3 text-center text-sm font-black uppercase tracking-wider transition-all hover:bg-[#F7F7F7] active:translate-y-[2px] active:border-b-2"
                  >
                    {isCompleted
                      ? `Practice +${Math.max(5, Math.floor(nextLesson.xp_reward / 2))} XP`
                      : `Start +${nextLesson.xp_reward} XP`}
                  </Link>
                )
              )}
            </>
          )}
          </div>
        </div>
      )}
    </div>
  );
}
