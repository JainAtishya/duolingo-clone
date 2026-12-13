/**
 * Root Next.js layout loading the rounded Nunito font cleanly and wrapping pages in UserProvider.
 */

import type { Metadata } from "next";
import { Nunito } from "next/font/google";
import { UserProvider } from "@/context/UserContext";
import "./globals.css";

const nunito = Nunito({
  subsets: ["latin"],
  weight: ["600", "700", "800", "900"],
  variable: "--font-nunito",
});

export const metadata: Metadata = {
  title: "Duolingo - Learn French with lessons that work",
  description:
    "Learn French and German for free with bite-sized, science-backed interactive lessons, XP streaks, hearts, and leagues.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${nunito.variable} h-full antialiased`} suppressHydrationWarning>
      <body className="min-h-full font-sans antialiased selection:bg-[#DDF4FF] selection:text-[#1CB0F6]">
        <UserProvider>{children}</UserProvider>
      </body>
    </html>
  );
}
