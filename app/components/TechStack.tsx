"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import { SERVICES } from "../data/portfolio";
import { useApp } from "../context/AppContext";
import { ensureGsap } from "../lib/gsap";
import { sfx } from "../lib/sfx";
import { Icon3D } from "./Icon3D";

const STRIPE_XS = [
  1930, 1871.21, 1812.42, 1753.64, 1694.85, 1636.06, 1577.27, 1518.48, 1459.7,
  1400.91, 1342.12, 1283.33, 1224.55, 1165.76, 1106.97, 1048.18, 989.39, 930.61,
  871.82, 813.03, 754.24, 695.45, 636.67, 577.88, 519.09, 460.3, 401.52, 342.73,
  283.94, 225.15, 166.36, 107.58, 48.79, -10,
];

function PatternFootballBackground() {
  const { reducedMotion, motionTime } = useApp();
  const bgRef = useRef<HTMLDivElement>(null);
  const [isDesktop, setIsDesktop] = useState(true);

  useEffect(() => {
    const check = () => setIsDesktop(window.innerWidth >= 1025);
    check();
    window.addEventListener("resize", check);
    return () => window.removeEventListener("resize", check);
  }, []);

  useEffect(() => {
    const root = bgRef.current;
    if (!root || reducedMotion) return;
    const g = ensureGsap();

    const stripes = Array.from(root.querySelectorAll<SVGPathElement>("[data-stripe]"));
    if (!stripes.length) return;

    const boxes = stripes.map((s) => s.getBBox());
    const distances = stripes.map((s, i) => {
      const vb = s.ownerSVGElement?.viewBox.baseVal;
      const cx = vb ? vb.x + vb.width / 2 : 960;
      const b = boxes[i];
      return b ? Math.abs(b.x + b.width / 2 - cx) : 0;
    });
    const maxDist = Math.max(...distances) || 1;
    const maxDelay = motionTime(0.25);

    g.set(stripes, { y: (i: number) => (boxes[i]?.height ?? 0) * 2 });
    const tl = g.timeline({
      scrollTrigger: { trigger: root, start: "10% 50%", once: true },
    });
    tl.to(stripes, {
      y: 0,
      duration: motionTime(1.1),
      ease: "fade",
      stagger: (i: number) => ((distances[i] ?? 0) / maxDist) * maxDelay,
    });

    return () => {
      tl.kill();
    };
  }, [reducedMotion, motionTime]);

  const par = isDesktop ? "xMidYMid meet" : "xMidYMid slice";

  return (
    <div ref={bgRef} className="absolute top-0 bottom-0 left-0 my-auto w-full h-full" aria-hidden="true">
      <svg
        className="field-sides-mask absolute left-0 bottom-0 right-0 m-auto h-full object-cover"
        width="100%"
        preserveAspectRatio={par}
        focusable="false"
        aria-hidden="true"
        viewBox="0 0 1920 1180"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <path d="M1929.5 23.5V1122.5H-9.5V23.5H1929.5Z" fill="#0F7C3D" stroke="#003F23" />
        {STRIPE_XS.map((x) => (
          <path
            key={`s1-${x}`}
            data-stripe=""
            d={`M${x} 604.61V1123`}
            stroke="#003F23"
            strokeWidth="45"
            strokeMiterlimit="10"
          />
        ))}
        <path
          d="M1930 -87V639.74C1652.03 770.85 1318.55 847.22 960 847.22C601.45 847.22 267.97 770.85 -10 639.74V-87H1930Z"
          fill="#0F7C3D"
        />
        {STRIPE_XS.map((x) => (
          <path
            key={`s2-${x}`}
            data-stripe=""
            d={`M${x} 309.92V846.89`}
            stroke="#003F23"
            strokeWidth="28"
            strokeMiterlimit="10"
          />
        ))}
        <path
          d="M1930 -82V329.36C1677.37 499.94 1335.88 604.61 960 604.61C584.12 604.61 242.63 499.94 -10 329.36V-82H1930Z"
          fill="#0F7C3D"
        />
        {STRIPE_XS.slice(1, -1).map((x) => (
          <path
            key={`s3-${x}`}
            data-stripe=""
            d={`M${x} -46.5498V604.61`}
            stroke="#003F23"
            strokeWidth="15"
            strokeMiterlimit="10"
          />
        ))}
        <path
          d="M1930 -95V-85.84C1758.63 172.79 1388.71 351.8 960 351.8C531.29 351.8 161.37 172.79 -10 -85.84V-95H1930Z"
          fill="#0F7C3D"
        />
        {STRIPE_XS.slice(1, -1).map((x) => (
          <path
            key={`s4-${x}`}
            data-stripe=""
            d={`M${x} -95V351.8`}
            stroke="#003F23"
            strokeWidth="6"
            strokeMiterlimit="10"
          />
        ))}
        <path
          d="M1488.81 -27C1362.22 80.25 1172.31 148.42 960 148.42C747.69 148.42 557.78 80.25 431.19 -27H1488.81Z"
          fill="#0F7C3D"
        />
        <path
          d="M1929.5 1214.9H-9.5V885.486C268.398 1016.42 601.687 1092.67 960 1092.67C1318.31 1092.67 1651.6 1016.41 1929.5 885.486V1214.9Z"
          fill="#003F23"
          stroke="#003F23"
        />
      </svg>

      <svg
        className="field-sides-mask mix-blend-multiply absolute left-0 bottom-0 right-0 m-auto w-full h-full object-cover"
        width="100%"
        preserveAspectRatio={par}
        focusable="false"
        aria-hidden="true"
        viewBox="0 0 1920 1180"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <rect x="-1" width="1921" height="1180" fill="url(#paint0_radial_459_4410)" fillOpacity="0.5" />
        <defs>
          <radialGradient
            id="paint0_radial_459_4410"
            cx="0"
            cy="0"
            r="1"
            gradientUnits="userSpaceOnUse"
            gradientTransform="translate(960) rotate(90) scale(1721 1721)"
          >
            <stop offset="0.49058" stopColor="white" />
            <stop offset="1" />
          </radialGradient>
        </defs>
      </svg>

      <svg
        className="absolute left-0 top-0 right-0 m-auto w-full h-full"
        width="100%"
        preserveAspectRatio="xMidYMid slice"
        focusable="false"
        aria-hidden="true"
        viewBox="0 0 1920 1180"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <rect x="-1" width="1921" height="1180" fill="url(#paint0_linear_459_4409)" fillOpacity="0.6" />
        <rect x="-1" width="1921" height="1180" fill="url(#pattern0_459_4409)" fillOpacity="0.05" />
        <defs>
          <linearGradient
            id="paint0_linear_459_4409"
            x1="959.5"
            y1="-111.5"
            x2="959.5"
            y2="1180"
            gradientUnits="userSpaceOnUse"
          >
            <stop offset="0.0911931" stopColor="#007643" />
            <stop offset="1" stopColor="#031F12" />
          </linearGradient>
          <pattern
            id="pattern0_459_4409"
            patternUnits="userSpaceOnUse"
            patternTransform="matrix(13.65 0 0 13.65 957.875 588.375)"
            preserveAspectRatio="none"
            viewBox="0 0 21 21"
            width="1"
            height="1"
          >
            <rect width="5" height="5" fill="#D9D9D9" />
          </pattern>
        </defs>
      </svg>
    </div>
  );
}

