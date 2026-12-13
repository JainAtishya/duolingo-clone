"use client";

/**
 * Learner Profile page matching screenshots:
 * - Sky/slate hero avatar silhouette box with edit button
 * - Live backend identity, joined date, active/enrolled course flags, 2x2 Statistics grid
 * - Live backend tiered Achievements card box (Wildfire, Sage, Champion, Scholar, Sharpshooter)
 *   with expandable VIEW ALL toggle and progress counters.
 */

import { useEffect, useState, type ComponentType } from "react";
import {
  Award,
  ChevronRight,
  Flame,
  Mail,
  Pencil,
  Search,
  Shield,
  Sparkles,
  Target,
  Trophy,
  Zap,
} from "lucide-react";
import { api } from "@/lib/api";
import { useUser } from "@/context/UserContext";
import type { Achievement, CourseSummary } from "@/types";
import { DuoButton } from "@/components/ui/DuoButton";
import { Modal } from "@/components/ui/Modal";
import { DuoOwl } from "@/components/mascot/DuoOwl";

const ACHIEVEMENT_STYLE: Record<
  string,
  { bg: string; icon: ComponentType<{ className?: string }> }
> = {
  flame: { bg: "#FF4B4B", icon: Flame },
  zap: { bg: "#58CC02", icon: Sparkles },
  shield: { bg: "#CE82FF", icon: Shield },
  trophy: { bg: "#FFC800", icon: Trophy },
  target: { bg: "#1CB0F6", icon: Target },
};

function CourseMiniFlag({ slug }: { slug: string }) {
  if (slug === "german") {
    return (
      <span
        title="German"
        className="inline-flex h-5 w-7 overflow-hidden rounded border border-black/15 shadow-xs"
      >
        <span className="flex h-full w-full flex-col">
          <span className="flex-1 bg-[#1F1F1F]" />
          <span className="flex-1 bg-[#DD0000]" />
          <span className="flex-1 bg-[#FFCE00]" />
        </span>
      </span>
    );
  }
  return (
    <span
      title="French"
      className="inline-flex h-5 w-7 overflow-hidden rounded border border-black/15 shadow-xs"
    >
      <span className="flex h-full w-full">
        <span className="flex-1 bg-[#0055A4]" />
        <span className="flex-1 bg-white" />
        <span className="flex-1 bg-[#EF4135]" />
      </span>
    </span>
  );
}

