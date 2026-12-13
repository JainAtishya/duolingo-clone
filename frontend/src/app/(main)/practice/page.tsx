"use client";

/**
 * Practice Hub page matching Screenshot 4 and frames 0:35-0:41:
 * - Today's Review ("Target Practice" Super mock card with striped bullseye SVG & UNLOCK button)
 * - Live Heart Practice session requiring 2 review questions before awarding +1 heart via FastAPI
 * - Conversation (Speak, Listen) & Your collections (Mistakes, Words, Stories) mock cards.
 */

import { useEffect, useState, type ComponentType } from "react";
import {
  BookOpen,
  CheckCircle2,
  Headphones,
  Heart,
  Layers,
  Mic,
  RotateCcw,
  Sparkles,
} from "lucide-react";
import { api } from "@/lib/api";
import { useUser } from "@/context/UserContext";
import { DuoButton } from "@/components/ui/DuoButton";
import { Modal } from "@/components/ui/Modal";
import { DuoOwl } from "@/components/mascot/DuoOwl";
import { HeartPracticeModal } from "@/components/practice/HeartPracticeModal";

interface PracticeCardItem {
  id: string;
  title: string;
  description: string;
  superTag?: boolean;
  badgeText?: string;
  iconBg: string;
  Icon: ComponentType<{ className?: string }>;
  modalDetail: string;
}

const CONVERSATION_ITEMS: PracticeCardItem[] = [
  {
    id: "speak",
    title: "Speak",
    description: "Improve your speaking skills with these phrases",
    superTag: true,
    iconBg: "bg-[#1CB0F6]",
    Icon: Mic,
    modalDetail:
      "Real-time pronunciation & speech recognition scoring is a mocked Super Duolingo feature for this assignment.",
  },
  {
    id: "listen",
    title: "Listen",
    description: "Boost your listening skills with an audio-only session",
    superTag: true,
    iconBg: "bg-[#FF4B4B]",
    Icon: Headphones,
    modalDetail:
      "Dedicated audio-only drill sessions are a mocked Super Duolingo placeholder. You can still hear native phrases inside every lesson!",
  },
];

const COLLECTION_ITEMS: PracticeCardItem[] = [
  {
    id: "mistakes",
    title: "Mistakes",
    description: "Start a personalized lesson to practice your mistakes",
    superTag: true,
    badgeText: "2",
    iconBg: "bg-[#FF9600]",
    Icon: RotateCcw,
    modalDetail:
      "Cross-lesson mistake archives are mocked here, while active lesson mistakes automatically re-queue inside every lesson player!",
  },
  {
    id: "words",
    title: "Words",
    description: "Review your vocabulary at any time",
    badgeText: "80+",
    iconBg: "bg-[#1CB0F6]",
    Icon: Layers,
    modalDetail:
      "Personal vocabulary flashcards are a mocked placeholder. You can review key phrases anytime via each unit's Guidebook!",
  },
  {
    id: "stories",
    title: "Stories",
    description: "Reread a story to review words in context",
    iconBg: "bg-[#CE82FF]",
    Icon: BookOpen,
    modalDetail:
      "Interactive Duolingo Stories are mocked placeholder modules for this fullstack prototype.",
  },
];

function SuperBadge() {
  return (
    <span className="inline-flex items-center rounded-md bg-gradient-to-r from-[#58CC02] via-[#1CB0F6] to-[#CE82FF] px-2.5 py-0.5 text-[11px] font-black italic uppercase tracking-wider text-white">
      Super
    </span>
  );
}

function BullseyeTargetSvg() {
  return (
    <svg width="176" height="176" viewBox="0 0 180 180" fill="none" aria-hidden="true">
      <circle cx="90" cy="90" r="84" fill="#FFFFFF" stroke="#D1D5DB" strokeWidth="8" />
      <circle cx="90" cy="90" r="65" fill="#FF4B4B" />
      <circle cx="90" cy="90" r="46" fill="#FFFFFF" />
      <circle cx="90" cy="90" r="28" fill="#FF4B4B" />
      <circle cx="90" cy="90" r="12" fill="#FFFFFF" />
    </svg>
  );
}

