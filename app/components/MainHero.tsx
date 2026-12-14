"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import { useApp } from "../context/AppContext";
import { ensureGsap, scrambleTextTween } from "../lib/gsap";
import { Icon3D } from "./Icon3D";
import { PixelStair } from "./PixelStair";
import { BallonVideoCanvas } from "./BallonVideoCanvas";
import { HeroRunningHorse } from "./HeroRunningHorse";

const DEV_WORDS = ["creative", "frontend", "game"] as const;

export function MainHero() {
  const { t, motionTime, reducedMotion, preloaderDone } = useApp();
  const sectionRef = useRef<HTMLElement>(null);

  // Rotating [Creative / Frontend / Game} Developer
  const [wordIdx, setWordIdx] = useState(0);
  const currentWordRef = useRef<HTMLSpanElement>(null);
  const nextWordRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const g = ensureGsap();
    let tl: gsap.core.Timeline | null = null;

    const cycle = () => {
      if (!currentWordRef.current || !nextWordRef.current) return;
      const nextIdx = (wordIdx + 1) % DEV_WORDS.length;
      nextWordRef.current.textContent = DEV_WORDS[nextIdx];
      const nextWidth = nextWordRef.current.getBoundingClientRect().width;

      tl = g.timeline({
        defaults: { ease: "osmo" },
        onComplete: () => {
          if (currentWordRef.current && nextWordRef.current) {
            currentWordRef.current.textContent = DEV_WORDS[nextIdx];
            g.set(currentWordRef.current, { y: 0 });
            g.set(nextWordRef.current, { y: "2rem" });
          }
          setWordIdx(nextIdx);
        },
      });
      tl.to(currentWordRef.current, { width: nextWidth, duration: motionTime(0.25) }, 0)
        .to(currentWordRef.current, { y: "-2rem", duration: motionTime(0.4) }, 0)
        .to(nextWordRef.current, { y: 0, duration: motionTime(0.4) }, 0);
    };

    const timer = setTimeout(cycle, 5000);
    return () => {
      clearTimeout(timer);
      tl?.kill();
    };
  }, [wordIdx, motionTime]);

  // Code line scramble: game_dev + front_dev = undefined; <-> creative_dev;
  const prefixRef = useRef<HTMLSpanElement>(null);
  const undefinedMeasureRef = useRef<HTMLSpanElement>(null);
  const creativeMeasureRef = useRef<HTMLSpanElement>(null);
  const scrambleRef = useRef<HTMLSpanElement>(null);
  const [codeWidth, setCodeWidth] = useState(0);
  const offsetXRef = useRef(0);
  const codeTlRef = useRef<gsap.core.Timeline | null>(null);

  useEffect(() => {
    const g = ensureGsap();
    const updateWidth = () => {
      if (!undefinedMeasureRef.current || !creativeMeasureRef.current || !prefixRef.current) return;
      const cw = creativeMeasureRef.current.getBoundingClientRect().width;
      const uw = undefinedMeasureRef.current.getBoundingClientRect().width;
      setCodeWidth(cw);
      offsetXRef.current = cw - uw;
      g.set(prefixRef.current, { x: cw - uw });
    };
    updateWidth();
    window.addEventListener("resize", updateWidth);
    return () => window.removeEventListener("resize", updateWidth);
  }, []);

  const onCodeEnter = () => {
    const g = ensureGsap();
    if (!prefixRef.current || !scrambleRef.current) return;
    codeTlRef.current?.kill();
    const tl = g.timeline();
    tl.to(prefixRef.current, { x: 0, duration: motionTime(0.5), ease: "osmo" }, 0);
    tl.add(scrambleTextTween(scrambleRef.current, "creative_dev", motionTime(0.4)), motionTime(0.2));
    codeTlRef.current = tl;
  };

  const onCodeLeave = () => {
    const g = ensureGsap();
    if (!prefixRef.current || !scrambleRef.current) return;
    codeTlRef.current?.kill();
    const tl = g.timeline();
    tl.to(prefixRef.current, { x: offsetXRef.current, duration: motionTime(0.5), ease: "osmo" }, 0);
    tl.add(scrambleTextTween(scrambleRef.current, "undefined", motionTime(0.4)), 0);
    codeTlRef.current = tl;
  };

  // Ball hover floating badge & spin prompt
  const canvasParentRef = useRef<HTMLDivElement>(null);
  const badgeRef = useRef<HTMLDivElement>(null);
  const [ballHovered, setBallHovered] = useState(false);
  const [hasInteracted, setHasInteracted] = useState(false);
  const [showSpinHint, setShowSpinHint] = useState(false);
  const spinHintStartedRef = useRef(false);
  const spinTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const handleInteracted = useCallback(() => {
    setHasInteracted(true);
    setShowSpinHint(false);
    if (spinTimerRef.current) clearTimeout(spinTimerRef.current);
  }, []);

  useEffect(() => {
    const g = ensureGsap();
    const parent = canvasParentRef.current;
    const badge = badgeRef.current;
    if (!parent || !badge) return;

    const qx = g.quickTo(badge, "x", { duration: motionTime(0.3), ease: "power3.out" });
    const qy = g.quickTo(badge, "y", { duration: motionTime(0.3), ease: "power3.out" });

    const onMove = (e: MouseEvent) => {
      const rect = parent.getBoundingClientRect();
      qx(e.clientX - rect.left - badge.offsetWidth / 2);
      qy(e.clientY - rect.top);
      if (!spinHintStartedRef.current && !hasInteracted) {
        spinHintStartedRef.current = true;
        spinTimerRef.current = setTimeout(() => {
          setShowSpinHint(true);
        }, 5000);
      }
    };

    parent.addEventListener("mousemove", onMove);
    return () => {
      parent.removeEventListener("mousemove", onMove);
      if (spinTimerRef.current) clearTimeout(spinTimerRef.current);
    };
  }, [motionTime, hasInteracted]);

  // Entrance timeline matching Ea() from entry.js
  const hasPlayedEntranceRef = useRef(false);
  useEffect(() => {
    const section = sectionRef.current;
    if (!section || reducedMotion || hasPlayedEntranceRef.current) return;
    const g = ensureGsap();

    const playEntrance = () => {
      if (hasPlayedEntranceRef.current) return;
      hasPlayedEntranceRef.current = true;
      const mainEl = section.querySelector("[data-home-main]");
      const titleEls = section.querySelectorAll("[data-home-title]");
      const fadeEls = section.querySelectorAll("[data-home-fade]");
      if (!mainEl) return;

      const tl = g.timeline();
      tl.fromTo(
        mainEl,
        { yPercent: 25, scale: 0.88 },
        { yPercent: 0, scale: 1, duration: 1.6, ease: "energy", clearProps: "transform" },
        0
      )
        .fromTo(mainEl, { opacity: 0 }, { opacity: 1, duration: 0.8, ease: "fade" }, 0)
        .fromTo(
          titleEls,
          { opacity: 0, y: 24 },
          { opacity: 1, y: 0, duration: 1, ease: "energy", stagger: 0.08, clearProps: "transform" },
          0.25
        )
        .fromTo(
          fadeEls,
          { opacity: 0, y: 16 },
          { opacity: 1, y: 0, duration: 0.9, ease: "energy", stagger: 0.05, clearProps: "transform" },
          0.4
        );
    };

    if (preloaderDone) {
      playEntrance();
    } else {
      window.addEventListener("app:preloader-curtain-lift", playEntrance, { once: true });
    }

    return () => {
      window.removeEventListener("app:preloader-curtain-lift", playEntrance);
    };
  }, [reducedMotion, preloaderDone]);

  return (
    <div className="relative w-full">
      <div className="is-faded absolute top-0 left-0 w-full h-full dot-grid" aria-hidden="true" />
      <section
        ref={sectionRef}
        aria-labelledby="hero-title"
        className="lg:min-h-[calc(100dvh-6rem)] lg:flex justify-center items-stretch px-x-site pt-4 pb-24 sm:pb-28 md:py-10 md:pb-28 lg:py-30 relative"
      >
        <div className="container w-full flex flex-col justify-between">
          {/* Top Row */}
          <div className="w-full lg:grid lg:grid-cols-12">
            <div className="col-start-1 col-span-3 flex flex-col" aria-hidden="true">
              <p className="display-m text-with-brackets lg:hidden mb-4 md:mb-8">
                Creative Developer
              </p>
              <div
                data-home-fade=""
                className="hidden text-with-brackets heading-s mb-12 lg:flex overflow-hidden"
              >
                <div className="relative overflow-hidden">
                  <span ref={currentWordRef} className="block pt-0.5 capitalize">
                    {DEV_WORDS[0]}
                  </span>
                  <span
                    ref={nextWordRef}
                    className="block pt-0.5 absolute top-0 left-0 capitalize [transform:translateY(2rem)]"
                  >
                    {DEV_WORDS[1]}
                  </span>
                </div>
                <span className="pt-0.5">&nbsp;Developer</span>
              </div>
              <p
                data-home-fade=""
                className="code-line-selection-effect display-s lg:heading-s text-with-comment mb-10 lg:mb-0"
              >
                {t.hero.welcomeLabel}
              </p>
            </div>

            <div
              onMouseEnter={onCodeEnter}
              onMouseLeave={onCodeLeave}
              className="hidden code-line-selection-effect col-start-9 col-span-4 lg:flex flex-col h-fit py-2 group cursor-default"
            >
              <p
                data-home-fade=""
                className="heading-s leading-[150%]! text-right transition-colors-custom overflow-hidden pb-[0.15rem] mb-[-0.15rem]"
                aria-hidden="true"
              >
                <span ref={prefixRef} className="inline-block">
                  {" game_dev "}
                  <span className="group-hover:text-red-accent">+</span>
                  {" front_dev "}
                  <span className="group-hover:text-red-accent">=&nbsp;</span>
                </span>
                <span
                  className="relative inline-block"
                  style={{ width: codeWidth ? `${codeWidth}px` : "auto" }}
                >
                  <span ref={undefinedMeasureRef} className="invisible inline-block">
                    undefined
                  </span>
                  <span ref={creativeMeasureRef} className="invisible absolute right-0 top-0">
                    creative_dev
                  </span>
                  <span
                    ref={scrambleRef}
                    className="text-blue-gray group-hover:text-blue transition-colors-custom absolute right-0 top-0 whitespace-nowrap"
                  >
                    undefined
                  </span>
                </span>
                <span className="group-hover:text-red-accent">;</span>
              </p>
            </div>
          </div>

          {/* Center 3D Soccer Ball */}
          <div
            ref={canvasParentRef}
            data-home-main=""
            className="w-full h-90 md:h-130 lg:w-160 lg:h-160 2xl:w-150 2xl:h-150 lg:absolute lg:top-0 lg:left-0 lg:bottom-0 lg:right-0 lg:m-auto"
          >
            <BallonVideoCanvas
              onHoverChange={setBallHovered}
              onInteracted={handleInteracted}
            />
            <div
              className={`heading-xs font-bold! flex items-center gap-x-2 absolute -top-10 left-0 right-0 mx-auto w-fit h-fit p-1 text-blue hover-link-opacity-transition pointer-events-none ${showSpinHint && !hasInteracted ? "opacity-100" : "opacity-0"
                }`}
              aria-hidden="true"
            >
              {t.hero.spinBallLabel}
            </div>
            <div
              ref={badgeRef}
              className={`hidden absolute px-4 top-0 left-0 w-fit h-14 lg:flex items-center justify-center bg-light border-[#000000] border-2 text-button-explore shadow-[3px_3px_0_0_#000] pointer-events-none select-none hover-link-opacity-transition ${ballHovered ? "opacity-100" : "opacity-0"
                }`}
              aria-hidden="true"
            >
              {t.hero.hoverBallLabel}
            </div>
          </div>

          {/* Bottom Row */}
          <div className="w-full lg:grid lg:grid-cols-12 lg:items-end">
            <div className="lg:col-start-1 lg:col-span-4 flex flex-col">
              <div data-home-fade="" className="hidden lg:block">
                <Icon3D
                  icon="chubyHearth"
                  scale={1.35}
                  edgeThreshold={2}
                  label="3D Heart Icon"
                />
              </div>
              <h1
                id="hero-title"
                data-home-title=""
                className="display-l lg:heading-hero mb-4 mt-10 lg:mt-20"
              >
                {t.hero.title}
              </h1>
              <p data-home-title="" className="display-l lg:heading-hero">
                {t.hero.subtitle}
              </p>
              <div data-home-fade="">
                <PixelStair className="hidden lg:block w-7.5 mt-8 hover-red" />
              </div>
            </div>

            <div className="lg:col-start-10 lg:col-span-3 flex flex-col items-end">
              <div
                data-home-fade=""
                className="mobile-body lg:text-body text-left lg:text-right mt-4 md:mt-10 lg:mt-0"
              >
                I&apos;m <span className="highlight">Papan Namasudra</span>, a creative developer
                from India. This is where I share the work I&apos;ve done, what I&apos;m into,
                and who I am behind the code.
              </div>
              <div data-home-fade="">
                <PixelStair flip className="hidden lg:block w-7.5 mt-20 hover-red" />
              </div>
            </div>
          </div>
        </div>
      </section>
      <HeroRunningHorse />
    </div>
  );
}
