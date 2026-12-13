"use client";

/**
 * Distraction-free lesson player screen matching frame 0:09 of the reference video.
 * Handles all 5 exercise types, bottom feedback bar, exit guard, and mid-lesson heart refills.
 */

import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { Suspense, useEffect, useLayoutEffect, useState } from "react";
import { CheckCircle2, Heart, RotateCcw, Sparkles, X, XCircle } from "lucide-react";
import { useUser } from "@/context/UserContext";
import { useLessonPlayer } from "@/hooks/useLessonPlayer";
import type { AnswerValue } from "@/types";
import { DuoButton } from "@/components/ui/DuoButton";
import { Modal } from "@/components/ui/Modal";
import { DuoOwl } from "@/components/mascot/DuoOwl";
import { LessonCompleteView } from "@/components/lesson/LessonCompleteView";
import { MultipleChoiceExercise } from "@/components/exercises/MultipleChoiceExercise";
import { WordBankExercise } from "@/components/exercises/WordBankExercise";
import { MatchPairsExercise } from "@/components/exercises/MatchPairsExercise";
import { FillBlankExercise } from "@/components/exercises/FillBlankExercise";
import { TypeAnswerExercise } from "@/components/exercises/TypeAnswerExercise";

function formatCorrectSolution(answer: AnswerValue | null): string {
  if (answer === null) return "";
  if (typeof answer === "string") return answer;
  if (Array.isArray(answer)) return answer.join(" ");
  return Object.entries(answer)
    .map(([left, right]) => `${left} → ${right}`)
    .join(", ");
}

