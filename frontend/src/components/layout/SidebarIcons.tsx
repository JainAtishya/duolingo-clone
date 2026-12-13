"use client";

import { useId } from "react";

/**
 * Custom multicolored vector icons matching the official Duolingo left sidebar
 * and the scalloped Duo seal used inside the "More" popover menu.
 */

export type SidebarIconKind =
  | "learn"
  | "practice"
  | "leaderboard"
  | "quests"
  | "shop"
  | "profile"
  | "more";

function LearnIcon() {
  return (
    <svg viewBox="0 0 36 36" className="h-[34px] w-[34px] shrink-0" aria-hidden="true">
      {/* Yellow birdhouse body */}
      <path
        d="M9.5 14H26.5L28 27C28.2 28.7 26.8 30 25.1 30H10.9C9.2 30 7.8 28.7 8 27L9.5 14Z"
        fill="#FFC800"
      />
      {/* Warm coral-red pitched gable roof */}
      <path
        d="M5 15.2L16.4 7.5C17.4 6.8 18.6 6.8 19.6 7.5L31 15.2"
        stroke="#FF4B4B"
        strokeWidth="4.4"
        strokeLinecap="round"
        strokeLinejoin="round"
        fill="none"
      />
      {/* Circular doorway + perch */}
      <circle cx="18" cy="19.5" r="4.1" fill="#7A3E18" />
      <rect x="14.5" y="25.2" width="7" height="2.4" rx="1.2" fill="#7A3E18" />
    </svg>
  );
}

function PracticeIcon() {
  return (
    <svg viewBox="0 0 36 36" className="h-[34px] w-[34px] shrink-0" aria-hidden="true">
      <g transform="rotate(-38 18 18)">
        {/* Barbell rod */}
        <rect x="3" y="16" width="30" height="4" rx="2" fill="#CFE6F2" />
        {/* Left outer & inner blue weight plates */}
        <rect x="5.2" y="12.2" width="4.4" height="11.6" rx="2.2" fill="#1CB0F6" />
        <rect x="9.6" y="8.8" width="5" height="18.4" rx="2.5" fill="#1CB0F6" />
        <rect x="10.4" y="9.8" width="2.1" height="16.4" rx="1.05" fill="#5ED2FF" />
        {/* Right inner & outer blue weight plates */}
        <rect x="21.4" y="8.8" width="5" height="18.4" rx="2.5" fill="#1CB0F6" />
        <rect x="22.2" y="9.8" width="2.1" height="16.4" rx="1.05" fill="#5ED2FF" />
        <rect x="26.4" y="12.2" width="4.4" height="11.6" rx="2.2" fill="#1CB0F6" />
      </g>
    </svg>
  );
}

function LeaderboardIcon() {
  const clipId = useId();
  return (
    <svg viewBox="0 0 36 36" className="h-[34px] w-[34px] shrink-0" aria-hidden="true">
      <defs>
        <clipPath id={clipId}>
          <path d="M8.5 7H27.5C28.9 7 30 8.1 30 9.5V17.4C30 24.4 23.8 29.1 18 31.3C12.2 29.1 6 24.4 6 17.4V9.5C6 8.1 7.1 7 8.5 7Z" />
        </clipPath>
      </defs>
      {/* Golden shield base */}
      <path
        d="M8.5 7H27.5C28.9 7 30 8.1 30 9.5V17.4C30 24.4 23.8 29.1 18 31.3C12.2 29.1 6 24.4 6 17.4V9.5C6 8.1 7.1 7 8.5 7Z"
        fill="#FFC800"
      />
      {/* Diagonal lighter gold sheen band */}
      <path
        d="M27 5L34 11L11 33L4 27Z"
        fill="#FFE259"
        clipPath={`url(#${clipId})`}
      />
    </svg>
  );
}

function QuestsIcon() {
  return (
    <svg viewBox="0 0 36 36" className="h-[34px] w-[34px] shrink-0" aria-hidden="true">
      {/* Golden chest outer frame */}
      <rect x="6" y="7" width="24" height="22" rx="3" fill="#FFC800" />
      {/* Left/right top highlight bars */}
      <rect x="6" y="7" width="4.5" height="22" rx="2" fill="#FFE249" />
      <rect x="25.5" y="7" width="4.5" height="22" rx="2" fill="#FFE249" />
      {/* Recessed wooden chest panels */}
      <rect x="10.5" y="10.5" width="15" height="6" rx="1" fill="#A65E26" />
      <rect x="10.5" y="19.5" width="15" height="6" rx="1" fill="#8C4B1B" />
      {/* Center horizontal gold latch band & keyhole plate */}
      <rect x="6" y="15.8" width="24" height="3.8" fill="#FFD426" />
      <rect x="14.2" y="14" width="7.6" height="8" rx="1.6" fill="#FFE249" />
      <circle cx="18" cy="17.2" r="1.5" fill="#6E3814" />
      <rect x="17.1" y="17.6" width="1.8" height="2.7" rx="0.6" fill="#6E3814" />
    </svg>
  );
}

