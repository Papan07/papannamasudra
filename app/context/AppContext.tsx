"use client";

import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import Lenis from "lenis";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { COPY, type Locale } from "../data/portfolio";
import { ensureGsap } from "../lib/gsap";
import { sfx } from "../lib/sfx";

interface AppContextValue {
  locale: Locale;
  setLocale: (loc: Locale) => void;
  t: (typeof COPY)["en"] | (typeof COPY)["es"];
  reducedMotion: boolean;
  toggleReducedMotion: () => void;
  readableMode: boolean;
  toggleReadableMode: () => void;
  muted: boolean;
  toggleMuted: () => void;
  contactOpen: boolean;
  openContact: () => void;
  closeContact: () => void;
  mobileMenuOpen: boolean;
  setMobileMenuOpen: (v: boolean) => void;
  isRouteDark: boolean;
  preloaderDone: boolean;
  setPreloaderDone: (v: boolean) => void;
  motionTime: (seconds: number) => number;
  navigateTo: (href: string) => void;
}

const AppContext = createContext<AppContextValue | null>(null);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();

  const [locale, setLocale] = useState<Locale>("en");
  const [reducedMotion, setReducedMotion] = useState(false);
  const [readableMode, setReadableMode] = useState(false);
  const [muted, setMuted] = useState(true);
  const [contactOpen, setContactOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [preloaderDone, setPreloaderDone] = useState(false);

  const lenisRef = useRef<Lenis | null>(null);
  const isRouteDark = pathname?.startsWith("/experiments") ?? false;

  // Initialize SFX + Lenis smooth scroll
  useEffect(() => {
    sfx.init();
    const g = ensureGsap();

    const lenis = new Lenis({
      duration: 1.15,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
    });
    lenisRef.current = lenis;
    lenis.on("scroll", ScrollTrigger.update);

    const tick = (time: number) => {
      lenis.raf(time * 1000);
    };
    g.ticker.add(tick);
    g.ticker.lagSmoothing(0);

    return () => {
      lenis.off("scroll", ScrollTrigger.update);
      g.ticker.remove(tick);
      lenis.destroy();
      lenisRef.current = null;
    };
  }, []);

  useEffect(() => {
    if (reducedMotion || contactOpen || mobileMenuOpen || !preloaderDone) {
      lenisRef.current?.stop();
    } else {
      lenisRef.current?.start();
    }
  }, [reducedMotion, contactOpen, mobileMenuOpen, preloaderDone]);

  // Sync html & body classes
  useEffect(() => {
    const html = document.documentElement;
    html.classList.toggle("readable", readableMode);
    html.classList.toggle("reduced-motion", reducedMotion);
  }, [readableMode, reducedMotion]);

  useEffect(() => {
    const body = document.body;
    body.classList.toggle("is-dark", isRouteDark);
    body.classList.toggle("is-fixed", isRouteDark);
    if (contactOpen || mobileMenuOpen) {
      body.classList.add("overflow-hidden");
    } else {
      body.classList.remove("overflow-hidden");
    }
  }, [isRouteDark, contactOpen, mobileMenuOpen]);

  useEffect(() => {
    sfx.setMuted(muted);
  }, [muted]);

  const motionTime = useCallback(
    (seconds: number) => (reducedMotion ? 0.001 : seconds),
    [reducedMotion]
  );

  const toggleReducedMotion = useCallback(() => {
    sfx.play("click");
    setReducedMotion((v) => !v);
  }, []);

  const toggleReadableMode = useCallback(() => {
    sfx.play("click");
    setReadableMode((v) => !v);
  }, []);

  const toggleMuted = useCallback(() => {
    setMuted((v) => {
      const next = !v;
      sfx.setMuted(next);
      if (!next) {
        sfx.play("click");
      }
      return next;
    });
  }, []);

  const openContact = useCallback(() => {
    setContactOpen(true);
  }, []);

  const closeContact = useCallback(() => {
    setContactOpen(false);
  }, []);

  const navigateTo = useCallback(
    (href: string) => {
      if (!href) return;
      if (href.startsWith("http") || href.startsWith("mailto:")) {
        window.open(href, "_blank", "noopener,noreferrer");
        return;
      }
      if (href === pathname) {
        lenisRef.current?.scrollTo(0);
        return;
      }
      sfx.play("mainTransition");
      window.dispatchEvent(
        new CustomEvent("app:route-transition", {
          detail: {
            href,
            navigate: () => {
              router.push(href);
              window.scrollTo(0, 0);
            },
          },
        })
      );
    },
    [pathname, router]
  );

  return (
    <AppContext.Provider
      value={{
        locale,
        setLocale,
        t: COPY[locale],
        reducedMotion,
        toggleReducedMotion,
        readableMode,
        toggleReadableMode,
        muted,
        toggleMuted,
        contactOpen,
        openContact,
        closeContact,
        mobileMenuOpen,
        setMobileMenuOpen,
        isRouteDark,
        preloaderDone,
        setPreloaderDone,
        motionTime,
        navigateTo,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) {
    throw new Error("useApp must be used inside AppProvider");
  }
  return ctx;
}