function LessonPlayerContent() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const lessonId = Number(params.id);

  const { user, preferences } = useUser();
  const {
    lesson,
    loading,
    loadError,
    currentExercise,
    currentIndex,
    totalSteps,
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
    heartsRemaining,
    outOfHearts,
    completing,
    completionResult,
    submitAnswer,
    checkMatchPair,
    markMatchPairsComplete,
    goToNext,
    skipExercise,
    refillMidLesson,
  } = useLessonPlayer(lessonId);

  const [exitModalOpen, setExitModalOpen] = useState(false);
  const [refillBusy, setRefillBusy] = useState(false);
  const [refillError, setRefillError] = useState<string | null>(null);

  // Ensure transient dialogs close when leaving or hiding this route.
  useLayoutEffect(() => {
    return () => {
      setExitModalOpen(false);
    };
  }, []);

  // Global Enter shortcut to check or continue; TypeAnswer handles its own Enter to avoid double submit.
  useEffect(() => {
    if (outOfHearts || exitModalOpen || completionResult || !currentExercise) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key !== "Enter") return;
      if (streakCheerMessage) {
        event.preventDefault();
        dismissStreakCheer();
        return;
      }
      if (showReviewIntro) {
        event.preventDefault();
        dismissReviewIntro();
        return;
      }
      if (status === "correct" || status === "incorrect") {
        event.preventDefault();
        goToNext();
        return;
      }
      if (
        status === "idle" &&
        selectedAnswer !== null &&
        currentExercise.exercise_type !== "type_answer"
      ) {
        event.preventDefault();
        void submitAnswer();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [
    outOfHearts,
    exitModalOpen,
    completionResult,
    currentExercise,
    streakCheerMessage,
    dismissStreakCheer,
    showReviewIntro,
    dismissReviewIntro,
    status,
    selectedAnswer,
    goToNext,
    submitAnswer,
  ]);

  if (completionResult) {
    return <LessonCompleteView result={completionResult} />;
  }

  if (loading) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-white px-6 dark:bg-[#131F24]">
        <DuoOwl mood="idle" size={110} />
        <p className="mt-4 text-base font-extrabold text-[#777777] dark:text-[#AFAFAF]">
          Preparing your lesson...
        </p>
      </div>
    );
  }

  if (loadError || !lesson || !currentExercise) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-white px-6 text-center dark:bg-[#131F24]">
        <DuoOwl mood="sad" size={110} />
        <h1 className="mt-4 text-2xl font-black text-[#3C3C3C] dark:text-[#F1F7FB]">
          Cannot start this lesson
        </h1>
        <p className="mt-2 max-w-md text-sm font-bold text-[#777777] dark:text-[#AFAFAF]">
          {loadError || "Lesson not found."}
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <Link href="/">
            <DuoButton variant="outline">Back to Path</DuoButton>
          </Link>
          <Link href="/shop">
            <DuoButton variant="secondary">Refill Hearts</DuoButton>
          </Link>
        </div>
      </div>
    );
  }

  const completedSteps =
    showReviewIntro
      ? currentIndex
      : status === "correct" || status === "incorrect"
        ? currentIndex + 1
        : currentIndex;
  const progressPercent = Math.round((completedSteps / Math.max(1, totalSteps)) * 100);
  const isGoldStreak = comboStreak >= 5;
  const isLockedForInput = status !== "idle" || outOfHearts;
  const isMatchPairs = currentExercise.exercise_type === "match_pairs";

  async function handleMidRefill(method: "gems" | "practice") {
    setRefillBusy(true);
    setRefillError(null);
    try {
      await refillMidLesson(method);
    } catch (err) {
      setRefillError(err instanceof Error ? err.message : "Could not refill hearts.");
    } finally {
      setRefillBusy(false);
    }
  }

  return (
    <div className="flex min-h-screen flex-col bg-white text-[#3C3C3C] dark:bg-[#131F24] dark:text-[#F1F7FB]">
      {/* Top Progress & Hearts Bar */}
      <header className="mx-auto flex w-full max-w-[1020px] items-center gap-4 px-5 pt-6 pb-3 sm:px-8 sm:pt-8">
        <button
          type="button"
          onClick={() => setExitModalOpen(true)}
          aria-label="Exit lesson"
          className="rounded-xl p-1.5 text-[#AFAFAF] transition-colors hover:bg-[#F7F7F7] hover:text-[#3C3C3C] dark:hover:bg-[#1E2E35] dark:hover:text-white cursor-pointer"
        >
          <X className="h-6 w-6 stroke-[2.75]" />
        </button>

        <div className="relative flex-1">
          {comboStreak >= 2 && (
            <div
              className={[
                "animate-duo-pop mb-1 flex items-center gap-1 text-xs font-black uppercase tracking-wider",
                isGoldStreak ? "text-[#FF9600]" : "text-[#58CC02]",
              ].join(" ")}
            >
              {isGoldStreak && <Sparkles className="h-3.5 w-3.5 fill-[#FFC800]" />}
              <span>{comboStreak} in a row</span>
            </div>
          )}
          <div className="h-4 w-full overflow-hidden rounded-full bg-[#E5E5E5] dark:bg-[#37464F]">
            <div
              className={[
                "relative flex h-full flex-col rounded-full transition-all duration-500",
                isGoldStreak
                  ? "bg-gradient-to-r from-[#FFC800] to-[#FF9600]"
                  : "bg-[#58CC02]",
              ].join(" ")}
              style={{ width: `${Math.max(4, progressPercent)}%` }}
            >
              <div className="mx-2 mt-1 h-1 rounded-full bg-white/35" />
              {isGoldStreak && (
                <span className="animate-duo-sparkle absolute -top-1 -right-1 flex h-6 w-6 items-center justify-center rounded-full bg-[#FFF3B0] shadow-xs">
                  <Sparkles className="h-3.5 w-3.5 fill-[#FFC800] text-[#FF9600]" />
                </span>
              )}
            </div>
          </div>
        </div>

        <div className="flex items-center gap-1.5 text-base font-black text-[#FF4B4B]">
          <Heart className="h-6 w-6 fill-[#FF4B4B] text-[#FF4B4B]" />
          <span>{heartsRemaining}</span>
        </div>
      </header>

      {streakCheerMessage ? (
        <>
          {/* Cheering Duo Checkpoint Screen matching frame 1:41 ("Wow, you've been working hard!") */}
          <main className="mx-auto flex w-full max-w-[620px] flex-1 flex-col items-center justify-center px-5 py-8 text-center">
            <div className="animate-duo-pop flex flex-col items-center gap-4 sm:flex-row">
              <DuoOwl mood="celebrate" size={142} />
              <div className="relative rounded-2xl border-2 border-[#E5E5E5] bg-white px-6 py-4 text-left shadow-sm dark:border-[#37464F] dark:bg-[#1A2B32]">
                <span className="hidden sm:block absolute top-1/2 -left-[9px] h-4 w-4 -translate-y-1/2 rotate-45 border-b-2 border-l-2 border-[#E5E5E5] bg-white dark:border-[#37464F] dark:bg-[#1A2B32]" />
                <p className="text-xl font-black text-[#3C3C3C] dark:text-[#F1F7FB]">
                  {streakCheerMessage}
                </p>
                <p className="mt-0.5 text-sm font-bold text-[#58CC02]">
                  {comboStreak} correct answers in a row
                </p>
              </div>
            </div>
          </main>

          <footer className="border-t-2 border-[#E5E5E5] bg-white px-5 py-5 dark:border-[#37464F] dark:bg-[#131F24] sm:px-8 sm:py-6">
            <div className="mx-auto flex max-w-[1000px] justify-end">
              <DuoButton
                variant="primary"
                size="lg"
                onClick={dismissStreakCheer}
                className="w-full sm:min-w-[160px] sm:w-auto"
              >
                Continue
              </DuoButton>
            </div>
          </footer>
        </>
      ) : showReviewIntro ? (
        <>
          <main className="mx-auto flex w-full max-w-[620px] flex-1 flex-col items-center justify-center px-5 py-8 text-center">
            <DuoOwl mood="happy" size={126} />
            <h1 className="animate-duo-pop mt-5 text-2xl font-black text-[#3C3C3C] dark:text-[#F1F7FB] sm:text-[28px]">
              {missedReviewTotal > 1
                ? "Let's review the exercises you missed!"
                : "Let's review the exercise you missed!"}
            </h1>
            <p className="mt-2 max-w-md text-sm font-bold text-[#777777] dark:text-[#AFAFAF]">
              Re-solving mistakes locks words into memory before finishing the lesson.
            </p>
          </main>

          <footer className="border-t-2 border-[#E5E5E5] bg-white px-5 py-5 dark:border-[#37464F] dark:bg-[#131F24] sm:px-8 sm:py-6">
            <div className="mx-auto flex max-w-[1000px] justify-end">
              <DuoButton
                variant="primary"
                size="lg"
                onClick={dismissReviewIntro}
                className="w-full sm:min-w-[160px] sm:w-auto"
              >
                Continue
              </DuoButton>
            </div>
          </footer>
        </>
      ) : (
        <>
          {/* Active Exercise Stage with slide-in transition */}
          <main
            key={`stage-${currentExercise.id}-${currentIndex}`}
            className="animate-duo-exercise-enter mx-auto flex w-full max-w-[620px] flex-1 flex-col justify-center px-5 py-6"
          >
            {isReviewExercise && (
              <div className="animate-duo-pop mb-3 inline-flex w-fit items-center gap-1.5 rounded-full bg-[#FFF4DF] px-3 py-1 text-xs font-black uppercase tracking-wider text-[#FF9600] dark:bg-[#3A2B12]">
                <RotateCcw className="h-3.5 w-3.5 stroke-[2.5]" />
                <span>Previous mistake</span>
              </div>
            )}

            {currentExercise.exercise_type === "multiple_choice" && (
              <MultipleChoiceExercise
                key={`${currentExercise.id}-${currentIndex}`}
                exercise={currentExercise}
                languageCode={lesson.language_code}
                soundEnabled={preferences.soundEffects}
                selectedAnswer={selectedAnswer}
                disabled={isLockedForInput}
                feedbackStatus={status}
                onSelect={(ans) => setSelectedAnswer(ans)}
              />
            )}

            {currentExercise.exercise_type === "word_bank" && (
              <WordBankExercise
                key={`${currentExercise.id}-${currentIndex}`}
                exercise={currentExercise}
                languageCode={lesson.language_code}
                soundEnabled={preferences.soundEffects}
                disabled={isLockedForInput}
                feedbackStatus={status}
                onSelect={(words) => setSelectedAnswer(words)}
              />
            )}

            {currentExercise.exercise_type === "match_pairs" && (
              <MatchPairsExercise
                key={`${currentExercise.id}-${currentIndex}`}
                exercise={currentExercise}
                languageCode={lesson.language_code}
                soundEnabled={preferences.soundEffects}
                disabled={isLockedForInput}
                onCheckPair={checkMatchPair}
                onAllMatched={markMatchPairsComplete}
              />
            )}

            {currentExercise.exercise_type === "fill_blank" && (
              <FillBlankExercise
                key={`${currentExercise.id}-${currentIndex}`}
                exercise={currentExercise}
                languageCode={lesson.language_code}
                soundEnabled={preferences.soundEffects}
                selectedAnswer={selectedAnswer}
                disabled={isLockedForInput}
                feedbackStatus={status}
                onSelect={(ans) => setSelectedAnswer(ans)}
              />
            )}

            {currentExercise.exercise_type === "type_answer" && (
              <TypeAnswerExercise
                key={`${currentExercise.id}-${currentIndex}`}
                exercise={currentExercise}
                languageCode={lesson.language_code}
                soundEnabled={preferences.soundEffects}
                selectedAnswer={selectedAnswer}
                disabled={isLockedForInput}
                feedbackStatus={status}
                onChange={(val) => setSelectedAnswer(val)}
                onSubmit={() => void submitAnswer()}
              />
            )}
          </main>

          {/* Bottom Action & Feedback Banner */}
          <footer
            className={[
              "border-t-2 px-5 py-5 transition-colors sm:px-8 sm:py-6",
              status === "correct"
                ? "animate-duo-slide-up border-[#A5ED6E] bg-[#D7FFB8] dark:border-[#2E5A1E] dark:bg-[#1A3314]"
                : status === "incorrect"
                  ? "animate-duo-slide-up border-[#FFB2B2] bg-[#FFDFE0] dark:border-[#632629] dark:bg-[#33181A]"
                  : "border-[#E5E5E5] bg-white dark:border-[#37464F] dark:bg-[#131F24]",
            ].join(" ")}
          >
            <div className="mx-auto flex max-w-[1000px] flex-col items-center justify-between gap-4 sm:flex-row">
              {status === "correct" ? (
                <>
                  <div className="flex items-center gap-3 text-[#46A302] dark:text-[#7CE827]">
                    <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-white shadow-xs dark:bg-[#24471B]">
                      <CheckCircle2 className="h-8 w-8 stroke-[2.5]" />
                    </span>
                    <div>
                      <p className="text-xl font-black">{positiveTitle}</p>
                    </div>
                  </div>
                  <DuoButton
                    variant="primary"
                    size="lg"
                    disabled={completing}
                    onClick={goToNext}
                    className="w-full sm:min-w-[160px] sm:w-auto"
                  >
                    {completing ? "Saving..." : "Continue"}
                  </DuoButton>
                </>
              ) : status === "incorrect" ? (
                <>
                  <div className="flex items-center gap-3 text-[#EA2B2B] dark:text-[#FF7878]">
                    <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-white shadow-xs dark:bg-[#4B2023]">
                      <XCircle className="h-8 w-8 stroke-[2.5]" />
                    </span>
                    <div>
                      <p className="text-lg font-black">Correct solution:</p>
                      <p className="text-sm font-bold">{formatCorrectSolution(correctAnswerHint)}</p>
                    </div>
                  </div>
                  <DuoButton
                    variant="danger"
                    size="lg"
                    disabled={completing}
                    onClick={goToNext}
                    className="w-full sm:min-w-[160px] sm:w-auto"
                  >
                    {completing ? "Saving..." : "Continue"}
                  </DuoButton>
                </>
              ) : (
                <>
                  <DuoButton
                    variant="outline"
                    size="md"
                    onClick={skipExercise}
                    className="w-full text-[#777777] dark:text-[#AFAFAF] sm:w-auto"
                  >
                    Skip
                  </DuoButton>

                  {!isMatchPairs && (
                    <DuoButton
                      variant="primary"
                      size="lg"
                      disabled={selectedAnswer === null || status === "checking"}
                      onClick={() => void submitAnswer()}
                      className="w-full sm:min-w-[160px] sm:w-auto"
                    >
                      {status === "checking" ? "Checking..." : "Check"}
                    </DuoButton>
                  )}
                </>
              )}
            </div>
          </footer>
        </>
      )}

      {/* Exit Confirmation Modal matching screenshot 2 */}
      <Modal
        open={exitModalOpen}
        onClose={() => setExitModalOpen(false)}
        hideHeader
        maxWidthClass="max-w-[390px]"
      >
        <div className="flex flex-col items-center py-2 text-center">
          <DuoOwl mood="pleading" size={112} />
          <p className="mt-4 text-lg font-black leading-snug text-[#3C3C3C] dark:text-[#F1F7FB]">
            Wait, don&apos;t go! You&apos;ll lose your progress if you quit now
          </p>
          <div className="mt-6 flex w-full flex-col gap-3">
            <DuoButton variant="secondary" fullWidth onClick={() => setExitModalOpen(false)}>
              Keep Learning
            </DuoButton>
            <button
              type="button"
              onClick={() => {
                setExitModalOpen(false);
                router.push("/");
              }}
              className="py-2 text-sm font-extrabold uppercase tracking-wider text-[#FF4B4B] transition-colors hover:text-[#EA2B2B] cursor-pointer"
            >
              End Session
            </button>
          </div>
        </div>
      </Modal>

      {/* Out of Hearts Modal */}
      <Modal
        open={outOfHearts}
        onClose={() => router.push("/")}
        title="You ran out of hearts!"
      >
        <div className="flex flex-col items-center text-center">
          <DuoOwl mood="pleading" size={102} />
          <p className="mt-3 text-sm font-bold text-[#777777] dark:text-[#AFAFAF]">
            Refill your hearts to keep going without losing your place in this lesson.
          </p>
          {refillError && (
            <p className="mt-3 rounded-xl bg-[#FFDFE0] px-3 py-2 text-xs font-extrabold text-[#EA2B2B]">
              {refillError}
            </p>
          )}
          <div className="mt-5 flex w-full flex-col gap-2.5">
            <DuoButton
              variant="secondary"
              fullWidth
              disabled={refillBusy || (user?.gems ?? 0) < 50}
              onClick={() => void handleMidRefill("gems")}
            >
              Refill Full (50 Gems)
            </DuoButton>
            <DuoButton
              variant="primary"
              fullWidth
              disabled={refillBusy}
              onClick={() => void handleMidRefill("practice")}
            >
              Quick Practice (+1 Heart)
            </DuoButton>
            <DuoButton variant="outline" fullWidth onClick={() => router.push("/")}>
              Quit Lesson
            </DuoButton>
          </div>
        </div>
      </Modal>
    </div>
  );
}

export default function LessonPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen flex-col items-center justify-center bg-white px-6 dark:bg-[#131F24]">
          <DuoOwl mood="idle" size={110} />
          <p className="mt-4 text-base font-extrabold text-[#777777] dark:text-[#AFAFAF]">
            Loading lesson...
          </p>
        </div>
      }
    >
      <LessonPlayerContent />
    </Suspense>
  );
}
