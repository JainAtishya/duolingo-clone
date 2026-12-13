"use client";

/**
 * Original multi-part animated SVG Owl mascot.
 * Animates body bounce/spin, shoulder-pivoted wings, blinking eyes, and sparkles per mood.
 */

import { useId } from "react";

export type OwlMood = "idle" | "happy" | "sad" | "pleading" | "celebrate" | "super" | "spin";

interface DuoOwlProps {
  mood?: OwlMood;
  size?: number;
  spinLoop?: boolean;
  className?: string;
}

export function DuoOwl({ mood = "idle", size = 96, spinLoop = false, className = "" }: DuoOwlProps) {
  const gradId = useId();
  const isSuper = mood === "super";
  const isSpinning = mood === "spin";
  const isPleading = mood === "pleading";
  const isHappy = mood === "happy" || mood === "celebrate" || isSpinning || spinLoop;
  const isSad = mood === "sad";
  const isCelebrating = mood === "celebrate";

  const bodyFill = isSuper ? `url(#${gradId})` : "#58CC02";
  const wingFill = isSuper ? "#7B61FF" : "#46A302";
  const bellyFill = isSuper ? "#C7B8FF" : "#89E219";

  const bodyMotion = isCelebrating
    ? "animate-duo-owl-celebrate"
    : isSpinning || spinLoop
      ? "animate-duo-owl-spin-loop"
      : mood === "idle" || mood === "happy"
        ? "animate-duo-owl-idle"
        : mood === "super"
          ? "animate-duo-float"
          : "";

  const flapWings = isHappy || isSuper;

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 120 120"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={`select-none ${className}`}
      aria-label={`Mascot owl (${mood})`}
    >
      {isSuper && (
        <defs>
          <linearGradient id={gradId} x1="15" y1="15" x2="105" y2="105" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#2EE59D" />
            <stop offset="50%" stopColor="#1CB0F6" />
            <stop offset="100%" stopColor="#CE82FF" />
          </linearGradient>
        </defs>
      )}

      {/* Ground pedestal shadow stays anchored while the owl hops/spins above it */}
      <ellipse
        cx="60"
        cy="109"
        rx={isCelebrating ? 28 : 37}
        ry="8.5"
        fill="currentColor"
        className="text-[#EBEBEB] transition-all dark:text-black/35"
      />

      {/* Celebratory / Super floating sparkles */}
      {(isCelebrating || isSuper) && (
        <g fill={isSuper ? "#1CB0F6" : "#FFC800"}>
          <path
            d="M16 26 L18 20 L20 26 L26 28 L20 30 L18 36 L16 30 L10 28 Z"
            className="animate-duo-sparkle"
          />
          <path
            d="M102 22 L104 17 L106 22 L111 24 L106 26 L104 31 L102 26 L97 24 Z"
            className="animate-duo-sparkle"
          />
        </g>
      )}

      <g className={bodyMotion}>
        {/* Feet */}
        <path d="M44 102 C42 108 49 109 51 103" stroke="#FF9600" strokeWidth="5.5" strokeLinecap="round" />
        <path d="M76 102 C78 108 71 109 69 103" stroke="#FF9600" strokeWidth="5.5" strokeLinecap="round" />

        {/* Shoulder-pivoted wings that flap cheerfully when happy/super/celebrating */}
        <g className={flapWings ? "animate-duo-wing-left" : ""}>
          <ellipse
            cx="22"
            cy={isHappy ? "58" : "70"}
            rx="11"
            ry="20"
            transform={isHappy ? "rotate(-26 22 58)" : "rotate(14 22 70)"}
            fill={wingFill}
          />
        </g>
        <g className={flapWings ? "animate-duo-wing-right" : ""}>
          <ellipse
            cx="98"
            cy={isHappy ? "58" : "70"}
            rx="11"
            ry="20"
            transform={isHappy ? "rotate(26 98 58)" : "rotate(-14 98 70)"}
            fill={wingFill}
          />
        </g>

        {/* Plump owl silhouette */}
        <path
          d="M32 26 C30 16 40 16 45 23 C54 20 66 20 75 23 C80 16 90 16 88 26 C95 36 97 52 95 72 C93 92 79 103 60 103 C41 103 27 92 25 72 C23 52 25 36 32 26 Z"
          fill={bodyFill}
        />

        {/* Belly feathers */}
        <ellipse cx="60" cy="79" rx="22" ry="16" fill={bellyFill} opacity="0.65" />
        <path
          d="M51 74 Q54 78 57 74 M63 74 Q66 78 69 74 M57 82 Q60 86 63 82"
          stroke={bodyFill}
          strokeWidth="2.5"
          strokeLinecap="round"
        />

        {/* Rosy cheeks when happy or celebrating */}
        {isHappy && (
          <>
            <ellipse cx="33" cy="61" rx="5.5" ry="3.2" fill="#FF86D0" opacity="0.65" />
            <ellipse cx="87" cy="61" rx="5.5" ry="3.2" fill="#FF86D0" opacity="0.65" />
          </>
        )}

        {/* Expressive blinking / pleading watery eyes */}
        <g className={isSad || isPleading ? "" : "animate-duo-blink"}>
          <circle cx="44" cy="48" r="15" fill="#FFFFFF" />
          <circle cx="76" cy="48" r="15" fill="#FFFFFF" />
          {isPleading ? (
            <>
              {/* Big glistening pleading puppy-dog eyes with watery blue rims & highlights */}
              <circle cx="45" cy="49" r="11" fill="#1F2933" />
              <circle cx="75" cy="49" r="11" fill="#1F2933" />
              <path d="M35 53 Q45 60 55 53" stroke="#58C7F3" strokeWidth="2.8" strokeLinecap="round" fill="none" />
              <path d="M65 53 Q75 60 85 53" stroke="#58C7F3" strokeWidth="2.8" strokeLinecap="round" fill="none" />
              <circle cx="41.5" cy="44" r="3.6" fill="#FFFFFF" />
              <circle cx="71.5" cy="44" r="3.6" fill="#FFFFFF" />
              <circle cx="49" cy="52.5" r="1.9" fill="#FFFFFF" opacity="0.9" />
              <circle cx="79" cy="52.5" r="1.9" fill="#FFFFFF" opacity="0.9" />
            </>
          ) : (
            <>
              <circle cx="46" cy={isSad ? "50" : "48"} r="7.5" fill="#1F2933" />
              <circle cx="74" cy={isSad ? "50" : "48"} r="7.5" fill="#1F2933" />
              <circle cx="48.5" cy="44.5" r="2.6" fill="#FFFFFF" />
              <circle cx="76.5" cy="44.5" r="2.6" fill="#FFFFFF" />
            </>
          )}
        </g>

        {isSad && (
          <>
            <path d="M33 38 Q40 33 48 36" stroke={wingFill} strokeWidth="3.2" strokeLinecap="round" fill="none" />
            <path d="M87 38 Q80 33 72 36" stroke={wingFill} strokeWidth="3.2" strokeLinecap="round" fill="none" />
          </>
        )}

        {/* Beak */}
        <path
          d="M54 54 L66 54 L60 65 Z"
          fill="#FFC800"
          stroke="#FF9600"
          strokeWidth="1.5"
          strokeLinejoin="round"
        />
        {isHappy && <ellipse cx="60" cy="61" rx="3.2" ry="2.8" fill="#EA2B2B" />}
      </g>
    </svg>
  );
}
