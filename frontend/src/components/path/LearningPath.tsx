"use client";

/**
 * Renders the vertical winding Unit -> Skill -> Lesson path matching Screen Recording 122859.mp4:
 * - Single sticky top Unit header that smoothly updates color and title as you scroll across units
 * - Scroll-to-top button, decorative Chest & Trophy milestones, Jump Here preview modal,
 *   UP NEXT Section 2 card, auto-spinning standing Duo mascot, and Guidebook view.
 */

import Link from "next/link";
import { Fragment, useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import {
  ArrowLeft,
  ArrowUp,
  BookOpen,
  FastForward,
  Lock,
  Trophy,
  Volume2,
} from "lucide-react";
import { api } from "@/lib/api";
import { speakPhrase } from "@/lib/sound";
import { useUser } from "@/context/UserContext";
import type { LearningPath as LearningPathType, Unit } from "@/types";
import { DuoButton } from "@/components/ui/DuoButton";
import { Modal } from "@/components/ui/Modal";
import { DuoOwl } from "@/components/mascot/DuoOwl";
import { SkillNode } from "@/components/path/SkillNode";

const S_CURVE_OFFSETS = [0, -48, -68, -32, 24, 56];

const UNIT_LIP_MAP: Record<string, string> = {
  "#58CC02": "#46A302",
  "#CE82FF": "#A560E8",
  "#00CD9C": "#00A67E",
  "#1CB0F6": "#1899D6",
  "#FF9600": "#D97E00",
  "#FF5CA8": "#D93D86",
};

const GUIDEBOOK_TIPS: Record<string, Array<{ phrase: string; meaning: string }>> = {
  "Unit 1: Foundations & Greetings": [
    { phrase: "Bonjour ! Salut !", meaning: "Hello! Hi!" },
    { phrase: "Ça va ? — Je vais bien.", meaning: "How are you? — I am doing well." },
    { phrase: "Enchanté ! Bonsoir, monsieur.", meaning: "Nice to meet you! Good evening, sir." },
    { phrase: "Un, deux, trois, quatre, cinq.", meaning: "One, two, three, four, five." },
  ],
  "Unit 2: Food & Café": [
    { phrase: "Je voudrais un café.", meaning: "I would like a coffee." },
    { phrase: "Un croissant et de l'eau.", meaning: "A croissant and some water." },
    { phrase: "L'addition, s'il vous plaît.", meaning: "The bill, please." },
    { phrase: "Ça coûte cinq euros.", meaning: "It costs five euros." },
  ],
  "Unit 3: City & Travel": [
    { phrase: "Où est le métro ?", meaning: "Where is the subway?" },
    { phrase: "Tournez à gauche, puis tout droit.", meaning: "Turn left, then straight ahead." },
    { phrase: "Voici mon passeport.", meaning: "Here is my passport." },
    { phrase: "Quelle heure est-il ?", meaning: "What time is it?" },
  ],
  "Unit 4: Hobbies & Daily Life": [
    { phrase: "Je lis un livre.", meaning: "I am reading a book." },
    { phrase: "Nous dînons ensemble.", meaning: "We have dinner together." },
    { phrase: "Je joue au football.", meaning: "I play soccer." },
    { phrase: "Allons à la plage !", meaning: "Let's go to the beach!" },
  ],
  "Unit 5: Family & Home": [
    { phrase: "Voici mon père et ma mère.", meaning: "Here is my father and my mother." },
    { phrase: "Nous aimons notre famille.", meaning: "We love our family." },
    { phrase: "La maison est grande.", meaning: "The house is big." },
    { phrase: "Ouvre la fenêtre, s'il te plaît.", meaning: "Open the window, please." },
  ],
  "Unit 6: Colors & Weather": [
    { phrase: "Le ciel est bleu.", meaning: "The sky is blue." },
    { phrase: "Je porte un chapeau noir.", meaning: "I am wearing a black hat." },
    { phrase: "Il fait beau ce matin.", meaning: "The weather is nice this morning." },
    { phrase: "En hiver, il neige.", meaning: "In winter, it snows." },
  ],
  "Unit 1: German Foundations": [
    { phrase: "Hallo! Guten Morgen!", meaning: "Hello! Good morning!" },
    { phrase: "Danke, bitte.", meaning: "Thank you, please." },
    { phrase: "Ich bin Anna.", meaning: "I am Anna." },
    { phrase: "Ein Kaffee, bitte.", meaning: "A coffee, please." },
  ],
};

function ChestIcon({ unlocked }: { unlocked: boolean }) {
  return (
    <svg width="38" height="32" viewBox="0 0 38 32" fill="none" aria-hidden="true">
      <rect x="3" y="11" width="32" height="18" rx="4" fill={unlocked ? "#FFC800" : "#CECECE"} />
      <path d="M5 11 C5 5 11 3 19 3 C27 3 33 5 33 11 Z" fill={unlocked ? "#FF9600" : "#BDBDBD"} />
      <rect x="3" y="10" width="32" height="3.5" fill={unlocked ? "#E58700" : "#9E9E9E"} />
      <rect x="16.5" y="9.5" width="5" height="7" rx="2" fill={unlocked ? "#FFF3B0" : "#E5E5E5"} />
    </svg>
  );
}

export function LearningPath() {
  const { user, refreshUser, preferences } = useUser();
  const [pathData, setPathData] = useState<LearningPathType | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [openSkillId, setOpenSkillId] = useState<number | null>(null);
  const [openMilestoneKey, setOpenMilestoneKey] = useState<string | null>(null);
  const [guideUnit, setGuideUnit] = useState<Unit | null>(null);
  const [jumpModalUnit, setJumpModalUnit] = useState<Unit | null>(null);
  const [owlCheer, setOwlCheer] = useState(false);
  const [activeUnitIndex, setActiveUnitIndex] = useState(0);
  const [showScrollTop, setShowScrollTop] = useState(false);

  const unitSectionRefs = useRef<Array<HTMLElement | null>>([]);

  useLayoutEffect(() => {
    return () => {
      setOpenSkillId(null);
      setOpenMilestoneKey(null);
      setJumpModalUnit(null);
    };
  }, []);

  const loadPath = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await api.getPath();
      setPathData(data);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Could not load your learning path.",
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    api
      .getPath()
      .then((data) => {
        if (active) {
          setPathData(data);
          setActiveUnitIndex(0);
          setError(null);
        }
      })
      .catch((err) => {
        if (active) {
          setError(
            err instanceof Error ? err.message : "Could not load your learning path.",
          );
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [user?.active_course_id]);

  // Keep the single sticky Unit banner synced with whichever unit occupies the viewport top.
  useEffect(() => {
    if (!pathData || guideUnit) return;

    const handleScroll = () => {
      const triggerY = window.innerWidth >= 1024 ? 148 : 190;
      let nextIdx = 0;
      unitSectionRefs.current.forEach((sectionEl, idx) => {
        if (sectionEl && sectionEl.getBoundingClientRect().top <= triggerY) {
          nextIdx = idx;
        }
      });
      setActiveUnitIndex(nextIdx);
      setShowScrollTop(window.scrollY > 280);
    };

    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });
    window.addEventListener("resize", handleScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", handleScroll);
      window.removeEventListener("resize", handleScroll);
    };
  }, [pathData, guideUnit]);

  if (loading && !pathData) {
    return (
      <div className="space-y-6">
        <div className="h-24 animate-pulse rounded-2xl bg-[#E5E5E5] dark:bg-[#22353E]" />
        <div className="flex flex-col items-center gap-8 py-4">
          {[0, -44, 44, 0].map((x, idx) => (
            <div
              key={idx}
              style={{ transform: `translateX(${x}px)` }}
              className="h-20 w-20 animate-pulse rounded-full bg-[#E5E5E5] dark:bg-[#22353E]"
            />
          ))}
        </div>
      </div>
    );
  }

  if (error || !pathData) {
    return (
      <div className="rounded-2xl border-2 border-[#E5E5E5] bg-white p-8 text-center dark:border-[#37464F] dark:bg-[#1A2B32]">
        <DuoOwl mood="sad" size={92} className="mx-auto" />
        <h2 className="mt-3 text-lg font-extrabold">Unable to reach learning server</h2>
        <p className="mt-1 text-sm font-semibold text-[#777777] dark:text-[#AFAFAF]">
          {error || "Make sure your FastAPI server is running on port 8000."}
        </p>
        <DuoButton
          className="mt-5"
          onClick={() => {
            void refreshUser();
            void loadPath();
          }}
        >
          Retry Connection
        </DuoButton>
      </div>
    );
  }

  // In-column Guidebook view matching frames 0:17-0:24 of the reference video.
  if (guideUnit) {
    const tips = GUIDEBOOK_TIPS[guideUnit.title] ?? [];
    return (
      <div className="animate-duo-pop flex flex-col gap-6 pb-8">
        <button
          type="button"
          onClick={() => setGuideUnit(null)}
          className="inline-flex w-fit items-center gap-2 text-sm font-extrabold uppercase tracking-wider text-[#AFAFAF] hover:text-[#3C3C3C] dark:hover:text-white cursor-pointer"
        >
          <ArrowLeft className="h-4 w-4 stroke-[2.5]" />
          Back
        </button>

        <div className="flex items-center gap-4 border-b-2 border-[#E5E5E5] pb-5 dark:border-[#37464F]">
          <DuoOwl mood="happy" size={86} className="shrink-0" />
          <div>
            <h1 className="text-2xl font-black text-[#3C3C3C] dark:text-[#F1F7FB]">
              Unit {guideUnit.order_index} Guidebook
            </h1>
            <p className="mt-1 text-sm font-bold text-[#777777] dark:text-[#AFAFAF]">
              Explore grammar tips and key phrases for {guideUnit.title.replace(/^Unit \d+:\s*/, "")}
            </p>
          </div>
        </div>

        <section className="space-y-3">
          <h2 className="text-xs font-black uppercase tracking-wider text-[#1CB0F6]">
            Key Phrases
          </h2>
          {tips.map((tip) => (
            <div
              key={tip.phrase}
              className="flex items-start gap-3.5 rounded-2xl border-2 border-[#E5E5E5] bg-white p-4 dark:border-[#37464F] dark:bg-[#1A2B32]"
            >
              <button
                type="button"
                onClick={() =>
                  speakPhrase(tip.phrase, pathData.course.language_code, preferences.soundEffects)
                }
                aria-label={`Speak ${tip.phrase}`}
                className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-[#1CB0F6] hover:bg-[#DDF4FF] dark:hover:bg-[#1E3540] cursor-pointer"
              >
                <Volume2 className="h-5 w-5 stroke-[2.5]" />
              </button>
              <div>
                <p className="text-base font-extrabold text-[#3C3C3C] dark:text-[#F1F7FB]">
                  {tip.phrase}
                </p>
                <p className="mt-0.5 text-sm font-semibold text-[#777777] dark:text-[#AFAFAF]">
                  {tip.meaning}
                </p>
              </div>
            </div>
          ))}
        </section>
      </div>
    );
  }

  const firstAvailableSkill =
    pathData.units.flatMap((u) => u.skills).find((s) => s.status === "available") ?? null;
  const nextAvailableLessonId =
    firstAvailableSkill?.lessons.find((l) => !l.is_completed && !l.is_locked)?.id ??
    pathData.units[0]?.skills[0]?.lessons[0]?.id ??
    1;

  const activeUnit = pathData.units[activeUnitIndex] ?? pathData.units[0];
  const activeLipColor = UNIT_LIP_MAP[activeUnit.color_hex] ?? "#46A302";

  return (
    <div className="relative flex flex-col pb-12">
      {/* Single Dynamic Sticky Unit Header that morphs across units while scrolling */}
      <div className="sticky top-[52px] z-20 -mx-2 -mt-2 bg-white/95 px-2 pt-2 pb-4 backdrop-blur-xs dark:bg-[#131F24]/95 lg:top-0 lg:-mt-6 lg:pt-6">
        <div
          style={{
            backgroundColor: activeUnit.color_hex,
            borderBottomColor: activeLipColor,
          }}
          className="flex w-full items-center justify-between gap-4 rounded-2xl border-b-4 px-5 py-4 text-white shadow-sm transition-colors duration-300"
        >
          <div className="min-w-0">
            <p className="inline-flex items-center gap-1.5 text-sm font-black uppercase tracking-[0.06em] text-white/85">
              <ArrowLeft className="h-4 w-4 stroke-[3]" />
              <span>Section 1, Unit {activeUnit.order_index}</span>
            </p>
            <h2 className="mt-0.5 truncate text-[22px] font-black leading-tight tracking-tight sm:text-[24px]">
              {activeUnit.title.replace(/^Unit \d+:\s*/, "")}
            </h2>
          </div>

          <button
            type="button"
            onClick={() => setGuideUnit(activeUnit)}
            className="flex shrink-0 items-center gap-2 rounded-2xl border-2 border-black/15 border-b-4 bg-black/10 px-4 py-2.5 text-sm font-black uppercase tracking-wider text-white transition-all hover:bg-black/15 active:translate-y-[2px] active:border-b-2 cursor-pointer"
          >
            <BookOpen className="h-4 w-4 stroke-[2.5]" />
            <span>Guidebook</span>
          </button>
        </div>
      </div>

      {/* Scrollable Winding Sections */}
      <div className="flex flex-col gap-6 pt-2">
        {pathData.units.map((unit, unitIndex) => {
          const lipColor = UNIT_LIP_MAP[unit.color_hex] ?? "#46A302";
          const isUnitLocked = unit.skills.every((skill) => skill.status === "locked");
          const isUnitCompleted = unit.skills.every((skill) => skill.status === "completed");

          return (
            <section
              key={unit.id}
              ref={(el) => {
                unitSectionRefs.current[unitIndex] = el;
              }}
              className="flex flex-col items-center"
            >
              {unitIndex > 0 && (
                <div className="mt-2 mb-6 flex w-full flex-col items-center gap-5">
                  <div className="flex w-full items-center gap-4 text-center text-base font-extrabold text-[#AFAFAF]">
                    <div className="h-[2px] flex-1 bg-[#E5E5E5] dark:bg-[#37464F]" />
                    <span>{unit.description}</span>
                    <div className="h-[2px] flex-1 bg-[#E5E5E5] dark:bg-[#37464F]" />
                  </div>

                  {/* "JUMP HERE?" milestone button matching frames 0:11 & 0:24 */}
                  {isUnitLocked && (
                    <div className="relative flex flex-col items-center">
                      <div
                        style={{ color: unit.color_hex }}
                        className="relative mb-2 rounded-xl border-2 border-[#E5E5E5] bg-white px-4 py-1.5 text-[13px] font-black uppercase tracking-wider shadow-xs dark:border-[#37464F] dark:bg-[#1A2B32]"
                      >
                        Jump here?
                        <span className="absolute -bottom-[7px] left-1/2 h-3 w-3 -translate-x-1/2 rotate-45 border-r-2 border-b-2 border-[#E5E5E5] bg-white dark:border-[#37464F] dark:bg-[#1A2B32]" />
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          setOpenSkillId(null);
                          setOpenMilestoneKey(null);
                          setJumpModalUnit(unit);
                        }}
                        style={{
                          backgroundColor: unit.color_hex,
                          borderBottomColor: lipColor,
                        }}
                        aria-label={`Jump to Unit ${unit.order_index}`}
                        className="flex h-[60px] w-[68px] items-center justify-center rounded-full border-b-[6px] text-white shadow-sm transition-transform hover:brightness-105 active:translate-y-[2px] active:border-b-[3px] cursor-pointer"
                      >
                        <FastForward className="h-6 w-6 fill-white stroke-white" />
                      </button>
                    </div>
                  )}
                </div>
              )}

              {/* Winding Skill Nodes + Chest / Trophy Milestones + Auto-Spinning Owl */}
              <div className="relative flex w-full flex-col items-center gap-5">
                {unitIndex === 0 ? (
                  <button
                    type="button"
                    onClick={() => {
                      setOwlCheer(true);
                      window.setTimeout(() => setOwlCheer(false), 1000);
                    }}
                    title="Tap Duo!"
                    className="absolute top-28 right-6 hidden cursor-pointer sm:block md:right-14"
                  >
                    <DuoOwl mood={owlCheer ? "celebrate" : "spin"} size={116} />
                  </button>
                ) : (
                  <div
                    className={[
                      "pointer-events-none absolute top-28 hidden opacity-95 sm:block",
                      unitIndex % 2 === 1 ? "left-6 md:left-12" : "right-6 md:right-12",
                    ].join(" ")}
                  >
                    <DuoOwl
                      mood={unitIndex % 2 === 1 ? "happy" : "super"}
                      spinLoop
                      size={94}
                    />
                  </div>
                )}

                {unit.skills.map((skill, skillIndex) => {
                  const offsetX = S_CURVE_OFFSETS[skillIndex % S_CURVE_OFFSETS.length];
                  const chestUnlocked = skill.status === "completed";
                  const chestKey = `chest-${unit.id}-${skill.id}`;

                  return (
                    <Fragment key={skill.id}>
                      <SkillNode
                        skill={skill}
                        unitColor={unit.color_hex}
                        offsetX={offsetX}
                        isCurrentFocus={skill.id === firstAvailableSkill?.id}
                        isOpen={openSkillId === skill.id}
                        hearts={user?.hearts ?? 5}
                        onToggle={() => {
                          setOpenMilestoneKey(null);
                          setOpenSkillId((prev) => (prev === skill.id ? null : skill.id));
                        }}
                      />

                      {skillIndex === 0 && unit.skills.length > 1 && (
                        <div
                          className="relative flex flex-col items-center"
                          style={{ transform: "translateX(-58px)" }}
                        >
                          <button
                            type="button"
                            onClick={() => {
                              setOpenSkillId(null);
                              setOpenMilestoneKey((prev) => (prev === chestKey ? null : chestKey));
                            }}
                            aria-label="Unit treasure chest"
                            className={[
                              "flex h-[62px] w-[70px] items-center justify-center rounded-2xl border-b-[6px] transition-transform active:translate-y-[2px] active:border-b-[3px] cursor-pointer",
                              chestUnlocked
                                ? "border-[#D69200] bg-[#FFF3D6] shadow-xs dark:bg-[#3A2B12]"
                                : "border-[#CECECE] bg-[#E5E5E5] dark:border-[#24323A] dark:bg-[#2F414A]",
                            ].join(" ")}
                          >
                            <ChestIcon unlocked={chestUnlocked} />
                          </button>

                          {openMilestoneKey === chestKey && (
                            <div className="animate-duo-pop z-20 mt-2 w-[230px] rounded-2xl border-2 border-[#E5E5E5] bg-white p-3 text-center text-xs font-bold text-[#777777] shadow-lg dark:border-[#37464F] dark:bg-[#1A2B32] dark:text-[#AFAFAF]">
                              {chestUnlocked
                                ? `Milestone chest opened! Nice progress in ${skill.title}!`
                                : `Complete ${skill.title} above to unlock this treasure chest!`}
                            </div>
                          )}
                        </div>
                      )}
                    </Fragment>
                  );
                })}

                {/* End-of-unit Trophy disc matching frames 0:06 & 0:44 */}
                <div
                  className="relative flex flex-col items-center pb-3"
                  style={{ transform: "translateX(28px)" }}
                >
                  <button
                    type="button"
                    onClick={() => {
                      const trophyKey = `trophy-${unit.id}`;
                      setOpenSkillId(null);
                      setOpenMilestoneKey((prev) => (prev === trophyKey ? null : trophyKey));
                    }}
                    aria-label={`Unit ${unit.order_index} trophy`}
                    className={[
                      "flex h-[62px] w-[70px] items-center justify-center rounded-full border-b-[6px] transition-transform active:translate-y-[2px] active:border-b-[3px] cursor-pointer",
                      isUnitCompleted
                        ? "border-[#D69200] bg-[#FFC800] text-white shadow-sm"
                        : "border-[#CECECE] bg-[#E5E5E5] text-[#AFAFAF] dark:border-[#24323A] dark:bg-[#2F414A] dark:text-[#637682]",
                    ].join(" ")}
                  >
                    <Trophy className="h-7 w-7 stroke-[2.5]" />
                  </button>

                  {openMilestoneKey === `trophy-${unit.id}` && (
                    <div className="animate-duo-pop z-20 mt-2 w-[230px] rounded-2xl border-2 border-[#E5E5E5] bg-white p-3 text-center text-xs font-bold text-[#777777] shadow-lg dark:border-[#37464F] dark:bg-[#1A2B32] dark:text-[#AFAFAF]">
                      {isUnitCompleted
                        ? `Unit ${unit.order_index} mastered!`
                        : `Complete all skills in Unit ${unit.order_index} to earn this trophy.`}
                    </div>
                  )}
                </div>
              </div>
            </section>
          );
        })}

        {/* Bottom Section 2 Teaser Card matching frame 0:45 */}
        <section className="mt-4 rounded-2xl border-2 border-[#E5E5E5] bg-white px-6 py-7 text-center dark:border-[#37464F] dark:bg-[#1A2B32]">
          <span className="inline-block rounded-lg bg-[#E5E5E5] px-2.5 py-1 text-[11px] font-black uppercase tracking-wider text-[#777777] dark:bg-[#2A3B44] dark:text-[#AFAFAF]">
            Up Next
          </span>
          <div className="mt-3 flex items-center justify-center gap-2 text-xl font-black text-[#3C3C3C] dark:text-[#F1F7FB]">
            <Lock className="h-5 w-5 text-[#AFAFAF]" />
            <span>Section 2</span>
          </div>
          <p className="mx-auto mt-2 max-w-sm text-sm font-semibold text-[#777777] dark:text-[#AFAFAF]">
            Learn longer conversations, storytelling phrases, and grammar concepts in the next chapter!
          </p>
        </section>
      </div>

      {/* Floating Scroll-to-Top Arrow Button matching frames 0:07-0:45 */}
      {showScrollTop && (
        <div className="pointer-events-none sticky bottom-20 z-30 mt-4 flex justify-end md:bottom-6">
          <button
            type="button"
            onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
            aria-label="Scroll back to top"
            className="animate-duo-pop pointer-events-auto flex h-12 w-12 items-center justify-center rounded-2xl border-2 border-[#E5E5E5] border-b-4 bg-white text-[#1CB0F6] shadow-md transition-transform hover:bg-[#F7F7F7] active:translate-y-[2px] active:border-b-2 dark:border-[#37464F] dark:bg-[#1A2B32] cursor-pointer"
          >
            <ArrowUp className="h-5 w-5 stroke-[3]" />
          </button>
        </div>
      )}

      {/* Jump Here Preview Modal matching frames 0:15-0:19 */}
      <Modal
        open={jumpModalUnit !== null}
        onClose={() => setJumpModalUnit(null)}
        title={jumpModalUnit ? `Unlock Unit ${jumpModalUnit.order_index}` : "Jump Ahead"}
      >
        {jumpModalUnit && (
          <div className="flex flex-col items-center text-center">
            <div className="relative flex flex-col items-center">
              <DuoOwl mood="happy" size={108} />
              <div
                style={{ backgroundColor: jumpModalUnit.color_hex }}
                className="-mt-3 flex h-7 w-28 items-center justify-center rounded-full shadow-xs"
              >
                <span className="text-[11px] font-black uppercase tracking-wider text-white">
                  Unit {jumpModalUnit.order_index}
                </span>
              </div>
            </div>

            <h3 className="mt-4 text-xl font-black text-[#3C3C3C] dark:text-[#F1F7FB]">
              Ready for Unit {jumpModalUnit.order_index}:{" "}
              {jumpModalUnit.title.replace(/^Unit \d+:\s*/, "")}?
            </h3>
            <p className="mt-1.5 text-sm font-semibold text-[#777777] dark:text-[#AFAFAF]">
              Complete the active lessons ahead of you to unlock this unit sequentially and keep your streak growing!
            </p>

            <div className="mt-6 flex w-full flex-col gap-2.5 sm:flex-row">
              <DuoButton
                variant="outline"
                fullWidth
                onClick={() => setJumpModalUnit(null)}
              >
                Maybe Later
              </DuoButton>
              <Link href={`/lesson/${nextAvailableLessonId}`} className="w-full">
                <DuoButton variant="secondary" fullWidth>
                  Let&apos;s Go
                </DuoButton>
              </Link>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
