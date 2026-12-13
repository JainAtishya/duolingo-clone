"use client";

/**
 * Interactive 2-question Heart Practice quiz modal connected to POST /api/users/me/hearts/refill.
 */

import { useEffect, useState } from "react";
import { api } from "@/lib/api";
import { playFeedbackSound, speakPhrase } from "@/lib/sound";
import { useUser } from "@/context/UserContext";
import { DuoButton } from "@/components/ui/DuoButton";
import { Modal } from "@/components/ui/Modal";
import { DuoOwl } from "@/components/mascot/DuoOwl";

interface DrillQuestion {
  prompt: string;
  choices: string[];
  correct: string;
}

const FRENCH_DRILLS: DrillQuestion[] = [
  {
    prompt: "Merci beaucoup",
    choices: ["Thank you very much", "Good night", "How are you?", "Excuse me"],
    correct: "Thank you very much",
  },
  {
    prompt: "Un café, s'il vous plaît",
    choices: ["Some water, please", "A coffee, please", "A cat", "The bill"],
    correct: "A coffee, please",
  },
];

const GERMAN_DRILLS: DrillQuestion[] = [
  {
    prompt: "Guten Morgen",
    choices: ["Good evening", "Good morning", "Thank you", "Goodbye"],
    correct: "Good morning",
  },
  {
    prompt: "Ein Kaffee, bitte",
    choices: ["A tea, please", "Some bread", "A coffee, please", "I am Alex"],
    correct: "A coffee, please",
  },
];

interface HeartPracticeModalProps {
  open: boolean;
  courseLang: string;
  onClose: () => void;
  onCompleted: (bannerMessage: string) => void;
}

export function HeartPracticeModal({
  open,
  courseLang,
  onClose,
  onCompleted,
}: HeartPracticeModalProps) {
  const { user, setUser, preferences } = useUser();
  const [step, setStep] = useState(0);
  const [selected, setSelected] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<"idle" | "wrong" | "done">("idle");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [doneMessage, setDoneMessage] = useState("");

  const drills = courseLang.startsWith("de") ? GERMAN_DRILLS : FRENCH_DRILLS;
  const activeQuestion = drills[step];
  const needsHeart = (user?.hearts ?? 0) < (user?.max_hearts ?? 5);

  useEffect(() => {
    if (!open) return;
    speakPhrase(drills[0].prompt, courseLang, preferences.soundEffects);
  }, [open, courseLang, drills, preferences.soundEffects]);

  async function submitAnswer() {
    if (!selected || !activeQuestion) return;

    if (selected !== activeQuestion.correct) {
      playFeedbackSound("error", preferences.soundEffects);
      setFeedback("wrong");
      return;
    }

    playFeedbackSound("success", preferences.soundEffects);

    if (step + 1 < drills.length) {
      const nextIdx = step + 1;
      setStep(nextIdx);
      setSelected(null);
      setFeedback("idle");
      speakPhrase(drills[nextIdx].prompt, courseLang, preferences.soundEffects);
      return;
    }

    if (!needsHeart) {
      const msg = "Warm-up practice complete! Your hearts are already full (5/5).";
      setFeedback("done");
      setDoneMessage(msg);
      onCompleted(msg);
      return;
    }

    setBusy(true);
    try {
      const updated = await api.refillHearts("practice");
      setUser(updated);
      const msg = `Practice complete! You earned +1 heart (${updated.hearts}/${updated.max_hearts}).`;
      setFeedback("done");
      setDoneMessage(msg);
      onCompleted(msg);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not reward practice heart.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={
        feedback === "done"
          ? "Practice Complete!"
          : `Heart Practice (${step + 1} of ${drills.length})`
      }
    >
      {feedback === "done" ? (
        <div className="flex flex-col items-center py-2 text-center">
          <DuoOwl mood="celebrate" size={110} />
          <p className="mt-4 text-base font-extrabold text-[#58CC02]">{doneMessage}</p>
          <DuoButton variant="primary" fullWidth className="mt-5" onClick={onClose}>
            Done
          </DuoButton>
        </div>
      ) : (
        <div className="space-y-4">
          <p className="text-sm font-bold text-[#777777] dark:text-[#AFAFAF]">
            Select the correct translation for:
          </p>
          <p className="rounded-xl border-2 border-[#E5E5E5] bg-[#FAFAFA] px-4 py-3 text-lg font-black text-[#3C3C3C] dark:border-[#37464F] dark:bg-[#131F24] dark:text-[#F1F7FB]">
            {activeQuestion.prompt}
          </p>

          <div className="grid gap-2.5">
            {activeQuestion.choices.map((choice) => {
              const isSelected = selected === choice;
              return (
                <button
                  key={choice}
                  type="button"
                  onClick={() => {
                    setSelected(choice);
                    setFeedback("idle");
                  }}
                  className={[
                    "rounded-xl border-2 border-b-4 px-4 py-3 text-left text-sm font-extrabold transition-all cursor-pointer",
                    isSelected
                      ? "border-[#84D8FF] bg-[#DDF4FF] text-[#1899D6] dark:border-[#1CB0F6] dark:bg-[#1B333E] dark:text-[#78D7FF]"
                      : "border-[#E5E5E5] bg-white text-[#3C3C3C] hover:bg-[#F7F7F7] dark:border-[#37464F] dark:bg-[#1A2B32] dark:text-[#F1F7FB]",
                  ].join(" ")}
                >
                  {choice}
                </button>
              );
            })}
          </div>

          {feedback === "wrong" && (
            <p className="rounded-xl bg-[#FFDFE0] px-3 py-2 text-xs font-extrabold text-[#EA2B2B]">
              Not quite — try choosing the right meaning!
            </p>
          )}
          {error && (
            <p className="rounded-xl bg-[#FFDFE0] px-3 py-2 text-xs font-extrabold text-[#EA2B2B]">
              {error}
            </p>
          )}

          <DuoButton
            variant="primary"
            fullWidth
            disabled={!selected || busy}
            onClick={() => void submitAnswer()}
          >
            {busy ? "Saving..." : "Check Answer"}
          </DuoButton>
        </div>
      )}
    </Modal>
  );
}
