"use client";

/**
 * Tactile 3D chunky button matching Duolingo's signature bottom-lip press physics.
 * Centralizing variants here avoids repeating border-b-4 press classes across 15+ screens.
 */

import type { ButtonHTMLAttributes, ReactNode } from "react";

export type DuoButtonVariant = "primary" | "secondary" | "danger" | "super" | "outline" | "white";
export type DuoButtonSize = "sm" | "md" | "lg";

interface DuoButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: DuoButtonVariant;
  size?: DuoButtonSize;
  fullWidth?: boolean;
  children: ReactNode;
}

const VARIANT_CLASSES: Record<DuoButtonVariant, string> = {
  primary:
    "bg-[#58CC02] hover:bg-[#61E002] border-[#46A302] text-white border-b-4 active:border-b-2 active:translate-y-[2px]",
  secondary:
    "bg-[#1CB0F6] hover:bg-[#2CC0FF] border-[#1899D6] text-white border-b-4 active:border-b-2 active:translate-y-[2px]",
  danger:
    "bg-[#FF4B4B] hover:bg-[#FF5F5F] border-[#EA2B2B] text-white border-b-4 active:border-b-2 active:translate-y-[2px]",
  super:
    "bg-[#3B4EFF] hover:bg-[#4B5DFF] border-[#2836C9] text-white border-b-4 active:border-b-2 active:translate-y-[2px]",
  outline:
    "bg-white dark:bg-[#1A2B32] hover:bg-[#F7F7F7] dark:hover:bg-[#22363F] border-2 border-[#E5E5E5] dark:border-[#37464F] border-b-4 text-[#1CB0F6] active:border-b-2 active:translate-y-[2px]",
  white:
    "bg-white hover:bg-[#F7F7F7] border-2 border-white/80 border-b-[#D5D5D5] border-b-4 text-[#1C387A] active:border-b-2 active:translate-y-[2px]",
};

const DISABLED_CLASS =
  "bg-[#E5E5E5] dark:bg-[#37464F] border-b-4 border-[#CECECE] dark:border-[#28343B] text-[#AFAFAF] dark:text-[#6A7C86] cursor-not-allowed";

const SIZE_CLASSES: Record<DuoButtonSize, string> = {
  sm: "px-4 py-2 text-xs rounded-xl",
  md: "px-5 py-3 text-sm rounded-2xl",
  lg: "px-7 py-3.5 text-base rounded-2xl",
};

export function DuoButton({
  variant = "primary",
  size = "md",
  fullWidth = false,
  disabled = false,
  className = "",
  type = "button",
  children,
  ...rest
}: DuoButtonProps) {
  return (
    <button
      type={type}
      disabled={disabled}
      className={[
        "inline-flex items-center justify-center gap-2 font-extrabold uppercase tracking-wider transition-all select-none cursor-pointer",
        SIZE_CLASSES[size],
        disabled ? DISABLED_CLASS : VARIANT_CLASSES[variant],
        fullWidth ? "w-full" : "",
        className,
      ].join(" ")}
      {...rest}
    >
      {children}
    </button>
  );
}
