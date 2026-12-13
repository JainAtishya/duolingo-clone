"use client";

/**
 * In-column Unit Guidebook view presenting spoken example phrases and English meanings.
 */

import { ArrowLeft, Volume2 } from "lucide-react";
import { speakPhrase } from "@/lib/sound";
import type { Unit } from "@/types";
import { DuoOwl } from "@/components/mascot/DuoOwl";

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

interface GuidebookViewProps {
  unit: Unit;
  languageCode: string;
  soundEffects: boolean;
  onBack: () => void;
}

export function GuidebookView({
  unit,
  languageCode,
  soundEffects,
  onBack,
}: GuidebookViewProps) {
  const tips = GUIDEBOOK_TIPS[unit.title] ?? [];

  return (
    <div className="animate-duo-pop flex flex-col gap-6 pb-8">
      <button
        type="button"
        onClick={onBack}
        className="inline-flex w-fit items-center gap-2 text-sm font-extrabold uppercase tracking-wider text-[#AFAFAF] hover:text-[#3C3C3C] dark:hover:text-white cursor-pointer"
      >
        <ArrowLeft className="h-4 w-4 stroke-[2.5]" />
        Back
      </button>

      <div className="flex items-center gap-3 border-b-2 border-[#E5E5E5] pb-5 dark:border-[#37464F] sm:gap-4">
        <DuoOwl mood="happy" size={86} className="shrink-0" />
        <div className="min-w-0 flex-1">
          <h1 className="text-xl font-black text-[#3C3C3C] dark:text-[#F1F7FB] sm:text-2xl">
            Unit {unit.order_index} Guidebook
          </h1>
          <p className="mt-1 text-sm font-bold text-[#777777] dark:text-[#AFAFAF]">
            Explore grammar tips and key phrases for {unit.title.replace(/^Unit \d+:\s*/, "")}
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
              onClick={() => speakPhrase(tip.phrase, languageCode, soundEffects)}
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

