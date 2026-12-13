"use client";

/**
 * Fill-in-the-blank exercise splitting prompt text around "____" into an inline slot
 * that dynamically fills when a choice chip or 1-4 shortcut is selected.
 */

import { useCallback, useEffect, useMemo } from "react";
import { Lightbulb, Volume2 } from "lucide-react";
import { speakPhrase } from "@/lib/sound";
import { DuoOwl } from "@/components/mascot/DuoOwl";
import type { AnswerValue, Exercise } from "@/types";

interface FillBlankExerciseProps {
  exercise: Exercise;
  languageCode: string;
  soundEnabled: boolean;
  selectedAnswer: AnswerValue | null;
  disabled: boolean;
  feedbackStatus?: "idle" | "checking" | "correct" | "incorrect";
  onSelect: (answer: string) => void;
}

export function FillBlankExercise({
  exercise,
  languageCode,
  soundEnabled,
  selectedAnswer,
  disabled,
  feedbackStatus = "idle",
  onSelect,
}: FillBlankExerciseProps) {
  const owlMood =
    feedbackStatus === "correct"
      ? "celebrate"
      : feedbackStatus === "incorrect"
        ? "sad"
        : "happy";
  const choices = useMemo(
    () => exercise.payload.choices ?? [],
    [exercise.payload.choices],
  );
  const selectedText = typeof selectedAnswer === "string" ? selectedAnswer : null;
  const parts = exercise.prompt.split("____");

  const handleSelectChoice = useCallback(
    (choice: string) => {
      speakPhrase(choice, languageCode, soundEnabled);
      onSelect(choice);
    },
    [languageCode, soundEnabled, onSelect],
  );

  useEffect(() => {
    if (disabled) return;
    const handleKey = (event: KeyboardEvent) => {
      const idx = Number(event.key) - 1;
      if (idx >= 0 && idx < choices.length) {
        handleSelectChoice(choices[idx]);
      }
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [choices, disabled, handleSelectChoice]);

  return (
    <div className="flex flex-col gap-6">
      <h1 className="text-xl font-black text-[#3C3C3C] dark:text-[#F1F7FB] sm:text-[28px]">
        {exercise.instruction}
      </h1>

      <div className="flex items-center gap-3 sm:gap-4">
        <DuoOwl mood={owlMood} size={76} className="shrink-0" />
        <div className="relative flex min-w-0 flex-1 items-center gap-3 rounded-2xl border-2 border-[#E5E5E5] bg-white p-3.5 dark:border-[#37464F] dark:bg-[#1A2B32] sm:gap-4 sm:p-5">
          <span className="absolute top-1/2 -left-[9px] h-3.5 w-3.5 -translate-y-1/2 rotate-45 border-b-2 border-l-2 border-[#E5E5E5] bg-white dark:border-[#37464F] dark:bg-[#1A2B32]" />
          {disabled && exercise.audio_text && (
            <button
              type="button"
              onClick={() => speakPhrase(exercise.audio_text!, languageCode, soundEnabled)}
              aria-label="Listen to sentence"
              className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border-2 border-[#E5E5E5] border-b-4 bg-[#1CB0F6] text-white transition-all hover:bg-[#2CC0FF] active:translate-y-[2px] active:border-b-2 dark:border-[#1899D6] cursor-pointer"
            >
              <Volume2 className="h-5 w-5 stroke-[2.5]" />
            </button>
          )}

          <p className="min-w-0 break-words text-lg font-extrabold leading-relaxed text-[#3C3C3C] dark:text-[#F1F7FB] sm:text-xl">
            {parts[0]}
            <span
              className={[
                "mx-1.5 inline-flex min-w-[92px] items-center justify-center rounded-xl border-b-2 px-3 py-0.5 text-center transition-all",
                selectedText
                  ? "animate-duo-pop border-[#1CB0F6] bg-[#DDF4FF] text-[#1899D6] dark:bg-[#1B333E] dark:text-[#78D7FF]"
                  : "border-[#AFAFAF] bg-[#F7F7F7] text-transparent dark:border-[#5B6F7A] dark:bg-[#22343D]",
              ].join(" ")}
            >
              {selectedText ?? "blank"}
            </span>
            {parts[1] ?? ""}
          </p>
        </div>
      </div>

      {exercise.hint && (
        <p className="inline-flex items-center gap-1.5 text-xs font-bold text-[#777777] dark:text-[#AFAFAF]">
          <Lightbulb className="h-4 w-4 text-[#FFC800]" />
          Hint: {exercise.hint}
        </p>
      )}

      <div className="flex flex-wrap justify-center gap-3 pt-2">
        {choices.map((choice, idx) => {
          const isSelected = selectedText === choice;
          return (
            <button
              key={choice}
              type="button"
              disabled={disabled}
              onClick={() => handleSelectChoice(choice)}
              className={[
                "flex items-center gap-2.5 rounded-2xl border-2 border-b-4 px-5 py-3 text-base font-extrabold transition-all select-none",
                disabled ? "cursor-default" : "cursor-pointer active:translate-y-[2px] active:border-b-2",
                isSelected
                  ? "border-[#84D8FF] bg-[#DDF4FF] text-[#1899D6] dark:border-[#1CB0F6] dark:bg-[#1B333E] dark:text-[#78D7FF]"
                  : "border-[#E5E5E5] bg-white text-[#3C3C3C] hover:bg-[#F7F7F7] dark:border-[#37464F] dark:bg-[#1A2B32] dark:text-[#F1F7FB] dark:hover:bg-[#22353E]",
              ].join(" ")}
            >
              <span className="text-xs font-black text-[#AFAFAF]">{idx + 1}</span>
              <span>{choice}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
