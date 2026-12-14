"use client";

import React, { useEffect, useId, useRef, useState } from "react";
import { useApp } from "../context/AppContext";
import { ensureGsap } from "../lib/gsap";

type GaitKey = [number, number, number]; // [upperDeg, lowerDeg, hoofDeg]

// 8 cyclic Muybridge gallop keyframes (0..1 stride loop) for realistic foreleg motion
// +deg = clockwise/backward, -deg = counter-clockwise/forward
const FORE_KEYS: GaitKey[] = [
  [-42, 10, 14],
  [-24, 4, 20],
  [0, 3, -3],
  [26, 8, -22],
  [28, 56, 20],
  [4, 82, 26],
  [-28, 56, 22],
  [-40, 22, 16],
];

// 8 cyclic Muybridge gallop keyframes for realistic hindleg motion
const HIND_KEYS: GaitKey[] = [
  [-22, -16, 14],
  [-12, -10, 18],
  [8, -6, -2],
  [34, -4, -24],
  [30, -14, 14],
  [4, -32, 26],
  [-16, -26, 22],
  [-24, -18, 16],
];

function sampleGait(keys: GaitKey[], phase01: number): GaitKey {
  const n = keys.length;
  const wrapped = ((phase01 % 1) + 1) % 1;
  const scaled = wrapped * n;
  const idx0 = Math.floor(scaled);
  const idx1 = (idx0 + 1) % n;
  const frac = scaled - idx0;
  const t = 0.5 - 0.5 * Math.cos(frac * Math.PI);

  const a = keys[idx0];
  const b = keys[idx1];
  return [
    a[0] + (b[0] - a[0]) * t,
    a[1] + (b[1] - a[1]) * t,
    a[2] + (b[2] - a[2]) * t,
  ];
}

export interface GallopingHorseProps {
  theme?: "dark" | "light";
  showRider?: boolean;
  strideSpeed?: number;
  paused?: boolean;
  className?: string;
}

/**
 * Shared Muybridge 8-phase 4-beat galloping thoroughbred SVG.
 * Uses local nested pivots so knees & hocks stay biomechanically locked.
 */
