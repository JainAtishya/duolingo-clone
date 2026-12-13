"use client";

/**
 * Type-the-answer exercise with Duolingo textarea, language-aware accent chips,
 * optional hint toggle, and Enter-to-submit shortcut.
 */

import { useState } from "react";
import { Lightbulb, Volume2 } from "lucide-react";
import { speakPhrase } from "@/lib/sound";
import { DuoOwl } from "@/components/mascot/DuoOwl";
import type { AnswerValue, Exercise } from "@/types";

const FRENCH_ACCENTS = ["é", "è", "ê", "à", "ç", "ù", "î", "ô"];
const GERMAN_ACCENTS = ["ä", "ö", "ü", "ß"];

interface TypeAnswerExerciseProps {
  exercise: Exercise;
  languageCode: string;
  soundEnabled: boolean;
  selectedAnswer: AnswerValue | null;
  disabled: boolean;
  feedbackStatus?: "idle" | "checking" | "correct" | "incorrect";
  onChange: (value: string | null) => void;
  onSubmit: () => void;
}

export function TypeAnswerExercise({
  exercise,
  languageCode,
  soundEnabled,
  selectedAnswer,
  disabled,
  feedbackStatus = "idle",
  onChange,
  onSubmit,
}: TypeAnswerExerciseProps) {
  const owlMood =
    feedbackStatus === "correct"
      ? "celebrate"
      : feedbackStatus === "incorrect"
        ? "sad"
        : "idle";
  const [showHint, setShowHint] = useState(false);
  const textValue = typeof selectedAnswer === "string" ? selectedAnswer : "";
  const accents = languageCode.startsWith("de") ? GERMAN_ACCENTS : FRENCH_ACCENTS;

  function appendAccent(char: string) {
    if (disabled) return;
    onChange(`${textValue}${char}`);
  }

  return (
    <div className="flex flex-col gap-5">
      <h1 className="text-xl font-black text-[#3C3C3C] dark:text-[#F1F7FB] sm:text-[28px]">
        {exercise.instruction}
      </h1>

      <div className="flex items-center gap-3 sm:gap-4">
        <DuoOwl mood={owlMood} size={78} className="shrink-0" />
        <div className="relative flex min-w-0 flex-1 items-center gap-2.5 rounded-2xl border-2 border-[#E5E5E5] bg-white px-3.5 py-3 dark:border-[#37464F] dark:bg-[#1A2B32] sm:gap-3 sm:px-4">
          <span className="absolute top-1/2 -left-[9px] h-3.5 w-3.5 -translate-y-1/2 rotate-45 border-b-2 border-l-2 border-[#E5E5E5] bg-white dark:border-[#37464F] dark:bg-[#1A2B32]" />
          {disabled && exercise.audio_text && (
            <button
              type="button"
              onClick={() => speakPhrase(exercise.audio_text!, languageCode, soundEnabled)}
              aria-label="Listen to phrase"
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-[#1CB0F6] hover:bg-[#DDF4FF] dark:hover:bg-[#213844] cursor-pointer"
            >
              <Volume2 className="h-5 w-5 stroke-[2.5]" />
            </button>
          )}
          <span className="min-w-0 break-words text-base font-extrabold text-[#3C3C3C] dark:text-[#F1F7FB] sm:text-lg">
            {exercise.prompt}
          </span>
        </div>
      </div>

      <textarea
        rows={3}
        autoFocus
        disabled={disabled}
        value={textValue}
        placeholder={exercise.payload.placeholder ?? "Type your translation..."}
        onChange={(event) => {
          const val = event.target.value;
          onChange(val.trim().length > 0 ? val : null);
        }}
        onKeyDown={(event) => {
          if (event.key === "Enter" && !event.shiftKey) {
            event.preventDefault();
            if (!disabled && textValue.trim().length > 0) {
              onSubmit();
            }
          }
        }}
        className="w-full resize-none rounded-2xl border-2 border-[#E5E5E5] bg-[#F7F7F7] p-4 text-lg font-bold text-[#3C3C3C] outline-none transition-colors placeholder:text-[#AFAFAF] focus:border-[#1CB0F6] focus:bg-white dark:border-[#37464F] dark:bg-[#1A2B32] dark:text-[#F1F7FB] dark:focus:border-[#1CB0F6]"
      />

      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap gap-1.5">
          {accents.map((char) => (
            <button
              key={char}
              type="button"
              disabled={disabled}
              onClick={() => appendAccent(char)}
              className="rounded-xl border-2 border-[#E5E5E5] border-b-4 bg-white px-2.5 py-1 text-sm font-extrabold text-[#3C3C3C] hover:bg-[#F7F7F7] active:translate-y-[2px] active:border-b-2 dark:border-[#37464F] dark:bg-[#1A2B32] dark:text-[#F1F7FB] cursor-pointer"
            >
              {char}
            </button>
          ))}
        </div>

        {exercise.hint && (
          <button
            type="button"
            onClick={() => setShowHint((prev) => !prev)}
            className="inline-flex items-center gap-1.5 text-xs font-extrabold text-[#1CB0F6] hover:underline cursor-pointer"
          >
            <Lightbulb className="h-4 w-4 text-[#FFC800]" />
            {showHint ? exercise.hint : "Show hint"}
          </button>
        )}
      </div>
    </div>
  );
}
