"use client";

import React, { useEffect, useRef } from "react";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useApp } from "../context/AppContext";
import { ensureGsap } from "../lib/gsap";

interface AboutServicesTransitionProps {
  about: React.ReactNode;
  services: React.ReactNode;
}

/**
 * Coordinates a smooth scrubbed transition between AboutMeCta and TechStack (Services):
 * About gently recedes with depth while Services rises like a smooth sheet over it.
 */
export function AboutServicesTransition({ about, services }: AboutServicesTransitionProps) {
  const { reducedMotion } = useApp();
  const aboutInnerRef = useRef<HTMLDivElement>(null);
  const scrimRef = useRef<HTMLDivElement>(null);
  const sheetTriggerRef = useRef<HTMLDivElement>(null);
  const sheetCardRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const aboutInner = aboutInnerRef.current;
    const scrim = scrimRef.current;
    const sheetTrigger = sheetTriggerRef.current;
    const sheetCard = sheetCardRef.current;
    if (!aboutInner || !scrim || !sheetTrigger || !sheetCard) return;

    const g = ensureGsap();

    if (reducedMotion) {
      g.set([aboutInner, scrim, sheetCard], { clearProps: "all" });
      return;
    }

    const tl = g.timeline({
      scrollTrigger: {
        trigger: sheetTrigger,
        start: "top bottom",
        end: "top top",
        scrub: 0.45,
        invalidateOnRefresh: true,
      },
    });

    tl.fromTo(
      aboutInner,
      { scale: 1, yPercent: 0, opacity: 1, filter: "blur(0px)" },
      { scale: 0.94, yPercent: -3, opacity: 0.35, filter: "blur(4px)", ease: "none" },
      0
    )
      .fromTo(scrim, { opacity: 0 }, { opacity: 0.14, ease: "none" }, 0)
      .fromTo(
        sheetCard,
        {
          scale: 0.94,
          borderTopLeftRadius: "3rem",
          borderTopRightRadius: "3rem",
          boxShadow: "0 -30px 80px -14px rgba(0, 63, 35, 0.34)",
        },
        {
          scale: 1,
          borderTopLeftRadius: "0rem",
          borderTopRightRadius: "0rem",
          boxShadow: "0 0px 0px 0px rgba(0, 63, 35, 0)",
          ease: "power1.out",
        },
        0
      );

    const rafId = requestAnimationFrame(() => ScrollTrigger.refresh());

    return () => {
      cancelAnimationFrame(rafId);
      tl.scrollTrigger?.kill();
      tl.kill();
      g.set([aboutInner, scrim, sheetCard], { clearProps: "all" });
    };
  }, [reducedMotion]);

  return (
    <div className="relative w-full overflow-x-clip">
      <div className={reducedMotion ? "relative z-0 bg-light" : "lg:sticky lg:top-0 z-0 bg-light"}>
        <div ref={aboutInnerRef} className="will-change-transform origin-center">
          {about}
        </div>
        <div
          ref={scrimRef}
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-10 bg-dark opacity-0"
        />
      </div>

      <div ref={sheetTriggerRef} className="relative z-20">
        <div
          ref={sheetCardRef}
          className="relative w-full bg-[#0F7C3D] overflow-hidden will-change-transform origin-top"
        >
          {services}
        </div>
      </div>
    </div>
  );
}
