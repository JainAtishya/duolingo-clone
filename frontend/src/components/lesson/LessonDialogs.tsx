"use client";

/**
 * Exit confirmation and Out-of-Hearts recovery dialogs for the full-screen lesson player.
 */

import { DuoButton } from "@/components/ui/DuoButton";
import { Modal } from "@/components/ui/Modal";
import { DuoOwl } from "@/components/mascot/DuoOwl";

interface ExitLessonModalProps {
  open: boolean;
  onKeepLearning: () => void;
  onEndSession: () => void;
}

export function ExitLessonModal({
  open,
  onKeepLearning,
  onEndSession,
}: ExitLessonModalProps) {
  return (
    <Modal open={open} onClose={onKeepLearning} hideHeader maxWidthClass="max-w-[390px]">
      <div className="flex flex-col items-center py-2 text-center">
        <DuoOwl mood="pleading" size={112} />
        <p className="mt-4 text-lg font-black leading-snug text-[#3C3C3C] dark:text-[#F1F7FB]">
          Wait, don&apos;t go! You&apos;ll lose your progress if you quit now
        </p>
        <div className="mt-6 flex w-full flex-col gap-3">
          <DuoButton variant="secondary" fullWidth onClick={onKeepLearning}>
            Keep Learning
          </DuoButton>
          <button
            type="button"
            onClick={onEndSession}
            className="py-2 text-sm font-extrabold uppercase tracking-wider text-[#FF4B4B] transition-colors hover:text-[#EA2B2B] cursor-pointer"
          >
            End Session
          </button>
        </div>
      </div>
    </Modal>
  );
}

interface OutOfHeartsModalProps {
  open: boolean;
  gems: number;
  busy: boolean;
  error: string | null;
  onRefill: (method: "gems" | "practice") => void;
  onQuit: () => void;
}

export function OutOfHeartsModal({
  open,
  gems,
  busy,
  error,
  onRefill,
  onQuit,
}: OutOfHeartsModalProps) {
  return (
    <Modal open={open} onClose={onQuit} title="You ran out of hearts!">
      <div className="flex flex-col items-center text-center">
        <DuoOwl mood="pleading" size={102} />
        <p className="mt-3 text-sm font-bold text-[#777777] dark:text-[#AFAFAF]">
          Refill your hearts to keep going without losing your place in this lesson.
        </p>
        {error && (
          <p className="mt-3 rounded-xl bg-[#FFDFE0] px-3 py-2 text-xs font-extrabold text-[#EA2B2B]">
            {error}
          </p>
        )}
        <div className="mt-5 flex w-full flex-col gap-2.5">
          <DuoButton
            variant="secondary"
            fullWidth
            disabled={busy || gems < 50}
            onClick={() => onRefill("gems")}
          >
            Refill Full (50 Gems)
          </DuoButton>
          <DuoButton
            variant="primary"
            fullWidth
            disabled={busy}
            onClick={() => onRefill("practice")}
          >
            Quick Practice (+1 Heart)
          </DuoButton>
          <DuoButton variant="outline" fullWidth onClick={onQuit}>
            Quit Lesson
          </DuoButton>
        </div>
      </div>
    </Modal>
  );
}
