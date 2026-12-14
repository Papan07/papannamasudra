"use client";

import React, { useEffect, useRef } from "react";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useApp } from "../context/AppContext";
import { ensureGsap } from "../lib/gsap";

interface HeroProjectsRevealProps {
  hero: React.ReactNode;
  projects: React.ReactNode;
}

/**
 * Pins the hero stage and reveals the Projects section rising from the bottom
 * like a new page sheet opening over the hero on scroll.
 */
export function HeroProjectsReveal({ hero, projects }: HeroProjectsRevealProps) {
  const { reducedMotion } = useApp();
  const heroInnerRef = useRef<HTMLDivElement>(null);
  const scrimRef = useRef<HTMLDivElement>(null);
  const sheetTriggerRef = useRef<HTMLDivElement>(null);
  const sheetCardRef = useRef<HTMLDivElement>(null);
  const topEdgeRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const heroInner = heroInnerRef.current;
    const scrim = scrimRef.current;
    const sheetTrigger = sheetTriggerRef.current;
    const sheetCard = sheetCardRef.current;
    const topEdge = topEdgeRef.current;
    if (!heroInner || !scrim || !sheetTrigger || !sheetCard || !topEdge) return;

    const g = ensureGsap();

    if (reducedMotion) {
      g.set([heroInner, scrim, sheetCard, topEdge], { clearProps: "all" });
      return;
    }

    const tl = g.timeline({
      scrollTrigger: {
        trigger: sheetTrigger,
        start: "top bottom",
        end: "top top",
        scrub: 0.35,
        invalidateOnRefresh: true,
      },
    });

    tl.fromTo(
      heroInner,
      { scale: 1, yPercent: 0, opacity: 1, filter: "blur(0px)" },
      { scale: 0.92, yPercent: -3, opacity: 0.25, filter: "blur(5px)", ease: "none" },
      0
    )
      .fromTo(scrim, { opacity: 0 }, { opacity: 0.14, ease: "none" }, 0)
      .fromTo(
        sheetCard,
        {
          scale: 0.92,
          borderTopLeftRadius: "3rem",
          borderTopRightRadius: "3rem",
          boxShadow: "0 -32px 90px -12px rgba(22, 22, 22, 0.24)",
        },
        {
          scale: 1,
          borderTopLeftRadius: "0rem",
          borderTopRightRadius: "0rem",
          boxShadow: "0 0px 0px 0px rgba(22, 22, 22, 0)",
          ease: "power1.out",
        },
        0
      )
      .fromTo(topEdge, { opacity: 1 }, { opacity: 0, ease: "none" }, 0.65);

    ScrollTrigger.refresh();

    return () => {
      tl.scrollTrigger?.kill();
      tl.kill();
      g.set([heroInner, scrim, sheetCard, topEdge], { clearProps: "all" });
    };
  }, [reducedMotion]);

  return (
    <div className="relative w-full overflow-x-clip">
      {/* Pinned Hero on desktop behind incoming Projects sheet */}
      <div className={reducedMotion ? "relative z-0 bg-light" : "lg:sticky lg:top-0 z-0 bg-light"}>
        <div ref={heroInnerRef} className="will-change-transform origin-center">
          {hero}
        </div>
        <div
          ref={scrimRef}
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-10 bg-dark opacity-0"
        />
      </div>

      {/* Incoming Projects sheet opening from the bottom */}
      <div ref={sheetTriggerRef} className="relative z-20">
        <div
          ref={sheetCardRef}
          className="relative w-full bg-light will-change-transform origin-top"
        >
          <div
            ref={topEdgeRef}
            aria-hidden="true"
            className="pointer-events-none absolute top-0 left-0 right-0 h-px bg-dark/15 z-30"
          />
          {projects}
        </div>
      </div>
    </div>
  );
}
