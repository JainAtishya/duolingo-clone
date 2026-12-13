"use client";

/**
 * Gem Shop page matching frames 0:50-0:53 of the reference video:
 * connects "Refill Hearts (50 Gems)" directly to POST /api/users/me/hearts/refill
 * while presenting Super Unlimited Hearts and Streak Freeze as assignment placeholders.
 */

import Link from "next/link";
import { useState } from "react";
import { CheckCircle2, Gem, Heart, ShieldCheck, Snowflake, Sparkles } from "lucide-react";
import { api } from "@/lib/api";
import { useUser } from "@/context/UserContext";
import { DuoButton } from "@/components/ui/DuoButton";
import { Modal } from "@/components/ui/Modal";
import { DuoOwl } from "@/components/mascot/DuoOwl";

const HEART_REFILL_COST = 50;

export default function ShopPage() {
  const { user, setUser } = useUser();

  const [busy, setBusy] = useState(false);
  const [feedbackMsg, setFeedbackMsg] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [modalInfo, setModalInfo] = useState<{ title: string; body: string } | null>(null);

  const hearts = user?.hearts ?? 5;
  const maxHearts = user?.max_hearts ?? 5;
  const gems = user?.gems ?? 0;
  const isFull = hearts >= maxHearts;
  const canAfford = gems >= HEART_REFILL_COST;

  async function handleGemRefill() {
    if (isFull) return;
    setBusy(true);
    setFeedbackMsg(null);
    setErrorMsg(null);
    try {
      const updated = await api.refillHearts("gems");
      setUser(updated);
      setFeedbackMsg(`Hearts refilled to ${updated.hearts}/${updated.max_hearts}!`);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Could not refill hearts.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="space-y-8 pb-8">
      {/* Super Family Plan Promo Banner matching frame 0:50 */}
      <section className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-[#2D3B8E] via-[#4F3B99] to-[#7142B5] p-6 text-white shadow-sm">
        <div className="flex items-center justify-between gap-4">
          <div className="max-w-[350px]">
            <h1 className="text-2xl font-black">Start a family plan!</h1>
            <p className="mt-1 text-sm font-semibold text-white/90">
              Save on Super Duolingo when you learn with friends and get unlimited hearts.
            </p>
            <DuoButton
              variant="white"
              size="md"
              className="mt-5 text-[#2D3B8E]"
              onClick={() =>
                setModalInfo({
                  title: "Super Duolingo & Family Plan",
                  body: "Paid subscriptions and in-app purchases are mocked placeholders for this project. Use your earned gems below to refill hearts anytime!",
                })
              }
            >
              Learn More
            </DuoButton>
          </div>
          <div className="hidden shrink-0 sm:block">
            <DuoOwl mood="super" size={112} />
          </div>
        </div>
      </section>

      {feedbackMsg && (
        <div className="animate-duo-pop flex items-center gap-2 rounded-2xl border-2 border-[#A5ED6E] bg-[#D7FFB8] px-4 py-3 text-sm font-extrabold text-[#46A302] dark:border-[#2E5A1E] dark:bg-[#1A3314] dark:text-[#7CE827]">
          <CheckCircle2 className="h-5 w-5 shrink-0" />
          <span>{feedbackMsg}</span>
        </div>
      )}
      {errorMsg && (
        <p className="rounded-2xl bg-[#FFDFE0] px-4 py-3 text-sm font-bold text-[#EA2B2B]">
          {errorMsg}
        </p>
      )}

      {/* Hearts Section matching frame 0:51 */}
      <section>
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-xl font-black text-[#3C3C3C] dark:text-[#F1F7FB]">Hearts</h2>
          <span className="inline-flex items-center gap-1.5 text-sm font-black text-[#1CB0F6]">
            <Gem className="h-4 w-4 fill-[#1CB0F6]" />
            <span>{gems} gems available</span>
          </span>
        </div>

        <div className="divide-y-2 divide-[#E5E5E5] overflow-hidden rounded-2xl border-2 border-[#E5E5E5] bg-white dark:divide-[#37464F] dark:border-[#37464F] dark:bg-[#1A2B32]">
          {/* Live Gem Refill Row */}
          <div className="flex flex-col justify-between gap-4 p-5 sm:flex-row sm:items-center">
            <div className="flex items-center gap-4">
              <span className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-[#FFECEC] dark:bg-[#3A1E21]">
                <Heart className="h-9 w-9 fill-[#FF4B4B] text-[#FF4B4B]" />
              </span>
              <div>
                <h3 className="text-lg font-extrabold text-[#3C3C3C] dark:text-[#F1F7FB]">
                  Refill Hearts
                </h3>
                <p className="mt-0.5 text-sm font-semibold text-[#777777] dark:text-[#AFAFAF]">
                  Get full hearts ({hearts}/{maxHearts}) so you can keep learning without limits.
                </p>
                {!isFull && !canAfford && (
                  <p className="mt-1 text-xs font-extrabold text-[#FF9600]">
                    Need {HEART_REFILL_COST} gems —{" "}
                    <Link href="/practice" className="text-[#1CB0F6] hover:underline">
                      earn +1 free heart via Practice
                    </Link>
                  </p>
                )}
              </div>
            </div>

            <DuoButton
              variant={isFull ? "outline" : "secondary"}
              size="md"
              disabled={isFull || !canAfford || busy}
              onClick={() => void handleGemRefill()}
              className="w-full shrink-0 sm:min-w-[140px] sm:w-auto"
            >
              {isFull ? (
                "Full"
              ) : busy ? (
                "Refilling..."
              ) : (
                <>
                  <Gem className="h-4 w-4 fill-white" />
                  <span>{HEART_REFILL_COST} Gems</span>
                </>
              )}
            </DuoButton>
          </div>

          {/* Mocked Super Unlimited Hearts Row */}
          <div className="flex flex-col justify-between gap-4 p-5 sm:flex-row sm:items-center">
            <div className="flex items-center gap-4">
              <span className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-[#DDF4FF] to-[#EFE2FF] dark:from-[#1B333E] dark:to-[#2B203D]">
                <Heart className="h-9 w-9 fill-[#58CC02] text-[#1CB0F6]" />
              </span>
              <div>
                <h3 className="text-lg font-extrabold text-[#3C3C3C] dark:text-[#F1F7FB]">
                  Unlimited Hearts
                </h3>
                <p className="mt-0.5 text-sm font-semibold text-[#777777] dark:text-[#AFAFAF]">
                  Never run out of hearts with Super Duolingo!
                </p>
              </div>
            </div>

            <DuoButton
              variant="outline"
              size="md"
              onClick={() =>
                setModalInfo({
                  title: "Unlimited Hearts",
                  body: "Super Duolingo trials and subscriptions are mocked placeholders per assignment scope.",
                })
              }
              className="w-full shrink-0 text-[#5B4CEB] sm:min-w-[140px] sm:w-auto"
            >
              Free Trial
            </DuoButton>
          </div>
        </div>
      </section>

      {/* Power-Ups Section matching frame 0:52 */}
      <section>
        <h2 className="mb-3 text-xl font-black text-[#3C3C3C] dark:text-[#F1F7FB]">
          Power-Ups
        </h2>

        <div className="rounded-2xl border-2 border-[#E5E5E5] bg-white p-5 dark:border-[#37464F] dark:bg-[#1A2B32]">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
            <div className="flex items-center gap-4">
              <span className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-[#E7F6FE] dark:bg-[#1B333E]">
                <Snowflake className="h-9 w-9 text-[#1CB0F6]" />
              </span>
              <div>
                <h3 className="text-lg font-extrabold text-[#3C3C3C] dark:text-[#F1F7FB]">
                  Streak Freeze
                </h3>
                <p className="mt-0.5 text-sm font-semibold text-[#777777] dark:text-[#AFAFAF]">
                  Allows your streak to remain in place for one full day of inactivity.
                </p>
              </div>
            </div>

            <DuoButton
              variant="outline"
              size="md"
              onClick={() =>
                setModalInfo({
                  title: "Streak Freeze",
                  body: "Streak Freeze equipping is a mocked power-up display. You can test real day-by-day streak logic live inside Settings!",
                })
              }
              className="w-full shrink-0 sm:min-w-[140px] sm:w-auto"
            >
              <ShieldCheck className="h-4 w-4 text-[#1CB0F6]" />
              <span>Equipped</span>
            </DuoButton>
          </div>
        </div>
      </section>

      <Modal
        open={modalInfo !== null}
        onClose={() => setModalInfo(null)}
        title={modalInfo?.title ?? "Shop Item"}
      >
        {modalInfo && (
          <div className="flex flex-col items-center text-center">
            <DuoOwl mood="super" size={96} />
            <div className="mt-3 inline-flex items-center gap-1.5 rounded-full bg-[#DDF4FF] px-3 py-1 text-xs font-extrabold text-[#1CB0F6]">
              <Sparkles className="h-3.5 w-3.5" />
              Mocked Placeholder
            </div>
            <p className="mt-3 text-sm font-semibold text-[#777777] dark:text-[#AFAFAF]">
              {modalInfo.body}
            </p>
            <DuoButton
              variant="secondary"
              fullWidth
              className="mt-5"
              onClick={() => setModalInfo(null)}
            >
              Got It
            </DuoButton>
          </div>
        )}
      </Modal>
    </div>
  );
}