export function TechStack() {
  const { t, motionTime } = useApp();
  const [activeIdx, setActiveIdx] = useState(0);
  const prevIdxRef = useRef(0);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const tlRef = useRef<gsap.core.Timeline | null>(null);

  const numberRef = useRef<HTMLParagraphElement>(null);
  const nextNumberRef = useRef<HTMLSpanElement>(null);
  const descRef = useRef<HTMLParagraphElement>(null);

  const makeSpans = (el: HTMLElement, text: string) => {
    const spans = text.split("").map((ch) => {
      const s = document.createElement("span");
      s.textContent = ch;
      s.style.display = "inline-block";
      return s;
    });
    el.replaceChildren(...spans);
    return spans;
  };

  const animateToIndex = useCallback(
    (nextIdx: number, resetAuto = true) => {
      const prevIdx = prevIdxRef.current;
      const prevItem = SERVICES[prevIdx];
      const nextItem = SERVICES[nextIdx];
      if (!nextItem) return;

      if (resetAuto && timerRef.current) {
        clearTimeout(timerRef.current);
      }

      prevIdxRef.current = nextIdx;
      setActiveIdx(nextIdx);

      const g = ensureGsap();
      if (descRef.current) {
        g.set(descRef.current, { opacity: 0 });
      }
      tlRef.current?.kill();
      const tl = g.timeline();
      if (descRef.current) {
        tl.fromTo(
          descRef.current,
          { yPercent: 50, opacity: 0 },
          { yPercent: 0, opacity: 1, duration: motionTime(0.6), ease: "smooth" },
          motionTime(0.15)
        );
      }

      if (numberRef.current && nextNumberRef.current && prevItem.number !== nextItem.number) {
        const curSpans = makeSpans(numberRef.current, prevItem.number);
        const nxtSpans = makeSpans(nextNumberRef.current, nextItem.number);
        const dur = motionTime(0.45);
        const offset = motionTime(0.06);
        const stag = motionTime(0.05);
        let moved = 0;
        nxtSpans.forEach((span, i) => {
          const cur = curSpans[i];
          if (cur && cur.textContent === span.textContent) return;
          const t0 = moved * stag;
          moved++;
          if (cur) tl.to(cur, { yPercent: -100, duration: dur, ease: "osmo" }, t0);
          tl.to(span, { yPercent: -101, duration: dur, ease: "osmo" }, t0 + offset);
        });
        if (moved > 0) {
          tl.call(
            () => {
              if (numberRef.current && nextNumberRef.current) {
                numberRef.current.textContent = nextItem.number;
                nextNumberRef.current.textContent = nextItem.number;
              }
            },
            [],
            (moved - 1) * stag + offset + dur
          );
        }
      }

      tlRef.current = tl;
    },
    [motionTime]
  );

  // Auto-cycle every 4 seconds
  useEffect(() => {
    const schedule = () => {
      timerRef.current = setTimeout(() => {
        const next = (prevIdxRef.current + 1) % SERVICES.length;
        animateToIndex(next, false);
        schedule();
      }, 4000);
    };
    schedule();
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
      tlRef.current?.kill();
    };
  }, [animateToIndex]);

  const current = SERVICES[activeIdx];

  return (
    <section
      aria-labelledby="tech-stack-title"
      className="relative py-10 md:py-15 lg:py-65 bg-[#0F7C3D] px-x-site flex justify-center text-light-secondary overflow-hidden"
    >
      <PatternFootballBackground />

      <div className="relative w-full lg:max-w-358.5 flex flex-col lg:flex-row lg:justify-between lg:gap-x-8">
        {/* Left Column */}
        <div className="lg:w-102 h-full flex flex-col">
          <div className="hidden md:block">
            <Icon3D
              icon="icosaedro"
              scale={1.2}
              baseColor="#0F7C3D"
              borderColor="rgba(203, 208, 216, 0.50)"
              linesColor="#ffffff"
              linesHoverColor="#003F23"
              borderDetailsColor="#ffffff"
              label="Icosahedron 3D Icon"
            />
          </div>

          <div className="order-last lg:order-0 mt-10 relative overflow-hidden">
            <p ref={numberRef} className="mobile-tech-stack-index lg:tech-stack-index">
              {SERVICES[0].number}
            </p>
            <span
              ref={nextNumberRef}
              className="absolute mobile-tech-stack-index lg:tech-stack-index left-0 top-[101%]"
            >
              {SERVICES[0].number}
            </span>
            <div className="lg:hidden absolute right-0 top-0 h-full flex items-center gap-x-4">
              <button
                type="button"
                aria-label="Go Prev Stack"
                onClick={() => {
                  sfx.play("clickSoft");
                  if (activeIdx > 0) animateToIndex(activeIdx - 1);
                }}
                className={`text-light w-11 hover-link-opacity-transition cursor-pointer ${
                  activeIdx === 0 ? "opacity-60" : "opacity-100"
                }`}
              >
                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48" width="100%" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.5">
                  <rect x="1" y="1" width="46" height="46" />
                  <polygon points="29,15 15,24 29,33" fill="currentColor" stroke="none" />
                </svg>
              </button>
              <button
                type="button"
                aria-label="Go Next Stack"
                onClick={() => {
                  sfx.play("clickSoft");
                  if (activeIdx < SERVICES.length - 1) animateToIndex(activeIdx + 1);
                }}
                className={`text-light w-11 hover-link-opacity-transition cursor-pointer ${
                  activeIdx === SERVICES.length - 1 ? "opacity-60" : "opacity-100"
                }`}
              >
                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48" width="100%" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.5">
                  <rect x="1" y="1" width="46" height="46" />
                  <polygon points="19,15 33,24 19,33" fill="currentColor" stroke="none" />
                </svg>
              </button>
            </div>
          </div>

          <div className="mt-auto">
            <div className="flex items-center justify-between">
              <div>
                <p className="display-s lg:text-body-s uppercase! mt-0 md:mt-8 lg:mt-auto">
                  {t.techStack.eyebrow}
                </p>
                <h2 id="tech-stack-title" className="display-l lg:heading-m mt-4 lg:mt-8">
                  {t.techStack.title}
                </h2>
              </div>
              <div className="md:hidden">
                <Icon3D
                  icon="icosaedro"
                  scale={1.2}
                  baseColor="#0F7C3D"
                  borderColor="rgba(203, 208, 216, 0.50)"
                  linesColor="#ffffff"
                  linesHoverColor="#003F23"
                  borderDetailsColor="#ffffff"
                />
              </div>
            </div>
            <p className="text-body-s mt-4 lg:mt-6">{t.techStack.description}</p>
          </div>

          {/* Mobile Pitch */}
          <div className="lg:hidden flex justify-center mt-7">
            <div className="relative">
              <img
                className="w-100"
                src="/assets/images/techStack/football-pitch-mobile.svg"
                alt="Football Pitch"
              />
              {SERVICES.map((stack, idx) => (
                <button
                  key={stack.number}
                  type="button"
                  onClick={() => {
                    sfx.play("clickSoft");
                    animateToIndex(idx);
                  }}
                  aria-pressed={activeIdx === idx}
                  className="box-football"
                >
                  <span className={`box-football-detail ${activeIdx === idx ? "active" : ""}`}>
                    <span className="corner left-[-4px] top-[-4px]" />
                    <span className="corner left-[-4px] bottom-[-4px]" />
                    <span className="corner right-[-4px] top-[-4px]" />
                    <span className="corner right-[-4px] bottom-[-4px]" />
                  </span>
                  <span>{stack.number}</span>
                  <span className="box-name">{stack.title}</span>
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Center Desktop Pitch */}
        <div className="lg:w-114 relative hidden lg:block">
          <p className="heading-xs absolute bottom-0 left-0 right-0 mx-auto w-fit h-fit">
            {t.techStack.clickToExplore}
          </p>
          <img
            className="w-full object-contain"
            src="/assets/images/techStack/football-pitch.svg"
            alt="Football Pitch"
          />
          {SERVICES.map((stack, idx) => (
            <button
              key={stack.number}
              type="button"
              onClick={() => {
                sfx.play("clickSoft");
                animateToIndex(idx);
              }}
              aria-pressed={activeIdx === idx}
              className="box-football"
            >
              <span className={`box-football-detail ${activeIdx === idx ? "active" : ""}`}>
                <span className="corner left-[-4px] top-[-4px]" />
                <span className="corner left-[-4px] bottom-[-4px]" />
                <span className="corner right-[-4px] top-[-4px]" />
                <span className="corner right-[-4px] bottom-[-4px]" />
              </span>
              <span>{stack.number}</span>
              <span className="box-name">{stack.title}</span>
            </button>
          ))}
        </div>

        {/* Right Column */}
        <div className="lg:w-102 mt-8 lg:mt-0 flex flex-col h-full lg:items-end relative">
          <h3 className="heading-m mb-4 lg:mb-8 lg:text-right">{current.longTitle}</h3>
          <p ref={descRef} className="text-body-s lg:text-right mb-12 md:mb-0">
            {current.experience}
          </p>
          <p className="mobile-body lg:text-body-s uppercase! text-right lg:mt-auto mb-2 lg:mb-4">
            {t.techStack.positionLabel}: {current.position}
          </p>
          <p className="mobile-body lg:text-body-s uppercase! text-right">
            {t.techStack.debutLabel}: {current.debut}
          </p>
        </div>
      </div>
    </section>
  );
}
