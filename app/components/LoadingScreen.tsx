"use client";

import React, { useEffect, useRef, useState } from "react";
import { useApp } from "../context/AppContext";
import { ensureGsap } from "../lib/gsap";
import { GallopingHorse } from "./HeroRunningHorse";

const INTRO_CHARS = ["P", "A", "P", "A", "N", ".", "D", "E", "V"] as const;

/**
 * Full-screen website intro overlay:
 * Waits briefly for initial hydration & GPU layer compositing, then sweeps a
 * thoroughbred horse smoothly from left to right revealing "PAPAN.DEV" behind it.
 */
export function LoadingScreen() {
  const { reducedMotion, motionTime, setPreloaderDone } = useApp();
  const rootRef = useRef<HTMLDivElement>(null);
  const bgRef = useRef<HTMLDivElement>(null);
  const wordRef = useRef<HTMLDivElement>(null);
  const horseWrapRef = useRef<HTMLDivElement>(null);
  const progressBarRef = useRef<HTMLDivElement>(null);
  const [done, setDone] = useState(false);

  useEffect(() => {
    const g = ensureGsap();
    const root = rootRef.current;
    const bg = bgRef.current;
    const wordEl = wordRef.current;
    const horseWrap = horseWrapRef.current;
    const progressBar = progressBarRef.current;

    const finish = () => {
      setDone(true);
      setPreloaderDone(true);
      window.dispatchEvent(new CustomEvent("app:preloader-curtain-lift"));
      window.dispatchEvent(new CustomEvent("app:preloader-done"));
    };

    if (reducedMotion || !root || !bg || !wordEl || !horseWrap || !progressBar) {
      finish();
      return;
    }

    const letterEls = Array.from(wordEl.querySelectorAll<HTMLElement>("[data-intro-letter]"));
    if (!letterEls.length) {
      finish();
      return;
    }

    // Pure GPU-composited initial state (no CSS filter/text-shadow repaints)
    g.set(letterEls, {
      opacity: 0,
      y: 28,
      scale: 0.72,
      force3D: true,
    });
    g.set(progressBar, { scaleX: 0, opacity: 0.9, force3D: true });

    let gallopTween: gsap.core.Tween | null = null;
    let curtainTl: gsap.core.Timeline | null = null;
    let raf1 = 0;
    let raf2 = 0;
    let delayId: ReturnType<typeof setTimeout> | null = null;
    let cancelled = false;

    // Wait 2 animation frames + brief 120ms settle so Three.js/font hydration never stalls frame 1
    raf1 = requestAnimationFrame(() => {
      raf2 = requestAnimationFrame(() => {
        delayId = setTimeout(() => {
          if (cancelled) return;

          const vw = window.innerWidth;
          const horseWidth = horseWrap.offsetWidth || (vw < 640 ? 112 : 192);
          const wordRect = wordEl.getBoundingClientRect();

          const startX = -horseWidth - 20;
          const endX = vw + 40;
          const duration = vw < 640 ? 2.35 : 2.75;

          const letterCenters = letterEls.map((el) => {
            const r = el.getBoundingClientRect();
            return r.left + r.width * 0.4;
          });
          const revealed = new Array(letterEls.length).fill(false);

          g.set(horseWrap, { x: startX, force3D: true });
          const proxy = { x: startX };

          // Temporarily guard against huge initial frame delta
          g.ticker.lagSmoothing(300, 16);

          gallopTween = g.to(proxy, {
            x: endX,
            duration,
            ease: "none",
            onUpdate: () => {
              const curX = proxy.x;
              horseWrap.style.transform = `translate3d(${curX.toFixed(1)}px, 0, 0)`;

              const horseBackX = curX + horseWidth * 0.12;
              const barProgress = Math.max(
                0,
                Math.min(1, (horseBackX - wordRect.left) / Math.max(1, wordRect.width))
              );
              progressBar.style.transform = `scale3d(${barProgress.toFixed(3)}, 1, 1)`;

              for (let i = 0; i < letterCenters.length; i++) {
                if (!revealed[i] && horseBackX >= letterCenters[i]) {
                  revealed[i] = true;
                  g.to(letterEls[i], {
                    opacity: 1,
                    y: 0,
                    scale: 1,
                    duration: motionTime(0.45),
                    ease: "back.out(1.65)",
                    force3D: true,
                  });
                }
              }
            },
            onComplete: () => {
              letterEls.forEach((el, i) => {
                if (!revealed[i]) {
                  revealed[i] = true;
                  g.to(el, {
                    opacity: 1,
                    y: 0,
                    scale: 1,
                    duration: motionTime(0.25),
                    ease: "power2.out",
                    force3D: true,
                  });
                }
              });

              curtainTl = g.timeline({
                onComplete: () => {
                  setDone(true);
                  setPreloaderDone(true);
                  window.dispatchEvent(new CustomEvent("app:preloader-done"));
                },
              });

              curtainTl
                .to(
                  progressBar,
                  { opacity: 0, duration: motionTime(0.3), ease: "power2.out" },
                  `+=${motionTime(0.4)}`
                )
                .to(
                  wordEl,
                  { opacity: 0, y: -24, duration: motionTime(0.4), ease: "power2.in", force3D: true },
                  "<"
                )
                .call(() => {
                  window.dispatchEvent(new CustomEvent("app:preloader-curtain-lift"));
                }, [], `-=${motionTime(0.15)}`)
                .to(bg, {
                  yPercent: -100,
                  duration: motionTime(0.75),
                  ease: "stripes",
                  force3D: true,
                });
            },
          });
        }, 120);
      });
    });

    return () => {
      cancelled = true;
      cancelAnimationFrame(raf1);
      cancelAnimationFrame(raf2);
      if (delayId) clearTimeout(delayId);
      gallopTween?.kill();
      curtainTl?.kill();
    };
  }, [reducedMotion, motionTime, setPreloaderDone]);

  return (
    <div
      ref={rootRef}
      aria-hidden="true"
      className={`fixed z-900 inset-0 w-full h-screen max-lg:h-svh flex items-center justify-center overflow-hidden text-light select-none ${
        done ? "invisible pointer-events-none" : "pointer-events-auto"
      }`}
    >
      <div ref={bgRef} className="absolute inset-0 w-full h-full bg-[#07080B] will-change-transform" />

      {/* Centered PAPAN.DEV letters revealed one-by-one behind the horse */}
      <div
        ref={wordRef}
        className="relative z-10 flex flex-col items-center justify-center px-4"
      >
        <div className="flex items-baseline font-archimoto font-bold uppercase text-[clamp(2.1rem,8.8vw,7.5rem)] leading-none tracking-[0.06em]">
          {INTRO_CHARS.map((ch, idx) => (
            <span
              key={`${ch}-${idx}`}
              data-intro-letter=""
              className={`inline-block opacity-0 will-change-transform ${
                ch === "." ? "text-[#F4392C] mx-[0.02em]" : "text-white"
              }`}
            >
              {ch}
            </span>
          ))}
        </div>

        <div className="w-full h-[2px] bg-white/10 mt-3 overflow-hidden">
          <div
            ref={progressBarRef}
            className="w-full h-full bg-gradient-to-r from-[#3A5DAE] via-white to-[#F4392C] origin-left scale-x-0 will-change-transform"
          />
        </div>
      </div>

      {/* Smooth Galloping Silver-White Thoroughbred */}
      <div className="pointer-events-none absolute top-1/2 inset-x-0 -translate-y-[58%] z-20">
        <div
          ref={horseWrapRef}
          className="w-28 sm:w-36 md:w-44 lg:w-52 will-change-transform"
          style={{ transform: "translate3d(-100vw, 0, 0)" }}
        >
          <GallopingHorse theme="light" showRider={false} strideSpeed={1.85} paused={done || reducedMotion} />
        </div>
      </div>
    </div>
  );
}
