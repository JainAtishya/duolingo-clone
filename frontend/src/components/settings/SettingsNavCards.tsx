"use client";

/**
 * Right-rail navigation cards displayed across /settings tabs
 * (Account, Subscription, Support, and Demo Log Out trigger).
 */

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { DuoButton } from "@/components/ui/DuoButton";

const SETTINGS_ACCOUNT_LINKS = [
  { key: "preferences", label: "Preferences" },
  { key: "profile", label: "Profile" },
  { key: "notifications", label: "Notifications" },
  { key: "courses", label: "Courses" },
  { key: "goal", label: "Daily XP goal" },
  { key: "schools", label: "Duolingo for Schools" },
  { key: "social", label: "Social accounts" },
  { key: "privacy", label: "Privacy settings" },
];

export function SettingsNavCards({ onOpenLogout }: { onOpenLogout: () => void }) {
  const searchParams = useSearchParams();
  const activeTab = searchParams.get("tab") ?? "preferences";

  const linkClass = (key: string) =>
    [
      "block rounded-xl px-3 py-2 text-[15px] font-extrabold transition-colors",
      activeTab === key
        ? "bg-[#F0F0F0] text-[#3C3C3C] dark:bg-[#1E2E35] dark:text-white"
        : "text-[#3C3C3C]/80 hover:bg-[#F7F7F7] dark:text-[#DCE6EC] dark:hover:bg-[#1A2B32]",
    ].join(" ");

  return (
    <div className="space-y-4">
      <div className="rounded-2xl border-2 border-[#E5E5E5] bg-white p-5 dark:border-[#37464F] dark:bg-[#131F24]">
        <h3 className="mb-2.5 px-3 text-[18px] font-black text-[#3C3C3C] dark:text-[#F1F7FB]">
          Account
        </h3>
        <nav className="space-y-0.5">
          {SETTINGS_ACCOUNT_LINKS.map((item) => (
            <Link
              key={item.key}
              href={`/settings?tab=${item.key}`}
              className={linkClass(item.key)}
            >
              {item.label}
            </Link>
          ))}
        </nav>
      </div>

      <div className="rounded-2xl border-2 border-[#E5E5E5] bg-white p-5 dark:border-[#37464F] dark:bg-[#131F24]">
        <h3 className="mb-2.5 px-3 text-[18px] font-black text-[#3C3C3C] dark:text-[#F1F7FB]">
          Subscription
        </h3>
        <Link href="/settings?tab=subscription" className={linkClass("subscription")}>
          Choose a plan
        </Link>
      </div>

      <div className="rounded-2xl border-2 border-[#E5E5E5] bg-white p-5 dark:border-[#37464F] dark:bg-[#131F24]">
        <h3 className="mb-2.5 px-3 text-[18px] font-black text-[#3C3C3C] dark:text-[#F1F7FB]">
          Support
        </h3>
        <nav className="space-y-0.5">
          <Link href="/settings?tab=help" className={linkClass("help")}>
            Help Center
          </Link>
          <Link href="/settings?tab=simulator" className={linkClass("simulator")}>
            Streak Simulator (Demo)
          </Link>
        </nav>
      </div>

      <DuoButton variant="outline" fullWidth onClick={onOpenLogout}>
        Log Out
      </DuoButton>
    </div>
  );
}