export default function PracticePage() {
  const { user } = useUser();

  const [courseLang, setCourseLang] = useState("fr-FR");
  const [selectedMock, setSelectedMock] = useState<PracticeCardItem | null>(null);
  const [targetModalOpen, setTargetModalOpen] = useState(false);
  const [drillOpen, setDrillOpen] = useState(false);
  const [drillBanner, setDrillBanner] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    api
      .getPath()
      .then((path) => {
        if (active) setCourseLang(path.course.language_code);
      })
      .catch(() => undefined);
    return () => {
      active = false;
    };
  }, [user?.active_course_id]);

  const hearts = user?.hearts ?? 0;
  const maxHearts = user?.max_hearts ?? 5;
  const needsHeart = hearts < maxHearts;

  function renderCategoryCard(item: PracticeCardItem) {
    const { Icon } = item;
    return (
      <button
        key={item.id}
        type="button"
        onClick={() => setSelectedMock(item)}
        className="flex w-full items-center justify-between gap-3 rounded-2xl border-2 border-[#E5E5E5] bg-white px-4 py-3.5 text-left transition-colors hover:bg-[#F7F7F7] dark:border-[#37464F] dark:bg-[#131F24] dark:hover:bg-[#1A2B32] sm:gap-4 sm:px-5 sm:py-4 cursor-pointer"
      >
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="text-lg font-extrabold text-[#3C3C3C] dark:text-[#F1F7FB]">
              {item.title}
            </h3>
            {item.superTag && <SuperBadge />}
          </div>
          <p className="mt-0.5 text-sm font-semibold text-[#777777] dark:text-[#AFAFAF]">
            {item.description}
          </p>
        </div>

        <div className="relative shrink-0">
          <span
            className={`flex h-14 w-14 items-center justify-center rounded-2xl text-white shadow-xs ${item.iconBg}`}
          >
            <Icon className="h-7 w-7 stroke-[2.5]" />
          </span>
          {item.badgeText && (
            <span className="absolute -top-1.5 -right-1.5 rounded-full border-2 border-white bg-[#FF4B4B] px-1.5 py-0.5 text-[10px] font-black text-white dark:border-[#131F24]">
              {item.badgeText}
            </span>
          )}
        </div>
      </button>
    );
  }

  return (
    <div className="space-y-8 pb-8">
      {/* Today's Review -> Target Practice Hero matching Screenshot 4 */}
      <section>
        <h1 className="mb-3 text-2xl font-black text-[#3C3C3C] dark:text-[#F1F7FB]">
          Today&apos;s Review
        </h1>

        <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-[#193B7A] via-[#272D73] to-[#361D63] p-5 text-white shadow-sm sm:p-6">
          <div className="relative z-10 max-w-[330px]">
            <SuperBadge />
            <h2 className="mt-3 text-2xl font-black">Target Practice</h2>
            <p className="mt-1 text-sm font-semibold text-white/90">
              Tackle weak areas with this customized session
            </p>
            <DuoButton
              variant="white"
              size="md"
              className="mt-6 text-[#361D63]"
              onClick={() => setTargetModalOpen(true)}
            >
              Unlock
            </DuoButton>
          </div>

          {/* Concentric Bullseye Target + Cheerful Duo peeking on right edge */}
          <div className="pointer-events-none absolute -right-4 top-1/2 hidden -translate-y-1/2 sm:block">
            <div className="relative flex items-center justify-center">
              <BullseyeTargetSvg />
              <div className="absolute inset-0 flex items-center justify-center">
                <DuoOwl mood="happy" spinLoop size={114} />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Interactive Heart Practice Card (Requires solving 2 real questions) */}
      <section>
        <div className="flex flex-col justify-between gap-4 rounded-2xl border-2 border-[#E5E5E5] bg-white p-5 dark:border-[#37464F] dark:bg-[#1A2B32] sm:flex-row sm:items-center">
          <div className="flex items-center gap-4">
            <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[#FFECEC] dark:bg-[#3A1E21]">
              <Heart className="h-7 w-7 fill-[#FF4B4B] text-[#FF4B4B]" />
            </span>
            <div>
              <h3 className="text-base font-extrabold text-[#3C3C3C] dark:text-[#F1F7FB]">
                Practice for Hearts ({hearts}/{maxHearts})
              </h3>
              <p className="text-xs font-semibold text-[#777777] dark:text-[#AFAFAF]">
                {needsHeart
                  ? "Answer 2 quick review questions correctly to earn +1 heart."
                  : "Hearts are full — run a quick 2-question warm-up anytime!"}
              </p>
            </div>
          </div>

          <DuoButton
            variant="secondary"
            size="sm"
            onClick={() => setDrillOpen(true)}
            className="shrink-0"
          >
            Practice
          </DuoButton>
        </div>

        {drillBanner && (
          <div className="animate-duo-pop mt-3 flex items-center gap-2 rounded-2xl border-2 border-[#A5ED6E] bg-[#D7FFB8] px-4 py-3 text-sm font-extrabold text-[#46A302] dark:border-[#2E5A1E] dark:bg-[#1A3314] dark:text-[#7CE827]">
            <CheckCircle2 className="h-5 w-5 shrink-0" />
            <span>{drillBanner}</span>
          </div>
        )}
      </section>

      {/* Conversation Section */}
      <section>
        <h2 className="mb-3 text-xl font-black text-[#3C3C3C] dark:text-[#F1F7FB]">
          Conversation
        </h2>
        <div className="space-y-3">{CONVERSATION_ITEMS.map(renderCategoryCard)}</div>
      </section>

      {/* Your Collections Section */}
      <section>
        <h2 className="mb-3 text-xl font-black text-[#3C3C3C] dark:text-[#F1F7FB]">
          Your collections
        </h2>
        <div className="space-y-3">{COLLECTION_ITEMS.map(renderCategoryCard)}</div>
      </section>

      {/* Interactive 2-question Heart Practice Quiz Modal */}
      {drillOpen && (
        <HeartPracticeModal
          open={drillOpen}
          courseLang={courseLang}
          onClose={() => setDrillOpen(false)}
          onCompleted={(msg) => setDrillBanner(msg)}
        />
      )}

      {/* Mocked Target Practice Unlock Modal */}
      <Modal
        open={targetModalOpen}
        onClose={() => setTargetModalOpen(false)}
        title="Target Practice (Super)"
      >
        <div className="flex flex-col items-center text-center">
          <DuoOwl mood="super" size={98} />
          <div className="mt-3 inline-flex items-center gap-1.5 rounded-full bg-[#DDF4FF] px-3 py-1 text-xs font-extrabold text-[#1CB0F6]">
            <Sparkles className="h-3.5 w-3.5" />
            Mocked Super Feature
          </div>
          <p className="mt-3 text-sm font-semibold text-[#777777] dark:text-[#AFAFAF]">
            Target Practice unlocks with Super Duolingo (mocked subscription). Use Practice for Hearts below anytime to answer review questions and earn +1 heart!
          </p>
          <DuoButton
            variant="secondary"
            fullWidth
            className="mt-5"
            onClick={() => setTargetModalOpen(false)}
          >
            Got It
          </DuoButton>
        </div>
      </Modal>

      {/* Mocked Conversation / Collections Modal */}
      <Modal
        open={selectedMock !== null}
        onClose={() => setSelectedMock(null)}
        title={selectedMock?.title ?? "Practice Feature"}
      >
        {selectedMock && (
          <div className="flex flex-col items-center text-center">
            <DuoOwl mood={selectedMock.superTag ? "super" : "idle"} size={96} />
            <div className="mt-3 inline-flex items-center gap-1.5 rounded-full bg-[#DDF4FF] px-3 py-1 text-xs font-extrabold text-[#1CB0F6]">
              <Sparkles className="h-3.5 w-3.5" />
              Mocked Feature
            </div>
            <p className="mt-3 text-sm font-semibold text-[#777777] dark:text-[#AFAFAF]">
              {selectedMock.modalDetail}
            </p>
            <DuoButton
              variant="secondary"
              fullWidth
              className="mt-5"
              onClick={() => setSelectedMock(null)}
            >
              Got It
            </DuoButton>
          </div>
        )}
      </Modal>
    </div>
  );
}
