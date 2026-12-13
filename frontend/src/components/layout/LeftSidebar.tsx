"use client";

/**
 * Responsive navigation chrome matching Duolingo Web (0:00-1:01 of reference video):
 * - Full labeled sidebar on lg+ desktop with expandable MORE popover (Settings, Help/FAQ, Demo Account),
 *   compact icon rail on tablet (md), and bottom nav on mobile.
 */

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useRef, useState } from "react";
import { useUser } from "@/context/UserContext";
import { DuoOwl } from "@/components/mascot/DuoOwl";
import {
  DuolingoTestBadgeIcon,
  SidebarNavIcon,
  type SidebarIconKind,
} from "@/components/layout/SidebarIcons";
import { DuoButton } from "@/components/ui/DuoButton";
import { Modal } from "@/components/ui/Modal";

interface NavItem {
  href: string;
  label: string;
  iconKind: SidebarIconKind;
  mobileVisible?: boolean;
  isMore?: boolean;
}

const NAV_ITEMS: NavItem[] = [
  { href: "/", label: "Learn", iconKind: "learn", mobileVisible: true },
  { href: "/practice", label: "Practice", iconKind: "practice" },
  { href: "/leaderboard", label: "Leaderboards", iconKind: "leaderboard", mobileVisible: true },
  { href: "/quests", label: "Quests", iconKind: "quests" },
  { href: "/shop", label: "Shop", iconKind: "shop", mobileVisible: true },
  { href: "/profile", label: "Profile", iconKind: "profile", mobileVisible: true },
  { href: "/settings", label: "More", iconKind: "more", mobileVisible: true, isMore: true },
];

