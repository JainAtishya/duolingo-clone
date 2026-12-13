"use client";

/**
 * Multiple-choice exercise with Duolingo tactile 3D choice cards, audio button,
 * and 1-4 keyboard selection shortcuts.
 */

import { useEffect, useMemo } from "react";
import { Volume2 } from "lucide-react";
import { speakPhrase } from "@/lib/sound";
import { DuoOwl } from "@/components/mascot/DuoOwl";
import type { AnswerValue, Exercise } from "@/types";

interface MultipleChoiceExerciseProps {
  exercise: Exercise;
  languageCode: string;
  soundEnabled: boolean;
  selectedAnswer: AnswerValue | null;
  disabled: boolean;
  feedbackStatus?: "idle" | "checking" | "correct" | "incorrect";
  onSelect: (answer: string) => void;
}

export function MultipleChoiceExercise({
  exercise,
  languageCode,
  soundEnabled,
  selectedAnswer,
  disabled,
  feedbackStatus = "idle",
  onSelect,
}: MultipleChoiceExerciseProps) {
  const owlMood =
    feedbackStatus === "correct"
      ? "celebrate"
      : feedbackStatus === "incorrect"
        ? "sad"
        : "idle";
  const choices = useMemo(
    () => exercise.payload.choices ?? [],
    [exercise.payload.choices],
  );

  useEffect(() => {
    if (disabled) return;
    const handleKey = (event: KeyboardEvent) => {
      const idx = Number(event.key) - 1;
      if (idx >= 0 && idx < choices.length) {
        onSelect(choices[idx]);
      }
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [choices, disabled, onSelect]);

  return (
    <div className="flex flex-col gap-6">
      <h1 className="text-xl font-black text-[#3C3C3C] dark:text-[#F1F7FB] sm:text-[28px]">
        {exercise.instruction}
      </h1>

      <div className="flex items-center gap-3 sm:gap-4">
        <DuoOwl mood={owlMood} size={76} className="shrink-0" />
        <div className="relative flex min-w-0 flex-1 items-center gap-2.5 rounded-2xl border-2 border-[#E5E5E5] bg-white px-3.5 py-3 dark:border-[#37464F] dark:bg-[#1A2B32] sm:gap-3 sm:px-4">
          <span className="absolute top-1/2 -left-[9px] h-3.5 w-3.5 -translate-y-1/2 rotate-45 border-b-2 border-l-2 border-[#E5E5E5] bg-white dark:border-[#37464F] dark:bg-[#1A2B32]" />
          {exercise.audio_text && (
            <button
              type="button"
              onClick={() => speakPhrase(exercise.audio_text!, languageCode, soundEnabled)}
              aria-label="Listen to phrase"
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border-2 border-[#E5E5E5] border-b-4 bg-[#1CB0F6] text-white transition-all hover:bg-[#2CC0FF] active:translate-y-[2px] active:border-b-2 dark:border-[#1899D6] cursor-pointer"
            >
              <Volume2 className="h-5 w-5 stroke-[2.5]" />
            </button>
          )}
          <p className="min-w-0 break-words text-lg font-extrabold text-[#3C3C3C] dark:text-[#F1F7FB] sm:text-xl">
            {exercise.prompt}
          </p>
        </div>
      </div>

      <div className="grid gap-3">
        {choices.map((choice, index) => {
          const isSelected = selectedAnswer === choice;
          return (
            <button
              key={choice}
              type="button"
              disabled={disabled}
              onClick={() => onSelect(choice)}
              className={[
                "flex items-center gap-4 rounded-2xl border-2 border-b-4 px-4 py-3.5 text-left text-base font-extrabold transition-all select-none",
                disabled ? "cursor-default" : "cursor-pointer active:translate-y-[2px] active:border-b-2",
                isSelected
                  ? "border-[#84D8FF] bg-[#DDF4FF] text-[#1899D6] dark:border-[#1CB0F6] dark:bg-[#1B333E] dark:text-[#78D7FF]"
                  : "border-[#E5E5E5] bg-white text-[#3C3C3C] hover:bg-[#F7F7F7] dark:border-[#37464F] dark:bg-[#1A2B32] dark:text-[#F1F7FB] dark:hover:bg-[#213640]",
              ].join(" ")}
            >
              <span
                className={[
                  "flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border-2 text-xs font-black",
                  isSelected
                    ? "border-[#84D8FF] text-[#1CB0F6] dark:border-[#1CB0F6]"
                    : "border-[#E5E5E5] text-[#AFAFAF] dark:border-[#37464F] dark:text-[#7F919B]",
                ].join(" ")}
              >
                {index + 1}
              </span>
              <span>{choice}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