export default function ProfilePage() {
  const { user, loading: userLoading } = useUser();

  const [achievements, setAchievements] = useState<Achievement[]>([]);
  const [courses, setCourses] = useState<CourseSummary[]>([]);
  const [loading, setLoading] = useState(true);
  const [showAllAchievements, setShowAllAchievements] = useState(false);
  const [socialModal, setSocialModal] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    Promise.all([api.getAchievements(), api.getPath()])
      .then(([achList, pathData]) => {
        if (!active) return;
        setAchievements(achList);
        setCourses(pathData.available_courses);
      })
      .catch(() => undefined)
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [user?.active_course_id, user?.xp, user?.streak_days, user?.completed_lessons_count]);

  if (userLoading || loading || !user) {
    return (
      <div className="flex min-h-[55vh] flex-col items-center justify-center">
        <DuoOwl mood="idle" size={96} />
        <p className="mt-3 text-sm font-extrabold text-[#777777] dark:text-[#AFAFAF]">
          Loading learner profile...
        </p>
      </div>
    );
  }

  const joinedLabel = new Date(user.joined_at).toLocaleDateString("en-US", {
    month: "long",
    year: "numeric",
  });
  const visibleAchievements = showAllAchievements ? achievements : achievements.slice(0, 3);

  return (
    <div className="space-y-8 pb-8">
      {/* Avatar Silhouette Hero Banner matching screenshot */}
      <section>
        <div className="relative flex h-52 items-end justify-center overflow-hidden rounded-2xl bg-[#DDF4FF] dark:bg-[#202F36]">
          <svg
            width="170"
            height="170"
            viewBox="0 0 170 170"
            fill="none"
            className="translate-y-2"
            aria-label="Learner avatar silhouette"
          >
            <path
              d="M85 26 C64 26 51 40 51 60 C51 74 58 84 68 90 C44 98 30 118 28 158 L142 158 C140 118 126 98 102 90 C112 84 119 74 119 60 C119 40 106 26 85 26 Z"
              fill="#97D3F0"
              fillOpacity="0.45"
              stroke="#1CB0F6"
              strokeWidth="3.5"
              strokeDasharray="10 7"
            />
            <path
              d="M85 61 V75 M78 68 H92"
              stroke="#1E293B"
              strokeWidth="4"
              strokeLinecap="round"
              className="dark:stroke-[#131F24]"
            />
          </svg>

          <button
            type="button"
            aria-label="Edit profile"
            onClick={() =>
              setSocialModal(
                "Avatar & account editing is simplified for this default seeded learner.",
              )
            }
            className="absolute top-4 right-4 flex h-10 w-10 items-center justify-center rounded-xl border-2 border-[#BCE5FA] bg-white text-[#1CB0F6] shadow-xs transition-colors hover:bg-[#F7FCFF] dark:border-[#37464F] dark:bg-[#131F24] dark:text-[#F1F7FB] cursor-pointer"
          >
            <Pencil className="h-4 w-4 stroke-[2.5]" />
          </button>
        </div>

        {/* Learner Identity Block directly below banner */}
        <div className="mt-5 border-b-2 border-[#E5E5E5] pb-5 dark:border-[#37464F]">
          <h1 className="text-2xl font-black text-[#3C3C3C] dark:text-[#F1F7FB]">
            {user.display_name}
          </h1>
          <p className="text-sm font-semibold text-[#777777] dark:text-[#AFAFAF]">
            {user.username}
          </p>
          <p className="mt-1 text-sm font-semibold text-[#777777] dark:text-[#AFAFAF]">
            Joined {joinedLabel}
          </p>

          <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-4 text-sm font-extrabold text-[#1CB0F6]">
              <button
                type="button"
                onClick={() =>
                  setSocialModal("Friends, following, and social feeds are mocked placeholders.")
                }
                className="hover:underline cursor-pointer"
              >
                0 Following
              </button>
              <button
                type="button"
                onClick={() =>
                  setSocialModal("Friends, followers, and social feeds are mocked placeholders.")
                }
                className="hover:underline cursor-pointer"
              >
                0 Followers
              </button>
            </div>

            <div className="flex items-center gap-2">
              {courses.map((course) => (
                <CourseMiniFlag key={course.id} slug={course.slug} />
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 2x2 Statistics Grid matching screenshots (100% live from backend) */}
      <section>
        <h2 className="mb-3 text-xl font-black text-[#3C3C3C] dark:text-[#F1F7FB]">
          Statistics
        </h2>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div className="flex items-center gap-3.5 rounded-2xl border-2 border-[#E5E5E5] bg-white px-4 py-3.5 dark:border-[#37464F] dark:bg-[#131F24]">
            <Flame className="h-7 w-7 shrink-0 fill-[#FF9600] text-[#FF9600]" />
            <div>
              <p className="text-lg font-black text-[#3C3C3C] dark:text-[#F1F7FB]">
                {user.streak_days}
              </p>
              <p className="text-xs font-bold text-[#777777] dark:text-[#AFAFAF]">Day streak</p>
            </div>
          </div>

          <div className="flex items-center gap-3.5 rounded-2xl border-2 border-[#E5E5E5] bg-white px-4 py-3.5 dark:border-[#37464F] dark:bg-[#131F24]">
            <Zap className="h-7 w-7 shrink-0 fill-[#FFC800] text-[#FF9600]" />
            <div>
              <p className="text-lg font-black text-[#3C3C3C] dark:text-[#F1F7FB]">
                {user.xp}
              </p>
              <p className="text-xs font-bold text-[#777777] dark:text-[#AFAFAF]">Total XP</p>
            </div>
          </div>

          <div className="relative flex items-center gap-3.5 rounded-2xl border-2 border-[#E5E5E5] bg-white px-4 py-3.5 dark:border-[#37464F] dark:bg-[#131F24]">
            <span className="absolute -top-2.5 right-3 rounded-md bg-[#FF9600] px-2 py-0.5 text-[10px] font-black uppercase text-white shadow-2xs">
              Week 1
            </span>
            <Shield className="h-7 w-7 shrink-0 fill-[#CD7F32] text-[#A46020]" />
            <div>
              <p className="text-lg font-black text-[#3C3C3C] dark:text-[#F1F7FB]">
                {user.current_league}
              </p>
              <p className="text-xs font-bold text-[#777777] dark:text-[#AFAFAF]">
                Current league
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3.5 rounded-2xl border-2 border-[#E5E5E5] bg-white px-4 py-3.5 dark:border-[#37464F] dark:bg-[#131F24]">
            <Award className="h-7 w-7 shrink-0 text-[#AFAFAF] dark:text-[#6E808A]" />
            <div>
              <p className="text-lg font-black text-[#3C3C3C] dark:text-[#F1F7FB]">
                {user.top_3_finishes}
              </p>
              <p className="text-xs font-bold text-[#777777] dark:text-[#AFAFAF]">
                Top 3 finishes
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Tiered Achievements Card matching screenshot */}
      <section>
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-xl font-black text-[#3C3C3C] dark:text-[#F1F7FB]">
            Achievements
          </h2>
          {achievements.length > 3 && (
            <button
              type="button"
              onClick={() => setShowAllAchievements((v) => !v)}
              className="text-xs font-black uppercase tracking-wider text-[#1CB0F6] hover:underline cursor-pointer"
            >
              {showAllAchievements ? "Show less" : "View all"}
            </button>
          )}
        </div>

        <div className="divide-y-2 divide-[#E5E5E5] overflow-hidden rounded-2xl border-2 border-[#E5E5E5] bg-white dark:divide-[#37464F] dark:border-[#37464F] dark:bg-[#131F24]">
          {visibleAchievements.map((ach) => {
            const theme = ACHIEVEMENT_STYLE[ach.icon_name] ?? ACHIEVEMENT_STYLE.trophy;
            const Icon = theme.icon;
            const pct = Math.min(100, Math.round((ach.progress / Math.max(1, ach.target)) * 100));

            return (
              <div key={ach.id} className="flex items-start gap-3 p-4 sm:items-center sm:gap-4 sm:p-5">
                <div
                  style={{ backgroundColor: theme.bg }}
                  className="flex h-[80px] w-[68px] shrink-0 flex-col items-center justify-between rounded-2xl pt-2.5 pb-2 text-white shadow-xs sm:h-[88px] sm:w-[76px] sm:pt-3"
                >
                  <Icon className="h-8 w-8 stroke-[2.2] sm:h-9 sm:w-9" />
                  <span className="text-[10px] font-black uppercase tracking-wider text-black/70">
                    Level {ach.level}
                  </span>
                </div>

                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h3 className="text-base font-black text-[#3C3C3C] dark:text-[#F1F7FB]">
                      {ach.title}
                    </h3>
                    <span className="shrink-0 text-xs font-extrabold text-[#777777] dark:text-[#AFAFAF]">
                      {ach.progress}/{ach.target}
                    </span>
                  </div>

                  <div className="my-2.5 h-3.5 w-full overflow-hidden rounded-full bg-[#E5E5E5] dark:bg-[#2A3B44]">
                    <div
                      className="h-full rounded-full bg-[#FFC800] transition-all duration-500"
                      style={{ width: `${pct}%` }}
                    />
                  </div>

                  <p className="text-sm font-semibold text-[#777777] dark:text-[#AFAFAF]">
                    {ach.description}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Mobile-only Add Friends Section (< lg renders in RightPanel on desktop) */}
      <section className="rounded-2xl border-2 border-[#E5E5E5] bg-white p-5 dark:border-[#37464F] dark:bg-[#131F24] lg:hidden">
        <h3 className="mb-3 text-base font-black text-[#3C3C3C] dark:text-[#F1F7FB]">Add friends</h3>
        <div className="space-y-1">
          <button
            type="button"
            onClick={() =>
              setSocialModal("Friend search is a mocked social placeholder per assignment scope.")
            }
            className="flex w-full items-center justify-between rounded-xl px-2 py-2.5 text-left text-sm font-extrabold text-[#3C3C3C] hover:bg-[#F7F7F7] dark:text-[#F1F7FB] dark:hover:bg-[#1A2B32] cursor-pointer"
          >
            <span className="flex items-center gap-3">
              <Search className="h-5 w-5 text-[#1CB0F6]" />
              <span>Find friends</span>
            </span>
            <ChevronRight className="h-4 w-4 text-[#AFAFAF]" />
          </button>
          <button
            type="button"
            onClick={() =>
              setSocialModal("Invite links are a mocked social placeholder per assignment scope.")
            }
            className="flex w-full items-center justify-between rounded-xl px-2 py-2.5 text-left text-sm font-extrabold text-[#3C3C3C] hover:bg-[#F7F7F7] dark:text-[#F1F7FB] dark:hover:bg-[#1A2B32] cursor-pointer"
          >
            <span className="flex items-center gap-3">
              <Mail className="h-5 w-5 text-[#58CC02]" />
              <span>Invite friends</span>
            </span>
            <ChevronRight className="h-4 w-4 text-[#AFAFAF]" />
          </button>
        </div>
      </section>

      <Modal
        open={socialModal !== null}
        onClose={() => setSocialModal(null)}
        title="Profile & Friends"
      >
        <div className="flex flex-col items-center text-center">
          <DuoOwl mood="idle" size={92} />
          <p className="mt-3 text-sm font-semibold text-[#777777] dark:text-[#AFAFAF]">
            {socialModal}
          </p>
          <DuoButton
            variant="secondary"
            fullWidth
            className="mt-5"
            onClick={() => setSocialModal(null)}
          >
            Got It
          </DuoButton>
        </div>
      </Modal>
    </div>
  );
}
