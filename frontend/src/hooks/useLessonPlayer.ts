"use client";

/**
 * Custom hook encapsulating the active lesson loop state machine:
 * exercise progression, backend answer grading, heart loss/refill, audio SFX, and completion.
 */

import { useCallback, useEffect, useRef, useState } from "react";
import { api } from "@/lib/api";
import { playFeedbackSound, speakPhrase } from "@/lib/sound";
import { useUser } from "@/context/UserContext";
import type {
  AnswerValue,
  Exercise,
  LessonCompleteResponse,
  LessonDetail,
} from "@/types";

export type LessonFeedbackStatus = "idle" | "checking" | "correct" | "incorrect";

interface LessonQueueItem {
  exercise: Exercise;
  isReview: boolean;
}

const POSITIVE_MESSAGES = [
  "Great!",
  "Good job!",
  "Awesome!",
  "Correct!",
  "Nicely done!",
  "Excellent!",
];

function speakUpfrontIfTargetPrompt(
  item: LessonQueueItem | undefined,
  languageCode: string,
  soundEffects: boolean,
  listeningExercises: boolean,
) {
  // Only speak on load when the prompt itself is in the target language (no spoilers).
  if (!item || !listeningExercises) return;
  if (item.exercise.exercise_type === "multiple_choice" && item.exercise.audio_text) {
    speakPhrase(item.exercise.audio_text, languageCode, soundEffects);
  }
}

