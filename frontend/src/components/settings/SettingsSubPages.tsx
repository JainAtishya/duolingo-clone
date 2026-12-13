"use client";

/**
 * Modular mocked & informational sub-tabs for the Settings screen matching
 * frames 1:11-1:32 of Screen Recording 132620.mp4 (Profile, Notifications, Schools,
 * Social, Privacy, Subscription, and expandable Help Center FAQs).
 */

import { useState } from "react";
import {
  Award,
  Check,
  ChevronDown,
  Eye,
  EyeOff,
  GraduationCap,
  Heart,
  Pencil,
  Shield,
  Sparkles,
  Zap,
} from "lucide-react";
import type { UserProfile } from "@/types";
import { DuoButton } from "@/components/ui/DuoButton";
import { DuoOwl } from "@/components/mascot/DuoOwl";

function ToggleSwitch({
  checked,
  onChange,
  label,
}: {
  checked: boolean;
  onChange: () => void;
  label: string;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-label={label}
      aria-checked={checked}
      onClick={onChange}
      className={[
        "relative inline-flex h-7 w-13 shrink-0 items-center rounded-full border-2 transition-colors cursor-pointer",
        checked
          ? "border-[#1899D6] bg-[#1CB0F6]"
          : "border-[#CECECE] bg-[#E5E5E5] dark:border-[#465761] dark:bg-[#2A3B44]",
      ].join(" ")}
    >
      <span
        className={[
          "inline-block h-5 w-5 transform rounded-full bg-white shadow-xs transition-transform",
          checked ? "translate-x-6" : "translate-x-0.5",
        ].join(" ")}
      />
    </button>
  );
}