export function GallopingHorse({
  theme = "dark",
  showRider = true,
  strideSpeed = 1.8,
  paused = false,
  className = "w-full h-auto overflow-visible",
}: GallopingHorseProps) {
  const rawId = useId();
  const uid = `eq-${rawId.replace(/[^a-zA-Z0-9_-]/g, "")}`;
  const isLight = theme === "light";

  const horseBodyRef = useRef<SVGGElement>(null);
  const riderRef = useRef<SVGGElement>(null);
  const scarfRef = useRef<SVGPathElement>(null);
  const headRef = useRef<SVGGElement>(null);
  const tailRef = useRef<SVGGElement>(null);
  const maneRef = useRef<SVGGElement>(null);
  const shadowRef = useRef<SVGEllipseElement>(null);

  const fnUpperRef = useRef<SVGGElement>(null);
  const fnLowerRef = useRef<SVGGElement>(null);
  const fnHoofRef = useRef<SVGGElement>(null);
  const ffUpperRef = useRef<SVGGElement>(null);
  const ffLowerRef = useRef<SVGGElement>(null);
  const ffHoofRef = useRef<SVGGElement>(null);

  const bnUpperRef = useRef<SVGGElement>(null);
  const bnLowerRef = useRef<SVGGElement>(null);
  const bnHoofRef = useRef<SVGGElement>(null);
  const bfUpperRef = useRef<SVGGElement>(null);
  const bfLowerRef = useRef<SVGGElement>(null);
  const bfHoofRef = useRef<SVGGElement>(null);

  const streak1Ref = useRef<SVGLineElement>(null);
  const streak2Ref = useRef<SVGLineElement>(null);

  useEffect(() => {
    const body = horseBodyRef.current;
    const head = headRef.current;
    const tail = tailRef.current;
    const mane = maneRef.current;
    const shadow = shadowRef.current;

    const fnU = fnUpperRef.current;
    const fnL = fnLowerRef.current;
    const fnH = fnHoofRef.current;
    const ffU = ffUpperRef.current;
    const ffL = ffLowerRef.current;
    const ffH = ffHoofRef.current;

    const bnU = bnUpperRef.current;
    const bnL = bnLowerRef.current;
    const bnH = bnHoofRef.current;
    const bfU = bfUpperRef.current;
    const bfL = bfLowerRef.current;
    const bfH = bfHoofRef.current;

    const s1 = streak1Ref.current;
    const s2 = streak2Ref.current;

    if (
      !body ||
      !head ||
      !tail ||
      !mane ||
      !shadow ||
      !fnU ||
      !fnL ||
      !fnH ||
      !ffU ||
      !ffL ||
      !ffH ||
      !bnU ||
      !bnL ||
      !bnH ||
      !bfU ||
      !bfL ||
      !bfH ||
      !s1 ||
      !s2
    ) {
      return;
    }

    const g = ensureGsap();

    const applyLimb = (
      u: SVGGElement,
      l: SVGGElement,
      h: SVGGElement,
      [uDeg, lDeg, hDeg]: GaitKey
    ) => {
      u.setAttribute("transform", `rotate(${uDeg.toFixed(2)})`);
      l.setAttribute("transform", `rotate(${lDeg.toFixed(2)})`);
      h.setAttribute("transform", `rotate(${hDeg.toFixed(2)})`);
    };

    const applyStridePose = (u01: number) => {
      const tau = u01 * Math.PI * 2;
      const bounce = -3.6 * Math.sin(tau - 1.1) - 1.4;
      const pitch = -3.2 * Math.cos(tau - 0.5);
      body.setAttribute(
        "transform",
        `translate(0, ${bounce.toFixed(2)}) rotate(${pitch.toFixed(2)}, 96, 62)`
      );

      if (riderRef.current) {
        const riderBob = -1.5 * Math.sin(tau - 0.8);
        const riderTilt = 1.6 * Math.cos(tau - 0.4);
        riderRef.current.setAttribute(
          "transform",
          `translate(0, ${riderBob.toFixed(2)}) rotate(${riderTilt.toFixed(2)}, 96, 50)`
        );
      }

      if (scarfRef.current) {
        scarfRef.current.setAttribute(
          "transform",
          `rotate(${(4.5 * Math.sin(tau * 2) - 2).toFixed(2)}, 95, 29)`
        );
      }

      head.setAttribute(
        "transform",
        `rotate(${(-pitch * 0.7 + 1.2 * Math.sin(tau)).toFixed(2)}, 136, 48)`
      );
      tail.setAttribute(
        "transform",
        `rotate(${(7 * Math.sin(tau + 0.7)).toFixed(2)}, 49, 52)`
      );
      mane.setAttribute(
        "transform",
        `rotate(${(4.5 * Math.sin(tau + 1.1)).toFixed(2)}, 148, 26)`
      );

      const shFactor = 0.86 + 0.14 * Math.sin(tau - 1.1);
      shadow.setAttribute(
        "transform",
        `translate(96, 117) scale(${shFactor.toFixed(3)}, 1)`
      );
      shadow.setAttribute("opacity", (0.1 + 0.07 * shFactor).toFixed(3));

      applyLimb(bfU, bfL, bfH, sampleGait(HIND_KEYS, u01));
      applyLimb(bnU, bnL, bnH, sampleGait(HIND_KEYS, u01 - 0.16));
      applyLimb(ffU, ffL, ffH, sampleGait(FORE_KEYS, u01 - 0.43));
      applyLimb(fnU, fnL, fnH, sampleGait(FORE_KEYS, u01 - 0.58));
    };

    if (paused) {
      applyStridePose(0.58);
      return;
    }

    let cycleU = 0;
    const tick = (_time: number, deltaMs: number) => {
      const dt = Math.min(deltaMs / 1000, 0.05);
      cycleU = (cycleU + dt * strideSpeed) % 1;
      applyStridePose(cycleU);
    };

    g.ticker.add(tick);

    const s1Tween = g.fromTo(
      s1,
      { x: 16, opacity: 0.55 },
      { x: -36, opacity: 0, duration: 0.5, ease: "power1.out", repeat: -1 }
    );
    const s2Tween = g.fromTo(
      s2,
      { x: 10, opacity: 0.4 },
      { x: -42, opacity: 0, duration: 0.5, delay: 0.25, ease: "power1.out", repeat: -1 }
    );

    return () => {
      g.ticker.remove(tick);
      s1Tween.kill();
      s2Tween.kill();
    };
  }, [strideSpeed, paused]);

  const nearTone = isLight ? "#ECEEF2" : "#1E2022";
  const hoofTone = isLight ? "#FFFFFF" : "#161616";
  const farHoofTone = isLight ? "#9CA3AF" : "#393B3D";
  const sockTone = isLight ? "#F4392C" : "#F1F3F5";
  const highlightTone = isLight ? "#FFFFFF" : "#A6ADBA";
  const shadowTone = isLight ? "#FFFFFF" : "#161616";
  const eyeOuterTone = isLight ? "#07080B" : "#FFFFFF";
  const eyeInnerTone = isLight ? "#FFFFFF" : "#161616";

  return (
    <svg viewBox="0 0 220 128" fill="none" className={className}>
      <defs>
        <linearGradient id={`${uid}CoatMain`} x1="40" y1="20" x2="180" y2="100" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor={isLight ? "#FFFFFF" : "#2A2C2E"} />
          <stop offset="55%" stopColor={isLight ? "#E2E6EE" : "#161616"} />
          <stop offset="100%" stopColor={isLight ? "#BFC6D4" : "#0D0D0F"} />
        </linearGradient>
        <linearGradient id={`${uid}CoatFar`} x1="40" y1="55" x2="150" y2="115" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor={isLight ? "#9DA5B4" : "#0D0D0F"} />
          <stop offset="100%" stopColor={isLight ? "#7A8291" : "#07080B"} />
        </linearGradient>
        <linearGradient id={`${uid}Sheen`} x1="70" y1="35" x2="160" y2="75" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor={highlightTone} stopOpacity={isLight ? "0.45" : "0.3"} />
          <stop offset="100%" stopColor="#626B7B" stopOpacity="0.05" />
        </linearGradient>
      </defs>

      <ellipse ref={shadowRef} cx="0" cy="0" rx="50" ry="3.5" fill={shadowTone} opacity="0.14" transform="translate(96, 117)" />
      <line ref={streak1Ref} x1="18" y1="112" x2="46" y2="112" stroke="#A6ADBA" strokeWidth="1.4" strokeLinecap="round" />
      <line ref={streak2Ref} x1="8" y1="106" x2="30" y2="106" stroke="#CBD0D8" strokeWidth="1.2" strokeLinecap="round" />

      <g ref={horseBodyRef}>
        <g ref={tailRef}>
          <path
            d="M49 52 C33 47 18 54 9 67 C18 64 26 61 33 59 C25 65 18 73 12 80 C25 74 35 67 45 59 C40 67 33 75 26 81 C39 74 48 65 53 56 Z"
            fill={isLight ? "#D7DCE5" : "#161616"}
          />
          <path
            d="M47 53 C34 50 22 55 14 65"
            stroke="#626B7B"
            strokeWidth="1.1"
            strokeLinecap="round"
            opacity="0.55"
          />
        </g>

        {/* FAR HINDLEG */}
        <g transform="translate(62, 58)">
          <g ref={bfUpperRef}>
            <path
              d="M-9 -6 C0 -10 11 -5 10 5 C9 13 1 20 -5 27 L-10 25 C-9 16 -13 6 -9 -6 Z"
              fill={`url(#${uid}CoatFar)`}
            />
            <g transform="translate(-7, 25)">
              <g ref={bfLowerRef}>
                <path d="M-2.5 0 L2.7 0 L2 23 L-2 23 Z" fill={`url(#${uid}CoatFar)`} />
                <g transform="translate(0, 22)">
                  <g ref={bfHoofRef}>
                    <path d="M-2 0 L2 0 L3.5 5 L-1.5 5 Z" fill={`url(#${uid}CoatFar)`} />
                    <path d="M-1.5 5 L3.5 5 L5.5 8.5 L-1.2 8.5 Z" fill={farHoofTone} />
                  </g>
                </g>
              </g>
            </g>
          </g>
        </g>

        {/* FAR FORELEG */}
        <g transform="translate(124, 60)">
          <g ref={ffUpperRef}>
            <path
              d="M-6 -6 C2 -7 7 1 6 12 L4 24 L-2 24 C-4 14 -8 4 -6 -6 Z"
              fill={`url(#${uid}CoatFar)`}
            />
            <g transform="translate(1, 23)">
              <g ref={ffLowerRef}>
                <path d="M-2.4 0 L2.4 0 L2 23 L-1.8 23 Z" fill={`url(#${uid}CoatFar)`} />
                <g transform="translate(0, 22)">
                  <g ref={ffHoofRef}>
                    <path d="M-1.8 0 L2 0 L3.5 5 L-1.4 5 Z" fill={`url(#${uid}CoatFar)`} />
                    <path d="M-1.4 5 L3.5 5 L5.8 8.5 L-1 8.5 Z" fill={farHoofTone} />
                  </g>
                </g>
              </g>
            </g>
          </g>
        </g>

        {/* Torso */}
        <path
          d="M48 52 C51 45 60 44 72 46 C86 49 102 50 116 46 C123 44 132 45 139 51 C144 58 144 68 137 73 C128 78 114 79 100 76 C84 74 72 77 61 75 C52 73 47 64 48 52 Z"
          fill={`url(#${uid}CoatMain)`}
        />

        <path d="M55 50 C64 48 73 51 77 58" stroke={`url(#${uid}Sheen)`} strokeWidth="3" strokeLinecap="round" />
        <path d="M122 50 C131 52 137 59 136 67" stroke={`url(#${uid}Sheen)`} strokeWidth="3.5" strokeLinecap="round" />

        {showRider && (
          <>
            <path d="M84 48 C93 49 103 49 111 46 L109 56 C100 58 90 58 82 55 Z" fill="#393B3D" />
            <path d="M84 54 L108 55" stroke="#F4392C" strokeWidth="1.6" strokeLinecap="round" />
          </>
        )}

        {/* Neck & Head */}
        <g ref={headRef}>
          <path
            d="M127 49 C136 36 146 25 157 20 L162 25 C157 31 155 37 155 43 C151 51 147 60 140 69 L129 61 Z"
            fill={`url(#${uid}CoatMain)`}
          />

          <g ref={maneRef}>
            <path
              d="M156 20 C147 21 139 26 131 28 C138 28 143 27 147 26 C139 31 131 35 125 37 C132 37 138 35 142 34 C134 39 127 44 122 46 C129 45 136 42 140 41 Z"
              fill={isLight ? "#D7DCE5" : "#161616"}
            />
            <path d="M154 22 C146 24 139 29 132 31" stroke="#3A5DAE" strokeWidth="1.2" strokeLinecap="round" opacity="0.85" />
          </g>

          <path d="M157 21 L155 11 L161 18 Z" fill={isLight ? "#E2E6EE" : "#161616"} />
          <path d="M161 20 L162 12 L165 20 Z" fill={isLight ? "#FFFFFF" : "#2A2C2E"} />

          <path
            d="M157 20 C162 19 166 21 170 26 L181 36 C183 38 183 41 180 43 C176 44 172 42 168 40 C163 42 158 42 154 38 C153 31 154 25 157 20 Z"
            fill={`url(#${uid}CoatMain)`}
          />

          <path d="M165 27 L177 37" stroke={highlightTone} strokeWidth="1.1" strokeLinecap="round" opacity="0.4" />
          {showRider && (
            <>
              <path d="M159 23 L165 32 M175 35 L171 40" stroke="#F4392C" strokeWidth="1.2" strokeLinecap="round" opacity="0.85" />
              <path d="M170 38 Q144 43 118 35" stroke="#626B7B" strokeWidth="1.2" strokeLinecap="round" fill="none" />
            </>
          )}

          <circle cx="164" cy="27.5" r="1.4" fill={eyeOuterTone} opacity="0.9" />
          <circle cx="164.3" cy="27.5" r="0.7" fill={eyeInnerTone} />
          <circle cx="179" cy="38.5" r="0.9" fill="#626B7B" />
        </g>

        {/* Optional Rider */}
        {showRider && (
          <g ref={riderRef}>
            <path
              ref={scarfRef}
              d="M95 28 C86 26 77 28 70 33 C78 33 85 32 92 31 Z"
              fill="#F4392C"
            />
            <path
              d="M84 48 C83 39 87 30 95 26 C100 24 105 26 106 31 C106 37 102 44 97 49 Z"
              fill="#161616"
            />
            <path d="M96 27 L102 29" stroke="#3A5DAE" strokeWidth="1.8" strokeLinecap="round" />

            <circle cx="103" cy="20" r="5.4" fill="#161616" />
            <path d="M99 18 C101 14 106 14 109 18" stroke="#626B7B" strokeWidth="1.2" strokeLinecap="round" />
            <path d="M107 19 L112 20.5" stroke="#161616" strokeWidth="2" strokeLinecap="round" />
            <circle cx="106.5" cy="22" r="1.8" fill="#A6ADBA" />

            <path
              d="M100 31 L108 38 L119 35"
              stroke="#2A2C2E"
              strokeWidth="4.2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <circle cx="119" cy="35" r="2.2" fill="#161616" />

            <path
              d="M86 46 C93 46 101 49 102 54 C103 58 96 61 92 67"
              stroke="#626B7B"
              strokeWidth="5.6"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <path
              d="M95 57 L91 68 L97 69"
              stroke="#161616"
              strokeWidth="4.4"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <rect x="89.5" y="66.5" width="6" height="4" rx="1" stroke="#CBD0D8" strokeWidth="1.2" />
          </g>
        )}

        {/* NEAR HINDLEG */}
        <g transform="translate(56, 58)">
          <g ref={bnUpperRef}>
            <path
              d="M-9 -6 C0 -10 12 -5 10 5 C9 13 1 20 -5 27 L-10 25 C-9 16 -13 6 -9 -6 Z"
              fill={nearTone}
            />
            <g transform="translate(-7, 25)">
              <g ref={bnLowerRef}>
                <path d="M-2.6 0 L2.8 0 L2.2 23 L-2 23 Z" fill={nearTone} />
                <g transform="translate(0, 22)">
                  <g ref={bnHoofRef}>
                    <path d="M-2 0 L2.2 0 L3.6 5 L-1.6 5 Z" fill={sockTone} />
                    <path d="M-1.6 5 L3.6 5 L5.8 8.5 L-1.4 8.5 Z" fill={hoofTone} />
                  </g>
                </g>
              </g>
            </g>
          </g>
        </g>

        {/* NEAR FORELEG */}
        <g transform="translate(131, 60)">
          <g ref={fnUpperRef}>
            <path
              d="M-6 -6 C2 -7 7 1 6 12 L4 24 L-2 24 C-4 14 -8 4 -6 -6 Z"
              fill={nearTone}
            />
            <g transform="translate(1, 23)">
              <g ref={fnLowerRef}>
                <path d="M-2.4 0 L2.5 0 L2 23 L-1.8 23 Z" fill={nearTone} />
                <g transform="translate(0, 22)">
                  <g ref={fnHoofRef}>
                    <path d="M-1.8 0 L2 0 L3.6 5 L-1.4 5 Z" fill={sockTone} />
                    <path d="M-1.4 5 L3.6 5 L5.8 8.5 L-1 8.5 Z" fill={hoofTone} />
                  </g>
                </g>
              </g>
            </g>
          </g>
        </g>
      </g>
    </svg>
  );
}

