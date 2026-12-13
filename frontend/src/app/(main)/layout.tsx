"use client";

/**
 * Shared 3-column Duolingo shell for main app routes (Learn, Leaderboard, Profile, Shop, Settings).
 * Isolated inside the (main) Route Group so /lesson/[id] can render full-screen without sidebars.
 */

import type { ReactNode } from "react";
import { LeftSidebar } from "@/components/layout/LeftSidebar";
import { RightPanel } from "@/components/layout/RightPanel";
import { StatsStrip } from "@/components/layout/StatsStrip";

export default function MainLayout({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-screen overflow-x-clip bg-white text-[#3C3C3C] dark:bg-[#131F24] dark:text-[#F1F7FB]">
      <LeftSidebar />

      <div className="flex min-w-0 flex-1 justify-center gap-2 lg:gap-4">
        <main className="flex min-h-screen min-w-0 w-full max-w-[600px] flex-1 flex-col px-4 pt-0 pb-24 md:px-6 md:pt-0 md:pb-8 lg:py-6">
          {/* Show StatsStrip on mobile and tablet whenever the right rail is hidden (< lg). */}
          <div className="sticky top-0 z-30 -mx-4 mb-4 border-b-2 border-[#E5E5E5] bg-white/95 px-4 py-2.5 backdrop-blur-xs dark:border-[#37464F] dark:bg-[#131F24]/95 md:-mx-6 md:px-6 lg:hidden">
            <StatsStrip />
          </div>

          {children}
        </main>

        <RightPanel />
      </div>
    </div>
  );
}
