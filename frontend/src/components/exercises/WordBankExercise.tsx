"use client";

/**
 * Tap-the-words translation exercise with speech bubble prompt, answer tray,
 * and index-based bank tracking so duplicate words behave independently.
 */

import { useState } from "react";
import { speakPhrase } from "@/lib/sound";
import { DuoOwl } from "@/components/mascot/DuoOwl";
import type { Exercise } from "@/types";

interface WordBankExerciseProps {
  exercise: Exercise;
  languageCode: string;
  soundEnabled: boolean;
  disabled: boolean;
  feedbackStatus?: "idle" | "checking" | "correct" | "incorrect";
  onSelect: (words: string[] | null) => void;
}

export function WordBankExercise({
  exercise,
  languageCode,
  soundEnabled,
  disabled,
  feedbackStatus = "idle",
  onSelect,
}: WordBankExerciseProps) {
  const owlMood =
    feedbackStatus === "correct"
      ? "celebrate"
      : feedbackStatus === "incorrect"
        ? "sad"
        : "happy";
  const words = exercise.payload.words ?? [];
  // Track bank positions by index rather than word text so duplicate words work cleanly.
  const [pickedIndices, setPickedIndices] = useState<number[]>([]);

  function updatePicked(nextIndices: number[]) {
    setPickedIndices(nextIndices);
    onSelect(nextIndices.length > 0 ? nextIndices.map((idx) => words[idx]) : null);
  }

  function handleAddWord(index: number) {
    if (disabled || pickedIndices.includes(index)) return;
    speakPhrase(words[index], languageCode, soundEnabled);
    updatePicked([...pickedIndices, index]);
  }

  function handleRemoveWord(trayPosition: number) {
    if (disabled) return;
    updatePicked(pickedIndices.filter((_, pos) => pos !== trayPosition));
  }

  return (
    <div className="flex flex-col gap-6">
      <h1 className="text-2xl font-black text-[#3C3C3C] dark:text-[#F1F7FB] sm:text-[28px]">
        {exercise.instruction}
      </h1>

      {/* Owl + Speech Bubble */}
      <div className="flex items-center gap-3 sm:gap-4">
        <DuoOwl mood={owlMood} size={84} className="shrink-0 max-sm:scale-90" />
        <div className="relative flex min-w-0 flex-1 items-center gap-3 rounded-2xl border-2 border-[#E5E5E5] bg-white px-3.5 py-3 dark:border-[#37464F] dark:bg-[#1A2B32] sm:px-4">
          <span className="absolute top-1/2 -left-[9px] h-3.5 w-3.5 -translate-y-1/2 rotate-45 border-b-2 border-l-2 border-[#E5E5E5] bg-white dark:border-[#37464F] dark:bg-[#1A2B32]" />
          <span className="min-w-0 break-words text-base font-extrabold text-[#3C3C3C] dark:text-[#F1F7FB] sm:text-lg">
            {exercise.prompt}
          </span>
        </div>
      </div>

      {/* Selected Word Answer Tray */}
      <div className="min-h-[82px] rounded-2xl border-y-2 border-[#E5E5E5] bg-[#FAFAFA] px-3 py-3 dark:border-[#37464F] dark:bg-[#16242A]">
        <div className="flex flex-wrap gap-2">
          {pickedIndices.length === 0 ? (
            <span className="py-2 text-sm font-bold text-[#AFAFAF]">
              Tap the words below to build your answer...
            </span>
          ) : (
            pickedIndices.map((bankIdx, pos) => (
              <button
                key={`${bankIdx}-${pos}`}
                type="button"
                disabled={disabled}
                onClick={() => handleRemoveWord(pos)}
                className="animate-duo-pop rounded-xl border-2 border-[#E5E5E5] border-b-4 bg-white px-3.5 py-2 text-base font-extrabold text-[#3C3C3C] transition-all hover:bg-[#F7F7F7] active:translate-y-[2px] active:border-b-2 dark:border-[#37464F] dark:bg-[#1A2B32] dark:text-[#F1F7FB] cursor-pointer"
              >
                {words[bankIdx]}
              </button>
            ))
          )}
        </div>
      </div>

      {/* Word Bank Pool */}
      <div className="flex flex-wrap justify-center gap-2.5 pt-2">
        {words.map((word, index) => {
          const isUsed = pickedIndices.includes(index);
          return (
            <button
              key={`${word}-${index}`}
              type="button"
              disabled={disabled || isUsed}
              onClick={() => handleAddWord(index)}
              className={[
                "rounded-xl border-2 border-b-4 px-3.5 py-2 text-base font-extrabold transition-all select-none",
                isUsed
                  ? "border-transparent bg-[#E5E5E5] text-transparent dark:bg-[#263740] cursor-default"
                  : "border-[#E5E5E5] bg-white text-[#3C3C3C] hover:bg-[#F7F7F7] active:translate-y-[2px] active:border-b-2 dark:border-[#37464F] dark:bg-[#1A2B32] dark:text-[#F1F7FB] cursor-pointer",
              ].join(" ")}
            >
              {word}
            </button>
          );
        })}
      </div>
    </div>
  );
}