export interface HeroRunningHorseProps {
  theme?: "dark" | "light";
  containerClassName?: string;
}

/**
 * Monochrome thoroughbred & rider galloping horizontally across a bottom track.
 * Automatically pauses animation when off-screen or while the intro is active.
 */
export function HeroRunningHorse({
  theme = "dark",
  containerClassName = "pointer-events-none absolute inset-x-0 bottom-1 md:bottom-2 lg:bottom-3 h-18 sm:h-22 md:h-28 lg:h-32 overflow-hidden z-10",
}: HeroRunningHorseProps) {
  const { reducedMotion, preloaderDone } = useApp();
  const trackRef = useRef<HTMLDivElement>(null);
  const runnerRef = useRef<HTMLDivElement>(null);
  const [inView, setInView] = useState(true);

  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;
    const io = new IntersectionObserver(
      (entries) => {
        setInView(entries[0]?.isIntersecting ?? true);
      },
      { threshold: 0.01 }
    );
    io.observe(track);
    return () => io.disconnect();
  }, []);

  const isPaused = reducedMotion || !preloaderDone || !inView;

  useEffect(() => {
    const track = trackRef.current;
    const runner = runnerRef.current;
    if (!track || !runner) return;

    const g = ensureGsap();
    if (reducedMotion) {
      g.set(runner, { x: 48 });
      return;
    }
    if (!preloaderDone || !inView) {
      return;
    }

    let xPos = -220;
    const tick = (_time: number, deltaMs: number) => {
      const dt = Math.min(deltaMs / 1000, 0.05);
      const trackWidth = track.clientWidth || window.innerWidth;
      const speedPx = Math.max(125, trackWidth * 0.15);
      xPos += speedPx * dt;
      if (xPos > trackWidth + 220) {
        xPos = -220;
      }
      runner.style.transform = `translate3d(${xPos.toFixed(1)}px, 0, 0)`;
    };

    g.ticker.add(tick);
    return () => {
      g.ticker.remove(tick);
    };
  }, [reducedMotion, preloaderDone, inView]);

  return (
    <div ref={trackRef} aria-hidden="true" className={containerClassName}>
      <div
        ref={runnerRef}
        className="absolute bottom-0 left-0 w-26 sm:w-32 md:w-40 lg:w-48 will-change-transform"
        style={reducedMotion ? undefined : { transform: "translate3d(-220px, 0, 0)" }}
      >
        <GallopingHorse theme={theme} showRider strideSpeed={1.65} paused={isPaused} />
      </div>
    </div>
  );
}
