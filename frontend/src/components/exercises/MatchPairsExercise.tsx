"use client";

/**
 * Interactive two-column pair matching exercise styled after frame 0:09 of the reference video.
 * Grades each tapped pair live via FastAPI and supports 1-8 keyboard shortcuts.
 */

import { useCallback, useEffect, useMemo, useState } from "react";
import { speakPhrase } from "@/lib/sound";
import type { Exercise } from "@/types";

interface MatchPairsExerciseProps {
  exercise: Exercise;
  languageCode: string;
  soundEnabled: boolean;
  disabled: boolean;
  onCheckPair: (left: string, right: string) => Promise<boolean>;
  onAllMatched: (hadMistake: boolean) => void;
}

export function MatchPairsExercise({
  exercise,
  languageCode,
  soundEnabled,
  disabled,
  onCheckPair,
  onAllMatched,
}: MatchPairsExerciseProps) {
  const leftItems = useMemo(
    () => exercise.payload.left_items ?? [],
    [exercise.payload.left_items],
  );
  const rightItems = useMemo(
    () => exercise.payload.right_items ?? [],
    [exercise.payload.right_items],
  );

  const [selectedLeft, setSelectedLeft] = useState<string | null>(null);
  const [selectedRight, setSelectedRight] = useState<string | null>(null);
  const [matchedLeft, setMatchedLeft] = useState<string[]>([]);
  const [matchedRight, setMatchedRight] = useState<string[]>([]);
  const [flashPair, setFlashPair] = useState<{
    left: string;
    right: string;
    kind: "correct" | "wrong";
  } | null>(null);
  const [hadMistake, setHadMistake] = useState(false);
  const [busy, setBusy] = useState(false);

  const evaluatePair = useCallback(
    async (left: string, right: string) => {
      setBusy(true);
      try {
        const ok = await onCheckPair(left, right);
        if (ok) {
          setFlashPair({ left, right, kind: "correct" });
          const nextMatchedLeft = [...matchedLeft, left];
          const nextMatchedRight = [...matchedRight, right];

          window.setTimeout(() => {
            setMatchedLeft(nextMatchedLeft);
            setMatchedRight(nextMatchedRight);
            setSelectedLeft(null);
            setSelectedRight(null);
            setFlashPair(null);
            setBusy(false);

            if (nextMatchedLeft.length === leftItems.length) {
              onAllMatched(hadMistake);
            }
          }, 260);
        } else {
          setHadMistake(true);
          setFlashPair({ left, right, kind: "wrong" });
          window.setTimeout(() => {
            setSelectedLeft(null);
            setSelectedRight(null);
            setFlashPair(null);
            setBusy(false);
          }, 420);
        }
      } catch {
        setSelectedLeft(null);
        setSelectedRight(null);
        setBusy(false);
      }
    },
    [onCheckPair, matchedLeft, matchedRight, leftItems.length, hadMistake, onAllMatched],
  );

  const tapLeft = useCallback(
    (item: string) => {
      if (disabled || busy || matchedLeft.includes(item)) return;
      speakPhrase(item, languageCode, soundEnabled);
      if (selectedLeft === item) {
        setSelectedLeft(null);
        return;
      }
      setSelectedLeft(item);
      if (selectedRight) {
        void evaluatePair(item, selectedRight);
      }
    },
    [disabled, busy, matchedLeft, selectedLeft, selectedRight, evaluatePair, languageCode, soundEnabled],
  );

  const tapRight = useCallback(
    (item: string) => {
      if (disabled || busy || matchedRight.includes(item)) return;
      if (selectedRight === item) {
        setSelectedRight(null);
        return;
      }
      setSelectedRight(item);
      if (selectedLeft) {
        void evaluatePair(selectedLeft, item);
      }
    },
    [disabled, busy, matchedRight, selectedRight, selectedLeft, evaluatePair],
  );

  useEffect(() => {
    if (disabled) return;
    const handleKey = (event: KeyboardEvent) => {
      const num = Number(event.key);
      if (Number.isNaN(num) || num < 1) return;
      if (num <= leftItems.length) {
        tapLeft(leftItems[num - 1]);
      } else {
        const rightIdx = num - leftItems.length - 1;
        if (rightIdx >= 0 && rightIdx < rightItems.length) {
          tapRight(rightItems[rightIdx]);
        }
      }
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [disabled, leftItems, rightItems, tapLeft, tapRight]);

  function getCardStyle(
    side: "left" | "right",
    item: string,
    isMatched: boolean,
    isSelected: boolean,
  ): string {
    const isFlashing =
      flashPair && (side === "left" ? flashPair.left === item : flashPair.right === item);

    if (isFlashing && flashPair.kind === "correct") {
      return "border-[#58CC02] bg-[#D7FFB8] text-[#46A302]";
    }
    if (isFlashing && flashPair.kind === "wrong") {
      return "animate-duo-shake border-[#FF4B4B] bg-[#FFDFE0] text-[#EA2B2B]";
    }
    if (isMatched) {
      return "border-[#E5E5E5] bg-[#F7F7F7] text-[#AFAFAF] opacity-55 dark:border-[#2C3A42] dark:bg-[#162228] dark:text-[#5B6F7A] cursor-default";
    }
    if (isSelected) {
      return "border-[#84D8FF] bg-[#DDF4FF] text-[#1899D6] dark:border-[#1CB0F6] dark:bg-[#1B333E] dark:text-[#78D7FF] cursor-pointer";
    }
    return "border-[#E5E5E5] bg-white text-[#3C3C3C] hover:bg-[#F7F7F7] active:translate-y-[2px] active:border-b-2 dark:border-[#37464F] dark:bg-[#1A2B32] dark:text-[#F1F7FB] dark:hover:bg-[#22353E] cursor-pointer";
  }

  return (
    <div className="flex flex-col gap-6">
      <h1 className="text-2xl font-black text-[#3C3C3C] dark:text-[#F1F7FB] sm:text-[28px]">
        {exercise.instruction}
      </h1>

      <div className="grid grid-cols-2 gap-4 sm:gap-6">
        <div className="flex flex-col gap-3">
          {leftItems.map((item, idx) => {
            const isMatched = matchedLeft.includes(item);
            const isSelected = selectedLeft === item;
            return (
              <button
                key={item}
                type="button"
                disabled={disabled || isMatched}
                onClick={() => tapLeft(item)}
                className={`flex items-center gap-3 rounded-2xl border-2 border-b-4 px-3.5 py-3.5 text-left text-base font-extrabold transition-all select-none ${getCardStyle(
                  "left",
                  item,
                  isMatched,
                  isSelected,
                )}`}
              >
                <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border-2 border-[#E5E5E5] text-xs font-black text-[#AFAFAF] dark:border-[#37464F] dark:text-[#7F919B]">
                  {idx + 1}
                </span>
                <span className="truncate">{item}</span>
              </button>
            );
          })}
        </div>

        <div className="flex flex-col gap-3">
          {rightItems.map((item, idx) => {
            const isMatched = matchedRight.includes(item);
            const isSelected = selectedRight === item;
            return (
              <button
                key={item}
                type="button"
                disabled={disabled || isMatched}
                onClick={() => tapRight(item)}
                className={`flex items-center gap-3 rounded-2xl border-2 border-b-4 px-3.5 py-3.5 text-left text-base font-extrabold transition-all select-none ${getCardStyle(
                  "right",
                  item,
                  isMatched,
                  isSelected,
                )}`}
              >
                <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border-2 border-[#E5E5E5] text-xs font-black text-[#AFAFAF] dark:border-[#37464F] dark:text-[#7F919B]">
                  {leftItems.length + idx + 1}
                </span>
                <span className="truncate">{item}</span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