export function LeftSidebar() {
  const pathname = usePathname();
  const { user, activeCourse } = useUser();
  const [moreOpen, setMoreOpen] = useState(false);
  const [logoutNoticeOpen, setLogoutNoticeOpen] = useState(false);
  const closeTimerRef = useRef<number | null>(null);

  const openMoreMenu = () => {
    if (closeTimerRef.current !== null) {
      window.clearTimeout(closeTimerRef.current);
      closeTimerRef.current = null;
    }
    setMoreOpen(true);
  };

  const scheduleCloseMore = () => {
    closeTimerRef.current = window.setTimeout(() => {
      setMoreOpen(false);
      closeTimerRef.current = null;
    }, 150);
  };

  const initial = user?.display_name?.charAt(0).toUpperCase() || "A";
  const activeCourseLabel = (activeCourse?.title ?? "French").toUpperCase();

  const isActive = (href: string) =>
    href === "/" ? pathname === "/" || pathname === "/learn" : pathname.startsWith(href);

  return (
    <>
      {/* Desktop & Tablet Left Rail (z-40 keeps popovers above main sticky headers) */}
      <aside className="sticky top-0 z-40 hidden h-screen shrink-0 flex-col border-r-2 border-[#E5E5E5] bg-white px-3 py-6 dark:border-[#37464F] dark:bg-[#131F24] md:flex md:w-[84px] lg:w-[232px] lg:px-4 xl:w-[256px]">
        <Link
          href="/"
          className="mb-7 flex items-center justify-center gap-2.5 px-2 lg:justify-start"
        >
          <DuoOwl mood="idle" size={38} className="shrink-0 lg:hidden" />
          <span className="hidden text-[31px] font-black tracking-tight text-[#58CC02] lg:inline">
            duolingo
          </span>
        </Link>

        <nav className="relative flex flex-1 flex-col gap-1.5" aria-label="Primary navigation">
          {NAV_ITEMS.map((item) => {
            const active = isActive(item.href);

            if (item.isMore) {
              return (
                <div
                  key={item.label}
                  className="relative"
                  onMouseEnter={openMoreMenu}
                  onMouseLeave={scheduleCloseMore}
                >
                  <button
                    type="button"
                    aria-expanded={moreOpen}
                    onClick={() => setMoreOpen((prev) => !prev)}
                    className={[
                      "flex w-full items-center justify-center gap-4 rounded-xl border-2 px-3 py-2.5 text-[15px] font-extrabold uppercase tracking-wider transition-colors cursor-pointer lg:justify-start",
                      active || moreOpen
                        ? "border-[#84D8FF] bg-[#DDF4FF] text-[#1CB0F6] dark:border-[#1CB0F6] dark:bg-[#1B333E]"
                        : "border-transparent text-[#777777] hover:bg-[#F7F7F7] dark:text-[#AFAFAF] dark:hover:bg-[#1C2C33]",
                    ].join(" ")}
                  >
                    <SidebarNavIcon kind={item.iconKind} initial={initial} />
                    <span className="hidden lg:inline">{item.label}</span>
                  </button>

                  {moreOpen && (
                    /* Left padding acts as an invisible hover bridge between More button and card */
                    <div className="animate-duo-pop absolute bottom-0 left-full z-50 pl-3">
                      <div className="w-72 overflow-hidden rounded-2xl border-2 border-[#E5E5E5] bg-white shadow-xl dark:border-[#37464F] dark:bg-[#131F24]">
                        <Link
                          href="/practice"
                          onClick={() => setMoreOpen(false)}
                          className="flex items-center gap-3.5 border-b-2 border-[#E5E5E5] px-5 py-4 text-sm font-black uppercase tracking-wider text-[#6F6F6F] transition-colors hover:bg-[#F7F7F7] dark:border-[#37464F] dark:text-[#D8E5EE] dark:hover:bg-[#1D2D35]"
                        >
                          <DuolingoTestBadgeIcon />
                          <span>DUOLINGO {activeCourseLabel} TEST</span>
                        </Link>
                        <div className="py-2">
                          <Link
                            href="/settings?tab=preferences"
                            onClick={() => setMoreOpen(false)}
                            className="block px-5 py-3 text-sm font-black uppercase tracking-wider text-[#6F6F6F] transition-colors hover:bg-[#F7F7F7] dark:text-[#D8E5EE] dark:hover:bg-[#1D2D35]"
                          >
                            Settings
                          </Link>
                          <Link
                            href="/settings?tab=help"
                            onClick={() => setMoreOpen(false)}
                            className="block px-5 py-3 text-sm font-black uppercase tracking-wider text-[#6F6F6F] transition-colors hover:bg-[#F7F7F7] dark:text-[#D8E5EE] dark:hover:bg-[#1D2D35]"
                          >
                            Help
                          </Link>
                          <button
                            type="button"
                            onClick={() => {
                              setMoreOpen(false);
                              setLogoutNoticeOpen(true);
                            }}
                            className="block w-full cursor-pointer px-5 py-3 text-left text-sm font-black uppercase tracking-wider text-[#6F6F6F] transition-colors hover:bg-[#F7F7F7] dark:text-[#D8E5EE] dark:hover:bg-[#1D2D35]"
                          >
                            Log Out
                          </button>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              );
            }

            return (
              <Link
                key={item.href}
                href={item.href}
                className={[
                  "flex items-center justify-center gap-4 rounded-xl border-2 px-3 py-2.5 text-[15px] font-extrabold uppercase tracking-wider transition-colors lg:justify-start",
                  active
                    ? "border-[#84D8FF] bg-[#DDF4FF] text-[#1CB0F6] dark:border-[#1CB0F6] dark:bg-[#1B333E]"
                    : "border-transparent text-[#777777] hover:bg-[#F7F7F7] dark:text-[#AFAFAF] dark:hover:bg-[#1C2C33]",
                ].join(" ")}
              >
                <SidebarNavIcon kind={item.iconKind} initial={initial} />
                <span className="hidden lg:inline">{item.label}</span>
              </Link>
            );
          })}
        </nav>
      </aside>

      {/* Mobile Bottom Tab Bar */}
      <nav
        aria-label="Mobile navigation"
        className="fixed right-0 bottom-0 left-0 z-40 flex items-center justify-around border-t-2 border-[#E5E5E5] bg-white px-2 py-2 dark:border-[#37464F] dark:bg-[#131F24] md:hidden"
      >
        {NAV_ITEMS.filter((item) => item.mobileVisible).map((item) => {
          const active = isActive(item.href);
          return (
            <Link
              key={item.href}
              href={item.href}
              aria-label={item.label}
              className={[
                "flex flex-col items-center justify-center rounded-xl border-2 px-3 py-1.5 transition-colors",
                active
                  ? "border-[#84D8FF] bg-[#DDF4FF] dark:border-[#1CB0F6] dark:bg-[#1B333E]"
                  : "border-transparent",
              ].join(" ")}
            >
              <SidebarNavIcon kind={item.iconKind} initial={initial} />
            </Link>
          );
        })}
      </nav>

      {/* Demo Account / Logout Notice Modal */}
      <Modal
        open={logoutNoticeOpen}
        onClose={() => setLogoutNoticeOpen(false)}
        title="Demo Account Active"
      >
        <div className="text-center">
          <DuoOwl mood="idle" size={92} className="mx-auto" />
          <p className="mt-3 text-sm font-semibold text-[#777777] dark:text-[#AFAFAF]">
            Authentication is simplified to a default seeded learner (@{user?.username ?? "alex_learner"}) so you can jump straight into lessons and streak testing.
          </p>
          <DuoButton
            variant="primary"
            fullWidth
            className="mt-5"
            onClick={() => setLogoutNoticeOpen(false)}
          >
            Continue Learning
          </DuoButton>
        </div>
      </Modal>
    </>
  );
}
