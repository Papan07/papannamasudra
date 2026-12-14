import type { Metadata } from "next";
import { Suspense } from "react";
import { Geist, Geist_Mono } from "next/font/google";
import localFont from "next/font/local";
import "swiper/css";
import "swiper/css/effect-fade";
import "./globals.css";
import { AppShell } from "./components/AppShell";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const archimoto = localFont({
  variable: "--font-archimoto",
  display: "swap",
  src: [
    { path: "../public/fonts/ARCHIMOTOV00-THIN.woff2", weight: "100", style: "normal" },
    { path: "../public/fonts/ARCHIMOTOV00-LIGHT.woff2", weight: "300", style: "normal" },
    { path: "../public/fonts/ARCHIMOTOV00-REGULAR.woff2", weight: "400", style: "normal" },
    { path: "../public/fonts/ARCHIMOTOV00-MEDIUM.woff2", weight: "500", style: "normal" },
    { path: "../public/fonts/ARCHIMOTOV00-SEMIBOLD.woff2", weight: "600", style: "normal" },
    { path: "../public/fonts/ARCHIMOTOV00-BOLD.woff2", weight: "700", style: "normal" },
    { path: "../public/fonts/ARCHIMOTOV00-HEAVY.woff2", weight: "800", style: "normal" },
    { path: "../public/fonts/ARCHIMOTOV00-BLACK.woff2", weight: "900", style: "normal" },
  ],
});

export const metadata: Metadata = {
  title: "Papan Namasudra — Creative Developer",
  description:
    "I'm Papan Namasudra, a creative developer from India. I build interactive experiences, games and websites. Selected work, experiments, and who I am outside of it.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en-US"
      className={`${geistSans.variable} ${geistMono.variable} ${archimoto.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">
        <Suspense fallback={null}>
          <AppShell>{children}</AppShell>
        </Suspense>
      </body>
    </html>
  );
}