export function useLessonPlayer(lessonId: number) {
  const { user, setUser, refreshUser, preferences } = useUser();

  const [lesson, setLesson] = useState<LessonDetail | null>(null);
  const [queue, setQueue] = useState<LessonQueueItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);

  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedAnswer, setSelectedAnswer] = useState<AnswerValue | null>(null);
  const [status, setStatus] = useState<LessonFeedbackStatus>("idle");
  const [correctAnswerHint, setCorrectAnswerHint] = useState<AnswerValue | null>(null);
  const [positiveTitle, setPositiveTitle] = useState("Great!");

  const [heartsRemaining, setHeartsRemaining] = useState<number>(user?.hearts ?? 5);
  const [outOfHearts, setOutOfHearts] = useState(false);
  const [correctCount, setCorrectCount] = useState(0);
  const [comboStreak, setComboStreak] = useState(0);
  const [showReviewIntro, setShowReviewIntro] = useState(false);
  const [streakCheerMessage, setStreakCheerMessage] = useState<string | null>(null);

  const [completionResult, setCompletionResult] = useState<LessonCompleteResponse | null>(null);
  const [completing, setCompleting] = useState(false);

  // Track first-pass mistakes and shown streak milestones so retries never duplicate prompts.
  const missedIdsRef = useRef<Set<number>>(new Set());
  const shownCheersRef = useRef<Set<number>>(new Set());

  useEffect(() => {
    let active = true;
    api
      .getLesson(lessonId)
      .then((data) => {
        if (!active) return;
        const initialQueue = data.exercises.map((exercise) => ({
          exercise,
          isReview: false,
        }));
        missedIdsRef.current.clear();
        shownCheersRef.current.clear();
        setLesson(data);
        setQueue(initialQueue);
        setCurrentIndex(0);
        setSelectedAnswer(null);
        setCorrectAnswerHint(null);
        setStatus("idle");
        setCorrectCount(0);
        setComboStreak(0);
        setOutOfHearts(false);
        setShowReviewIntro(false);
        setStreakCheerMessage(null);
        setCompletionResult(null);
        setLoadError(null);
        speakUpfrontIfTargetPrompt(
          initialQueue[0],
          data.language_code,
          preferences.soundEffects,
          preferences.listeningExercises,
        );
      })
      .catch((err) => {
        if (!active) return;
        setLoadError(err instanceof Error ? err.message : "Could not load lesson.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
    // Only refetch when lessonId changes; audio/sound prefs are read on initial load only.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lessonId]);

  const currentItem = queue[currentIndex] ?? null;
  const currentExercise: Exercise | null = currentItem?.exercise ?? null;
  const isReviewExercise = currentItem?.isReview ?? false;

  const syncHearts = useCallback(
    (nextHearts: number) => {
      setHeartsRemaining(nextHearts);
      if (user) {
        setUser({ ...user, hearts: nextHearts });
      }
    },
    [user, setUser],
  );

  const submitAnswer = useCallback(
    async (overrideAnswer?: AnswerValue) => {
      if (!lesson || !currentExercise || status !== "idle") return;
      const answerToSend = overrideAnswer ?? selectedAnswer;
      if (answerToSend === null) return;

      setStatus("checking");
      try {
        const res = await api.checkAnswer(lesson.id, currentExercise.id, answerToSend);
        syncHearts(res.hearts_remaining);

        if (res.is_correct) {
          // Match real Duolingo: play only the feedback chime on Check (no post-check TTS).
          playFeedbackSound("success", preferences.soundEffects);
          setComboStreak((prev) => prev + 1);
          setPositiveTitle(POSITIVE_MESSAGES[currentIndex % POSITIVE_MESSAGES.length]);
          if (!isReviewExercise && !missedIdsRef.current.has(currentExercise.id)) {
            setCorrectCount((prev) => prev + 1);
          }
          setCorrectAnswerHint(null);
          setStatus("correct");
        } else {
          playFeedbackSound("error", preferences.soundEffects);
          setComboStreak(0);
          missedIdsRef.current.add(currentExercise.id);
          setCorrectAnswerHint(res.correct_answer);
          setStatus("incorrect");
          if (res.out_of_hearts) {
            setOutOfHearts(true);
          }
        }
      } catch (err) {
        setLoadError(err instanceof Error ? err.message : "Failed to check answer.");
        setStatus("idle");
      }
    },
    [
      lesson,
      currentExercise,
      status,
      selectedAnswer,
      syncHearts,
      preferences.soundEffects,
      currentIndex,
      isReviewExercise,
    ],
  );

  const checkMatchPair = useCallback(
    async (left: string, right: string): Promise<boolean> => {
      if (!lesson || !currentExercise) return false;
      const res = await api.checkAnswer(lesson.id, currentExercise.id, { left, right });
      syncHearts(res.hearts_remaining);

      if (res.is_correct) {
        playFeedbackSound("success", preferences.soundEffects);
        return true;
      }

      playFeedbackSound("error", preferences.soundEffects);
      setComboStreak(0);
      missedIdsRef.current.add(currentExercise.id);
      if (res.out_of_hearts) {
        setOutOfHearts(true);
      }
      return false;
    },
    [lesson, currentExercise, syncHearts, preferences.soundEffects],
  );

  const markMatchPairsComplete = useCallback(
    (hadMistake: boolean) => {
      if (!currentExercise) return;
      if (!hadMistake) {
        setComboStreak((prev) => prev + 1);
        if (!isReviewExercise && !missedIdsRef.current.has(currentExercise.id)) {
          setCorrectCount((prev) => prev + 1);
        }
      } else {
        setComboStreak(0);
      }
      setPositiveTitle(POSITIVE_MESSAGES[currentIndex % POSITIVE_MESSAGES.length]);
      setStatus("correct");
    },
    [currentExercise, isReviewExercise, currentIndex],
  );

  const advanceOrComplete = useCallback(
    async (nextQueue: LessonQueueItem[], finalCorrect: number) => {
      if (!lesson) return;
      const nextIdx = currentIndex + 1;

      if (nextIdx < nextQueue.length) {
        const nextItem = nextQueue[nextIdx];
        const enteringReviewRound = !isReviewExercise && nextItem.isReview;

        setQueue(nextQueue);
        setCurrentIndex(nextIdx);
        setSelectedAnswer(null);
        setCorrectAnswerHint(null);
        setStatus("idle");

        if (enteringReviewRound) {
          setShowReviewIntro(true);
          return;
        }

        // Show full-stage Duo cheer checkpoint on 3 and 5 right answers in a row (frame 1:41).
        if (preferences.motivationalMessages && comboStreak === 3 && !shownCheersRef.current.has(3)) {
          shownCheersRef.current.add(3);
          setStreakCheerMessage("3 in a row! Keep it going!");
          return;
        }
        if (preferences.motivationalMessages && comboStreak === 5 && !shownCheersRef.current.has(5)) {
          shownCheersRef.current.add(5);
          setStreakCheerMessage("Wow, you've been working hard!");
          return;
        }

        speakUpfrontIfTargetPrompt(
          nextItem,
          lesson.language_code,
          preferences.soundEffects,
          preferences.listeningExercises,
        );
        return;
      }

      setCompleting(true);
      try {
        const result = await api.completeLesson(
          lesson.id,
          finalCorrect,
          lesson.exercises.length,
        );
        playFeedbackSound("complete", preferences.soundEffects);
        await refreshUser();
        setCompletionResult(result);
      } catch (err) {
        setLoadError(err instanceof Error ? err.message : "Could not save lesson completion.");
      } finally {
        setCompleting(false);
      }
    },
    [
      lesson,
      currentIndex,
      isReviewExercise,
      comboStreak,
      preferences.motivationalMessages,
      preferences.listeningExercises,
      preferences.soundEffects,
      refreshUser,
    ],
  );

  const goToNext = useCallback(() => {
    if (!currentExercise) return;
    // Re-queue failed exercises at the end so learners review every mistake before finishing.
    const nextQueue =
      status === "incorrect"
        ? [...queue, { exercise: currentExercise, isReview: true }]
        : queue;
    void advanceOrComplete(nextQueue, correctCount);
  }, [advanceOrComplete, correctCount, currentExercise, queue, status]);

  const dismissReviewIntro = useCallback(() => {
    setShowReviewIntro(false);
    if (!lesson) return;
    speakUpfrontIfTargetPrompt(
      queue[currentIndex],
      lesson.language_code,
      preferences.soundEffects,
      preferences.listeningExercises,
    );
  }, [lesson, queue, currentIndex, preferences.soundEffects, preferences.listeningExercises]);

  const dismissStreakCheer = useCallback(() => {
    setStreakCheerMessage(null);
    if (!lesson) return;
    speakUpfrontIfTargetPrompt(
      queue[currentIndex],
      lesson.language_code,
      preferences.soundEffects,
      preferences.listeningExercises,
    );
  }, [lesson, queue, currentIndex, preferences.soundEffects, preferences.listeningExercises]);

  const skipExercise = useCallback(() => {
    if (status !== "idle") return;
    setComboStreak(0);
    void advanceOrComplete(queue, correctCount);
  }, [status, advanceOrComplete, queue, correctCount]);

  const refillMidLesson = useCallback(
    async (method: "gems" | "practice") => {
      const updated = await api.refillHearts(method);
      setUser(updated);
      setHeartsRemaining(updated.hearts);
      setOutOfHearts(false);
      if (status === "incorrect") {
        setStatus("idle");
        setSelectedAnswer(null);
        setCorrectAnswerHint(null);
      }
    },
    [setUser, status],
  );

  const missedReviewTotal = queue.filter((item) => item.isReview).length;

  return {
    lesson,
    loading,
    loadError,
    currentExercise,
    currentIndex,
    totalSteps: queue.length,
    isReviewExercise,
    missedReviewTotal,
    showReviewIntro,
    dismissReviewIntro,
    streakCheerMessage,
    dismissStreakCheer,
    selectedAnswer,
    setSelectedAnswer,
    status,
    positiveTitle,
    correctAnswerHint,
    comboStreak,
    heartsRemaining: user?.hearts ?? heartsRemaining,
    outOfHearts,
    completing,
    completionResult,
    submitAnswer,
    checkMatchPair,
    markMatchPairsComplete,
    goToNext,
    skipExercise,
    refillMidLesson,
  };
}