export function ProfileSettingsView({ user }: { user: UserProfile | null }) {
  const [showCurrentPw, setShowCurrentPw] = useState(false);
  const [showNewPw, setShowNewPw] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);
  const initial = user?.display_name?.charAt(0).toUpperCase() || "A";

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-black text-[#3C3C3C] dark:text-[#F1F7FB]">Profile</h1>

      <div>
        <p className="mb-2 text-sm font-extrabold text-[#3C3C3C] dark:text-[#F1F7FB]">Avatar</p>
        <div className="relative inline-flex">
          <div
            className="flex h-20 w-20 items-center justify-center rounded-full border-2 border-dashed border-[#AFAFAF] text-3xl font-black text-white"
            style={{ backgroundColor: user?.avatar_color ?? "#58CC02" }}
          >
            {initial}
          </div>
          <button
            type="button"
            onClick={() => setNotice("Avatar customization is mocked for this single-user demo.")}
            className="absolute top-0 -right-1 flex h-7 w-7 items-center justify-center rounded-full bg-[#1CB0F6] text-white shadow-xs cursor-pointer"
            aria-label="Edit avatar"
          >
            <Pencil className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      <div className="space-y-4">
        <div>
          <label className="mb-1.5 block text-sm font-extrabold text-[#3C3C3C] dark:text-[#F1F7FB]">
            Name
          </label>
          <input
            type="text"
            readOnly
            value={user?.display_name ?? "Alex (You)"}
            className="w-full rounded-2xl border-2 border-[#E5E5E5] bg-[#F7F7F7] px-4 py-3 text-sm font-bold text-[#3C3C3C] dark:border-[#37464F] dark:bg-[#131F24] dark:text-[#F1F7FB]"
          />
        </div>

        <div>
          <label className="mb-1.5 block text-sm font-extrabold text-[#3C3C3C] dark:text-[#F1F7FB]">
            Username
          </label>
          <input
            type="text"
            readOnly
            value={user?.username ?? "alex_learner"}
            className="w-full rounded-2xl border-2 border-[#E5E5E5] bg-[#F7F7F7] px-4 py-3 text-sm font-bold text-[#3C3C3C] dark:border-[#37464F] dark:bg-[#131F24] dark:text-[#F1F7FB]"
          />
        </div>

        <div>
          <label className="mb-1.5 block text-sm font-extrabold text-[#3C3C3C] dark:text-[#F1F7FB]">
            Email
          </label>
          <input
            type="email"
            readOnly
            value="alex.learner@example.com"
            className="w-full rounded-2xl border-2 border-[#E5E5E5] bg-[#F7F7F7] px-4 py-3 text-sm font-bold text-[#777777] dark:border-[#37464F] dark:bg-[#131F24] dark:text-[#AFAFAF]"
          />
        </div>

        <div>
          <label className="mb-1.5 block text-sm font-extrabold text-[#3C3C3C] dark:text-[#F1F7FB]">
            Current password
          </label>
          <div className="relative">
            <input
              type={showCurrentPw ? "text" : "password"}
              readOnly
              value="••••••••••"
              className="w-full rounded-2xl border-2 border-[#E5E5E5] bg-[#F7F7F7] px-4 py-3 pr-12 text-sm font-bold text-[#3C3C3C] dark:border-[#37464F] dark:bg-[#131F24] dark:text-[#F1F7FB]"
            />
            <button
              type="button"
              onClick={() => setShowCurrentPw((v) => !v)}
              className="absolute top-1/2 right-4 -translate-y-1/2 text-[#1CB0F6] cursor-pointer"
              aria-label="Toggle password visibility"
            >
              {showCurrentPw ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
            </button>
          </div>
        </div>

        <div>
          <label className="mb-1.5 block text-sm font-extrabold text-[#3C3C3C] dark:text-[#F1F7FB]">
            New password
          </label>
          <div className="relative">
            <input
              type={showNewPw ? "text" : "password"}
              placeholder="Demo account (auth simplified)"
              readOnly
              className="w-full rounded-2xl border-2 border-[#E5E5E5] bg-[#F7F7F7] px-4 py-3 pr-12 text-sm font-bold text-[#777777] dark:border-[#37464F] dark:bg-[#131F24] dark:text-[#AFAFAF]"
            />
            <button
              type="button"
              onClick={() => setShowNewPw((v) => !v)}
              className="absolute top-1/2 right-4 -translate-y-1/2 text-[#1CB0F6] cursor-pointer"
              aria-label="Toggle new password visibility"
            >
              {showNewPw ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
            </button>
          </div>
        </div>
      </div>

      {notice && (
        <p className="rounded-xl bg-[#DDF4FF] px-4 py-2.5 text-xs font-extrabold text-[#1899D6] dark:bg-[#1B333E] dark:text-[#78D7FF]">
          {notice}
        </p>
      )}

      <div className="flex flex-wrap items-center gap-4 pt-2">
        <DuoButton
          variant="outline"
          onClick={() => setNotice("Profile settings are mocked placeholders for demo auth.")}
        >
          Save Changes
        </DuoButton>
        <button
          type="button"
          onClick={() => setNotice("Data export is mocked in this demo build.")}
          className="text-xs font-black uppercase tracking-wider text-[#1CB0F6] hover:underline cursor-pointer"
        >
          Export my data
        </button>
      </div>
    </div>
  );
}

const GENERAL_NOTIFS = [
  "Product updates + learning tips",
  "New follower",
  "Friend activity",
  "Weekly progress",
  "Special promotions",
];

export function NotificationsSettingsView() {
  const [checkedMap, setCheckedMap] = useState<Record<string, boolean>>({
    "Product updates + learning tips": true,
    "New follower": true,
    "Friend activity": true,
    "Weekly progress": true,
    "Special promotions": true,
    "Practice reminder": true,
  });
  const [reminderTime, setReminderTime] = useState("5PM");

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-black text-[#3C3C3C] dark:text-[#F1F7FB]">Notifications</h1>

      <div>
        <div className="flex items-center justify-between border-b-2 border-[#E5E5E5] pb-3 dark:border-[#37464F]">
          <h2 className="text-base font-extrabold text-[#3C3C3C] dark:text-[#F1F7FB]">General</h2>
          <span className="text-xs font-extrabold uppercase text-[#AFAFAF]">Email</span>
        </div>

        <div className="divide-y divide-[#E5E5E5] dark:divide-[#37464F]">
          {GENERAL_NOTIFS.map((item) => {
            const on = Boolean(checkedMap[item]);
            return (
              <div key={item} className="flex items-center justify-between py-4">
                <span className="text-sm font-bold text-[#3C3C3C] dark:text-[#F1F7FB]">{item}</span>
                <button
                  type="button"
                  onClick={() => setCheckedMap((prev) => ({ ...prev, [item]: !on }))}
                  className={[
                    "flex h-6 w-6 items-center justify-center rounded-md border-2 transition-colors cursor-pointer",
                    on
                      ? "border-[#1CB0F6] bg-[#1CB0F6] text-white"
                      : "border-[#CECECE] bg-transparent dark:border-[#465761]",
                  ].join(" ")}
                >
                  {on && <Check className="h-4 w-4 stroke-[3]" />}
                </button>
              </div>
            );
          })}
        </div>
      </div>

      <div>
        <div className="flex items-center justify-between border-b-2 border-[#E5E5E5] pb-3 dark:border-[#37464F]">
          <h2 className="text-base font-extrabold text-[#3C3C3C] dark:text-[#F1F7FB]">
            Daily reminders
          </h2>
          <span className="text-xs font-extrabold uppercase text-[#AFAFAF]">Email</span>
        </div>

        <div className="mt-4 space-y-4">
          <div className="flex items-center justify-between">
            <span className="text-sm font-bold text-[#3C3C3C] dark:text-[#F1F7FB]">
              Practice reminder
            </span>
            <button
              type="button"
              onClick={() =>
                setCheckedMap((prev) => ({
                  ...prev,
                  "Practice reminder": !prev["Practice reminder"],
                }))
              }
              className={[
                "flex h-6 w-6 items-center justify-center rounded-md border-2 transition-colors cursor-pointer",
                checkedMap["Practice reminder"]
                  ? "border-[#1CB0F6] bg-[#1CB0F6] text-white"
                  : "border-[#CECECE] dark:border-[#465761]",
              ].join(" ")}
            >
              {checkedMap["Practice reminder"] && <Check className="h-4 w-4 stroke-[3]" />}
            </button>
          </div>

          <select
            value={reminderTime}
            onChange={(e) => setReminderTime(e.target.value)}
            aria-label="Reminder time"
            className="w-full rounded-2xl border-2 border-[#E5E5E5] bg-[#F7F7F7] px-4 py-3 text-sm font-extrabold text-[#3C3C3C] outline-none focus:border-[#1CB0F6] dark:border-[#37464F] dark:bg-[#131F24] dark:text-[#F1F7FB] cursor-pointer"
          >
            {["9AM", "12PM", "5PM", "8PM"].map((t) => (
              <option key={t} value={t}>
                {t}
              </option>
            ))}
          </select>
        </div>
      </div>
    </div>
  );
}

export function SchoolsSettingsView() {
  return (
    <div className="space-y-5">
      <h1 className="text-2xl font-black text-[#3C3C3C] dark:text-[#F1F7FB]">
        Duolingo for Schools
      </h1>
      <div className="rounded-2xl border-2 border-[#E5E5E5] bg-white p-6 text-center dark:border-[#37464F] dark:bg-[#131F24]">
        <GraduationCap className="mx-auto h-12 w-12 text-[#1CB0F6]" />
        <h2 className="mt-3 text-lg font-black text-[#3C3C3C] dark:text-[#F1F7FB]">
          Connect with a classroom
        </h2>
        <p className="mt-1.5 text-sm font-semibold text-[#777777] dark:text-[#AFAFAF]">
          Classroom assignments & teacher dashboards are mocked placeholders for this app.
        </p>
      </div>
    </div>
  );
}

export function SocialSettingsView() {
  const [facebook, setFacebook] = useState(false);
  const [google, setGoogle] = useState(true);

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-black text-[#3C3C3C] dark:text-[#F1F7FB]">Social accounts</h1>
      <div className="divide-y divide-[#E5E5E5] border-t-2 border-[#E5E5E5] dark:divide-[#37464F] dark:border-[#37464F]">
        <div className="flex items-center justify-between py-5">
          <div className="flex items-center gap-3">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#1877F2] text-sm font-black text-white">
              f
            </span>
            <span className="text-base font-extrabold text-[#3C3C3C] dark:text-[#F1F7FB]">
              Facebook
            </span>
          </div>
          <ToggleSwitch checked={facebook} onChange={() => setFacebook((v) => !v)} label="Facebook" />
        </div>

        <div className="flex items-center justify-between py-5">
          <div className="flex items-center gap-3">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg border border-[#E5E5E5] bg-white text-sm font-black text-[#EA4335] dark:border-[#37464F]">
              G
            </span>
            <span className="text-base font-extrabold text-[#3C3C3C] dark:text-[#F1F7FB]">
              Google
            </span>
          </div>
          <ToggleSwitch checked={google} onChange={() => setGoogle((v) => !v)} label="Google" />
        </div>
      </div>
    </div>
  );
}

export function PrivacySettingsView() {
  const [publicProfile, setPublicProfile] = useState(true);
  const [ads, setAds] = useState(true);
  const [friendStreaks, setFriendStreaks] = useState(true);
  const [saved, setSaved] = useState(false);

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-black text-[#3C3C3C] dark:text-[#F1F7FB]">Privacy settings</h1>

      <div className="divide-y divide-[#E5E5E5] border-t-2 border-[#E5E5E5] dark:divide-[#37464F] dark:border-[#37464F]">
        <div className="flex items-center justify-between gap-4 py-5">
          <div>
            <p className="text-base font-extrabold text-[#3C3C3C] dark:text-[#F1F7FB]">
              Make my profile public
            </p>
            <p className="text-xs font-semibold text-[#777777] dark:text-[#AFAFAF]">
              Enrolls your account in public weekly Bronze League leaderboards.
            </p>
          </div>
          <ToggleSwitch
            checked={publicProfile}
            onChange={() => setPublicProfile((v) => !v)}
            label="Public profile"
          />
        </div>

        <div className="flex items-center justify-between gap-4 py-5">
          <div>
            <p className="text-base font-extrabold text-[#3C3C3C] dark:text-[#F1F7FB]">
              Personalized ads
            </p>
            <p className="text-xs font-semibold text-[#777777] dark:text-[#AFAFAF]">
              Mocked ad preference setting matching Duolingo web options.
            </p>
          </div>
          <ToggleSwitch checked={ads} onChange={() => setAds((v) => !v)} label="Personalized ads" />
        </div>

        <div className="flex items-center justify-between gap-4 py-5">
          <div>
            <p className="text-base font-extrabold text-[#3C3C3C] dark:text-[#F1F7FB]">
              Friend Streaks
            </p>
            <p className="text-xs font-semibold text-[#777777] dark:text-[#AFAFAF]">
              Allow followers to partner up on Friend Streaks (mocked).
            </p>
          </div>
          <ToggleSwitch
            checked={friendStreaks}
            onChange={() => setFriendStreaks((v) => !v)}
            label="Friend Streaks"
          />
        </div>
      </div>

      <DuoButton
        variant="secondary"
        onClick={() => setSaved(true)}
      >
        Save Changes
      </DuoButton>
      {saved && (
        <p className="text-xs font-extrabold text-[#58CC02]">
          Privacy preferences saved locally for this demo session.
        </p>
      )}
    </div>
  );
}

const SUPER_PERKS = [
  { icon: Zap, title: "Personalized Practice", color: "text-[#FFC800]" },
  { icon: Heart, title: "Unlimited Hearts", color: "text-[#FF4B4B]" },
  { icon: Sparkles, title: "No ads", color: "text-[#CE82FF]" },
  { icon: Shield, title: "Free entry to Legendary challenges", color: "text-[#1CB0F6]" },
  { icon: Award, title: "Support free language education", color: "text-[#58CC02]" },
];

export function SubscriptionSettingsView() {
  const [notice, setNotice] = useState(false);

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-black text-[#3C3C3C] dark:text-[#F1F7FB]">Choose a plan</h1>

      <div className="flex items-center justify-between gap-4 rounded-2xl bg-gradient-to-r from-[#2D3B8E] via-[#4F3B99] to-[#7142B5] p-6 text-white">
        <div className="max-w-[340px]">
          <h2 className="text-xl font-black">Get a 1 month free trial on Super</h2>
          <p className="mt-1 text-xs font-semibold text-white/90">
            Mocked Super subscription showcase matching Duolingo&apos;s plan selector.
          </p>
          <DuoButton
            variant="white"
            size="sm"
            className="mt-4 text-[#2D3B8E]"
            onClick={() => setNotice(true)}
          >
            Start My Free Month
          </DuoButton>
        </div>
        <DuoOwl mood="super" size={88} className="hidden shrink-0 sm:block" />
      </div>

      {notice && (
        <p className="rounded-xl bg-[#DDF4FF] px-4 py-2.5 text-xs font-extrabold text-[#1899D6] dark:bg-[#1B333E] dark:text-[#78D7FF]">
          Paid Super subscriptions are mocked placeholders per assignment scope.
        </p>
      )}

      <div>
        <h2 className="mb-3 text-base font-black text-[#3C3C3C] dark:text-[#F1F7FB]">
          What you&apos;ll get with Super Duolingo
        </h2>
        <div className="divide-y divide-[#E5E5E5] rounded-2xl border-2 border-[#E5E5E5] bg-white dark:divide-[#37464F] dark:border-[#37464F] dark:bg-[#131F24]">
          {SUPER_PERKS.map((perk) => {
            const Icon = perk.icon;
            return (
              <div key={perk.title} className="flex items-center gap-3.5 px-5 py-4">
                <Icon className={`h-5 w-5 shrink-0 ${perk.color}`} />
                <span className="text-sm font-extrabold text-[#3C3C3C] dark:text-[#F1F7FB]">
                  {perk.title}
                </span>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

const HELP_GROUPS = [
  {
    title: "Using Duolingo",
    items: [
      {
        q: "What is a streak?",
        a: "Your streak counts consecutive calendar days where you earn XP by completing a lesson. You can test day rollovers inside Preferences -> Streak Day Simulator.",
      },
      {
        q: "How do leaderboards and leagues work?",
        a: "Bronze League ranks you against seeded learners by total XP. Finish in the top 3 to stay in the Promotion Zone.",
      },
      {
        q: "How do hearts regenerate?",
        a: "Each missed exercise deducts 1 heart. Hearts recover 1 every 30 minutes automatically, or immediately via Gems in Shop / 2 questions on Practice.",
      },
    ],
  },
  {
    title: "Subscription & Payments",
    items: [
      {
        q: "What is Super Duolingo in this demo?",
        a: "Super plans, free trials, and payments are UI placeholders; all core lessons, streaks, hearts, and leaderboards work 100% live via FastAPI & SQLite.",
      },
    ],
  },
];

export function HelpCenterSettingsView() {
  const [openQ, setOpenQ] = useState<string | null>("What is a streak?");

  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs font-black uppercase tracking-wider text-[#1CB0F6]">
          Help Center &gt; Home
        </p>
        <h1 className="mt-1 text-2xl font-black text-[#3C3C3C] dark:text-[#F1F7FB]">
          Frequently Asked Questions
        </h1>
      </div>

      {HELP_GROUPS.map((group) => (
        <div
          key={group.title}
          className="overflow-hidden rounded-2xl border-2 border-[#E5E5E5] bg-white dark:border-[#37464F] dark:bg-[#131F24]"
        >
          <div className="border-b-2 border-[#E5E5E5] bg-[#FAFAFA] px-5 py-3 text-xs font-black uppercase tracking-wider text-[#1CB0F6] dark:border-[#37464F] dark:bg-[#16242A]">
            {group.title}
          </div>
          <div className="divide-y divide-[#E5E5E5] dark:divide-[#37464F]">
            {group.items.map((faq) => {
              const isOpen = openQ === faq.q;
              return (
                <div key={faq.q} className="px-5 py-3.5">
                  <button
                    type="button"
                    onClick={() => setOpenQ(isOpen ? null : faq.q)}
                    className="flex w-full items-center justify-between gap-3 text-left text-sm font-extrabold text-[#3C3C3C] dark:text-[#F1F7FB] cursor-pointer"
                  >
                    <span>{faq.q}</span>
                    <ChevronDown
                      className={`h-4 w-4 shrink-0 text-[#AFAFAF] transition-transform ${
                        isOpen ? "rotate-180" : ""
                      }`}
                    />
                  </button>
                  {isOpen && (
                    <p className="mt-2 text-xs font-semibold leading-relaxed text-[#777777] dark:text-[#AFAFAF]">
                      {faq.a}
                    </p>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      ))}
    </div>
  );
}