function ShopIcon() {
  return (
    <svg viewBox="0 0 36 36" className="h-[34px] w-[34px] shrink-0" aria-hidden="true">
      {/* Brown storefront body */}
      <rect x="7" y="13" width="22" height="16.5" rx="2.5" fill="#9E5622" />
      {/* Light-blue door (left) & window (right) */}
      <path d="M10 29.5V22A2.8 2.8 0 0 1 15.6 22V29.5H10Z" fill="#9AE3FF" />
      <rect x="18.6" y="20" width="7.8" height="5.5" rx="1.8" fill="#9AE3FF" />
      {/* 5-segment red/white striped awning with rounded scallops */}
      <path d="M6 10.2C6 8.4 7.3 7.5 9 7.5H27C28.7 7.5 30 8.4 30 10.2V13.5H6V10.2Z" fill="#FF4B4B" />
      <rect x="10.8" y="7.5" width="4.8" height="6" fill="#D93030" />
      <rect x="15.6" y="7.5" width="4.8" height="6" fill="#DCE6EC" />
      <rect x="20.4" y="7.5" width="4.8" height="6" fill="#D93030" />
      {/* Scalloped awning flaps */}
      <path d="M6 13.5H10.8V14.8A2.4 2.4 0 0 1 6 14.8Z" fill="#FF4B4B" />
      <path d="M10.8 13.5H15.6V14.8A2.4 2.4 0 0 1 10.8 14.8Z" fill="#B82424" />
      <path d="M15.6 13.5H20.4V14.8A2.4 2.4 0 0 1 15.6 14.8Z" fill="#FFFFFF" />
      <path d="M20.4 13.5H25.2V14.8A2.4 2.4 0 0 1 20.4 14.8Z" fill="#B82424" />
      <path d="M25.2 13.5H30V14.8A2.4 2.4 0 0 1 25.2 14.8Z" fill="#FF4B4B" />
    </svg>
  );
}

function ProfileIcon({ initial }: { initial: string }) {
  return (
    <svg viewBox="0 0 36 36" className="h-[34px] w-[34px] shrink-0" aria-hidden="true">
      <circle
        cx="18"
        cy="18"
        r="14.2"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.4"
        strokeDasharray="3.4 3.4"
        strokeLinecap="round"
        className="text-[#6E808A] dark:text-[#6B7E88]"
      />
      <text
        x="18"
        y="22.5"
        textAnchor="middle"
        fontSize="13.5"
        fontWeight="900"
        fill="currentColor"
        className="text-[#6E808A] dark:text-[#7F939D]"
      >
        {initial}
      </text>
    </svg>
  );
}

function MoreIcon() {
  return (
    <svg viewBox="0 0 36 36" className="h-[34px] w-[34px] shrink-0" aria-hidden="true">
      <circle cx="18" cy="18" r="14.5" fill="#CE82FF" />
      <circle cx="12" cy="18" r="2" fill="#FFFFFF" />
      <circle cx="18" cy="18" r="2" fill="#FFFFFF" />
      <circle cx="24" cy="18" r="2" fill="#FFFFFF" />
    </svg>
  );
}

export function SidebarNavIcon({
  kind,
  initial = "A",
}: {
  kind: SidebarIconKind;
  initial?: string;
}) {
  switch (kind) {
    case "learn":
      return <LearnIcon />;
    case "practice":
      return <PracticeIcon />;
    case "leaderboard":
      return <LeaderboardIcon />;
    case "quests":
      return <QuestsIcon />;
    case "shop":
      return <ShopIcon />;
    case "profile":
      return <ProfileIcon initial={initial} />;
    case "more":
      return <MoreIcon />;
  }
}

/** Green scalloped Duo seal displayed beside "DUOLINGO FRENCH/GERMAN TEST" in More menu. */
export function DuolingoTestBadgeIcon() {
  return (
    <svg viewBox="0 0 36 36" className="h-8 w-8 shrink-0" aria-hidden="true">
      {/* 10-point scalloped green rosette */}
      <g fill="#58CC02">
        <circle cx="18" cy="18" r="12.5" />
        <circle cx="18" cy="6.2" r="4.2" />
        <circle cx="25" cy="8.5" r="4.2" />
        <circle cx="29.3" cy="14.4" r="4.2" />
        <circle cx="29.3" cy="21.6" r="4.2" />
        <circle cx="25" cy="27.5" r="4.2" />
        <circle cx="18" cy="29.8" r="4.2" />
        <circle cx="11" cy="27.5" r="4.2" />
        <circle cx="6.7" cy="21.6" r="4.2" />
        <circle cx="6.7" cy="14.4" r="4.2" />
        <circle cx="11" cy="8.5" r="4.2" />
      </g>
      {/* White Duo owl silhouette inside seal */}
      <path
        d="M11.8 13.8C10.5 15.2 10.6 19.6 12.2 21.8C13.8 24 16.5 24.8 18.8 24.4C21.5 23.9 24.6 21.5 25.1 17.6C25.4 15.4 24.3 13 22.7 12.3C21.6 11.8 20.6 12.9 19.8 13.1C18.8 12.4 17.2 12.1 16 12.7C14.7 12.1 12.9 12.6 11.8 13.8Z"
        fill="#FFFFFF"
      />
      <circle cx="15.2" cy="17.2" r="1.45" fill="#58CC02" />
      <circle cx="20.4" cy="17.2" r="1.45" fill="#58CC02" />
      <path d="M17 19.1L18.7 19.1L17.85 20.8Z" fill="#58CC02" />
    </svg>
  );
}
