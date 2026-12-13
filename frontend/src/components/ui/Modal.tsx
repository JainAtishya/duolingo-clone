"use client";

/**
 * Reusable accessible modal dialog with Escape-key and backdrop click dismissal.
 * Shared across Guidebook, Out-of-Hearts, Exit Lesson, Super Promo, and Coming Soon popups.
 */

import { useEffect, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { X } from "lucide-react";

interface ModalProps {
  open: boolean;
  onClose: () => void;
  title?: string;
  hideHeader?: boolean;
  maxWidthClass?: string;
  children: ReactNode;
}

export function Modal({
  open,
  onClose,
  title,
  hideHeader = false,
  maxWidthClass = "max-w-md",
  children,
}: ModalProps) {
  useEffect(() => {
    if (!open) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [open, onClose]);

  if (!open || typeof document === "undefined") return null;

  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
      className="fixed inset-0 z-[60] flex items-center justify-center bg-black/55 p-4 backdrop-blur-[2px]"
    >
      <div
        className={`animate-duo-pop no-scrollbar relative max-h-[90vh] w-full overflow-y-auto ${maxWidthClass} rounded-3xl border-2 border-[#E5E5E5] bg-white p-5 shadow-xl dark:border-[#37464F] dark:bg-[#1A2B32] sm:p-6`}
      >
        {!hideHeader && (
          <div className="mb-3 flex items-center justify-between gap-3">
            {title ? (
              <h2 className="text-xl font-extrabold text-[#3C3C3C] dark:text-[#F1F7FB]">
                {title}
              </h2>
            ) : (
              <span />
            )}
            <button
              type="button"
              onClick={onClose}
              aria-label="Close dialog"
              className="rounded-xl p-1.5 text-[#AFAFAF] transition-colors hover:bg-[#F7F7F7] hover:text-[#3C3C3C] dark:hover:bg-[#243741] dark:hover:text-white cursor-pointer"
            >
              <X className="h-5 w-5 stroke-[2.5]" />
            </button>
          </div>
        )}
        {children}
      </div>
    </div>,
    document.body,
  );
}
