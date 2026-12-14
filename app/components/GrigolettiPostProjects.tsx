"use client";

import React, { useEffect, useRef, useState } from "react";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import {
  GRIGOLETTI_BENEFITS,
  GRIGOLETTI_FAQS,
  type GrigolettiBenefit,
  type GrigolettiFaqItem,
} from "../data/portfolio";
import { useApp } from "../context/AppContext";
import { animateWordsReveal, ensureGsap } from "../lib/gsap";
import { sfx } from "../lib/sfx";

const ABOUT_STATEMENT_EN =
  "A good website is more than a pretty appearance. It creates clarity, builds trust, and attracts new customers. That’s exactly my goal in every project.";
const ABOUT_STATEMENT_ES =
  "Un buen sitio web es más que una buena apariencia. Crea claridad, genera confianza y atrae nuevos clientes. Ese es exactamente mi objetivo en cada proyecto.";

function BenefitIcon({ icon, className }: { icon: GrigolettiBenefit["icon"]; className?: string }) {
  switch (icon) {
    case "maximize":
      return (
        <svg className={className} viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <path
            d="M8 3H5a2 2 0 0 0-2 2v3m18 0V5a2 2 0 0 0-2-2h-3m0 18h3a2 2 0 0 0 2-2v-3M3 16v3a2 2 0 0 0 2 2h3"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      );
    case "sparkles":
      return (
        <svg className={className} viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <path
            d="M12 3l1.8 4.2L18 9l-4.2 1.8L12 15l-1.8-4.2L6 9l4.2-1.8L12 3zM19 15l.9 2.1L22 18l-2.1.9L19 21l-.9-2.1L16 18l2.1-.9L19 15z"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      );
    case "key":
      return (
        <svg className={className} viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <path
            d="M21 2l-2 2m-7.61 7.61a5.5 5.5 0 1 1-7.778 7.778 5.5 5.5 0 0 1 7.777-7.777zm0 0L15.5 7.5m0 0l3 3L22 7l-3-3m-3.5 3.5L19 4"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      );
    case "message":
      return (
        <svg className={className} viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <path
            d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      );
    case "compass":
      return (
        <svg className={className} viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <circle cx="12" cy="12" r="9" stroke="currentColor" strokeWidth="2" />
          <polygon
            points="16.24 7.76 14.12 14.12 7.76 16.24 9.88 9.88 16.24 7.76"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      );
    case "zap":
      return (
        <svg className={className} viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <polygon
            points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      );
    case "target":
      return (
        <svg className={className} viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <circle cx="12" cy="12" r="9" stroke="currentColor" strokeWidth="2" />
          <circle cx="12" cy="12" r="5" stroke="currentColor" strokeWidth="2" />
          <circle cx="12" cy="12" r="1.5" fill="currentColor" />
        </svg>
      );
  }
}

function FaqAccordionRow({
  item,
  locale,
  open,
  onToggle,
}: {
  item: GrigolettiFaqItem;
  locale: "en" | "es";
  open: boolean;
  onToggle: () => void;
}) {
  const question = locale === "es" ? item.questionEs : item.questionEn;
  const answer = locale === "es" ? item.answerEs : item.answerEn;

  return (
    <div data-grigoletti-faq-row="" className="group relative w-full">
      <button
        type="button"
        aria-expanded={open}
        onClick={() => {
          sfx.play("clickSoft");
          onToggle();
        }}
        onMouseEnter={(e) => sfx.playForTarget("hover", e.currentTarget)}
        className="w-full py-5 md:py-6 flex flex-row items-center gap-4 md:gap-8 text-left cursor-pointer"
      >
        <span className="w-8 md:w-auto md:flex-1 font-medium text-xs md:text-base text-[#555555] shrink-0 select-none">
          {item.number}
        </span>

        <span className="flex-1 flex items-center justify-between gap-4 md:gap-6 group-hover:gap-3 transition-[gap] duration-300 ease-[cubic-bezier(0.19,1,0.22,1)] min-w-0">
          <span className="text-base md:text-[1.25rem] leading-[1.3] font-medium text-[#111111] select-none">
            {question}
          </span>
          <svg
            className={`w-5 h-5 md:w-6 md:h-6 shrink-0 text-[#111111] transition-transform duration-300 ease-[cubic-bezier(0.19,1,0.22,1)] ${
              open ? "rotate-45" : "rotate-0"
            }`}
            viewBox="0 0 24 24"
            fill="none"
            aria-hidden="true"
          >
            <path
              d="M12 5v14M5 12h14"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </span>
      </button>

      <div
        className={`grid transition-[grid-template-rows,opacity] duration-500 ease-[cubic-bezier(0.19,1,0.22,1)] ${
          open ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"
        }`}
      >
        <div className="overflow-hidden">
          <div className="flex flex-row gap-4 md:gap-8 pb-6 pt-1">
            <div className="w-8 shrink-0 md:w-auto md:flex-1" aria-hidden="true" />
            <div className="flex-1 pr-4 md:pr-8 text-sm md:text-base leading-[1.55] text-[#555555] whitespace-pre-line">
              {answer}
            </div>
          </div>
        </div>
      </div>

      <div className="relative w-full h-px bg-[#bababa] overflow-hidden" aria-hidden="true">
        <div
          className={`h-full w-full bg-[#111111] origin-left transition-transform duration-400 ease-[cubic-bezier(0.19,1,0.22,1)] ${
            open ? "scale-x-100" : "scale-x-0 group-hover:scale-x-100"
          }`}
        />
      </div>
    </div>
  );
}

/**
 * Post-projects landing sections matching grigoletti.ch/en/:
 * 1) Centered black box (#111111) scaling to fullscreen on scroll, then revealing portrait, name, tag & bio
 * 2) Centered 7 Benefits rows (#555555 inactive -> #ebe9e4 active spotlight)
 * 3) Frequently Asked Questions (01–08)
 */
export function GrigolettiPostProjects() {
  const { locale, reducedMotion, navigateTo } = useApp();

  const rootRef = useRef<HTMLDivElement>(null);
  const aboutStageRef = useRef<HTMLDivElement>(null);
  const blackBoxRef = useRef<HTMLDivElement>(null);
  const aboutContentRef = useRef<HTMLDivElement>(null);

  const [activeBenefit, setActiveBenefit] = useState(0);
  const [hoveredBenefit, setHoveredBenefit] = useState<number | null>(null);

  const statementText = locale === "es" ? ABOUT_STATEMENT_ES : ABOUT_STATEMENT_EN;

  useEffect(() => {
    const root = rootRef.current;
    if (!root || reducedMotion) return;
    const g = ensureGsap();

    const cleanups: Array<() => void> = [];
    const triggers: ScrollTrigger[] = [];

    // 1. Black box starts small (scale 0.45, content opacity 0) -> expands fullscreen -> content fades in
    if (aboutStageRef.current && blackBoxRef.current && aboutContentRef.current) {
      const boxTl = g.timeline({
        scrollTrigger: {
          trigger: aboutStageRef.current,
          start: "top 85%",
          end: "bottom bottom",
          scrub: 0.35,
          invalidateOnRefresh: true,
        },
      });

      boxTl
        .fromTo(
          blackBoxRef.current,
          { scale: 0.45, borderRadius: "20px" },
          { scale: 1, borderRadius: "0px", duration: 0.6, ease: "power2.out" },
          0
        )
        .fromTo(
          aboutContentRef.current,
          { opacity: 0, y: 24 },
          { opacity: 1, y: 0, duration: 0.38, ease: "power2.out" },
          0.56
        );

      if (boxTl.scrollTrigger) triggers.push(boxTl.scrollTrigger);
      cleanups.push(() => {
        boxTl.kill();
        if (blackBoxRef.current) g.set(blackBoxRef.current, { clearProps: "all" });
        if (aboutContentRef.current) g.set(aboutContentRef.current, { clearProps: "all" });
      });
    }

    // 2. Benefits scroll spotlight (center band trigger)
    const benefitEls = root.querySelectorAll<HTMLElement>("[data-benefit-item]");
    benefitEls.forEach((el, idx) => {
      const st = ScrollTrigger.create({
        trigger: el,
        start: "top 60%",
        end: "bottom 40%",
        onEnter: () => setActiveBenefit(idx),
        onEnterBack: () => setActiveBenefit(idx),
      });
      triggers.push(st);
    });

    const rafId = requestAnimationFrame(() => ScrollTrigger.refresh());

    return () => {
      cancelAnimationFrame(rafId);
      triggers.forEach((st) => st.kill());
      cleanups.forEach((fn) => fn());
    };
  }, [reducedMotion, locale]);

  const highlightedBenefit = hoveredBenefit ?? activeBenefit;

  return (
    <div ref={rootRef} className="w-full overflow-x-clip">
      {/* 1. About Expanding Black Box Stage (#about) */}
      <section
        id="about"
        aria-labelledby="grigoletti-about-heading"
        className="relative w-full bg-light"
      >
        <div
          ref={aboutStageRef}
          className={
            reducedMotion
              ? "relative w-full bg-[#111111] py-20 lg:py-28 px-4 md:px-6 lg:px-8 flex items-center justify-center"
              : "relative w-full h-[165dvh] lg:h-[215vh]"
          }
        >
          <div
            className={
              reducedMotion
                ? "w-full flex items-center justify-center"
                : "sticky top-0 h-[100dvh] lg:h-screen w-full flex items-center justify-center overflow-hidden"
            }
          >
            {/* Black box starts small & centered, expands to fullscreen */}
            <div
              ref={blackBoxRef}
              className="w-full h-full bg-[#111111] text-[#ebe9e4] flex items-center justify-center px-6 md:px-10 will-change-transform origin-center"
            >
              {/* Content hidden initially (opacity 0), fades in once black box fills viewport */}
              <div
                ref={aboutContentRef}
                className="w-full max-w-[600px] mx-auto flex flex-col gap-8 sm:gap-10 md:gap-14"
              >
                {/* Row 1: Square Portrait + Stacked Name Headline */}
                <div className="flex flex-row items-center gap-4 sm:gap-6 md:gap-8">
                  <div className="w-[84px] sm:w-[120px] md:w-[160px] aspect-square rounded-[8px] overflow-hidden shrink-0">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src="/assets/images/grigoletti/avatar-portrait.png"
                      alt="Papan Namasudra — Creative Developer"
                      className="w-full h-full object-cover"
                      loading="lazy"
                    />
                  </div>

                  <h2
                    id="grigoletti-about-heading"
                    className="flex-1 text-[1.75rem] sm:text-[2.75rem] md:text-[3.5rem] leading-[0.9] font-bold uppercase tracking-tight text-[#ebe9e4]"
                  >
                    <span className="block">{locale === "es" ? "Hola — Soy" : "Hey — I'm"}</span>
                    <span className="block">Papan</span>
                  </h2>
                </div>

                {/* Row 2: Right-aligned Tag ("About me") + Statement Paragraph */}
                <div className="flex flex-col sm:flex-row items-start gap-4 sm:gap-8">
                  <div className="sm:w-[120px] md:w-[160px] flex sm:justify-end shrink-0 pt-1">
                    <button
                      type="button"
                      onClick={() => {
                        sfx.play("click");
                        navigateTo("/about-me");
                      }}
                      onMouseEnter={(e) => sfx.playForTarget("hover", e.currentTarget)}
                      className="inline-flex items-center justify-center bg-[#333333] text-[#dbdbdb] hover:bg-[#444444] hover:text-[#ffffff] transition-colors duration-200 rounded-[4px] px-[10px] py-[6px] text-xs md:text-sm font-medium leading-none cursor-pointer whitespace-nowrap"
                    >
                      {locale === "es" ? "Sobre mí" : "About me"}
                    </button>
                  </div>

                  <p className="flex-1 text-base sm:text-lg md:text-[1.2rem] leading-[1.45] font-medium text-[#aaaaaa] text-balance">
                    {statementText}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* 2. Centered 7 Spotlight Benefits on continuous #111111 surface */}
        <div
          id="benefits"
          className="relative z-10 w-full bg-[#111111] rounded-b-[10px] px-4 md:px-6 lg:px-8 py-24 lg:py-36 flex justify-center"
        >
          <div className="w-full max-w-[1136px] mx-auto flex flex-col">
            {GRIGOLETTI_BENEFITS.map((benefit, idx) => {
              const isActive = highlightedBenefit === idx;
              const title = locale === "es" ? benefit.titleEs : benefit.titleEn;
              const description = locale === "es" ? benefit.descriptionEs : benefit.descriptionEn;

              return (
                <React.Fragment key={benefit.id}>
                  <div className="w-full h-px bg-[#555555]" aria-hidden="true" />
                  <div
                    id={benefit.id}
                    data-benefit-item=""
                    onMouseEnter={() => setHoveredBenefit(idx)}
                    onMouseLeave={() => setHoveredBenefit(null)}
                    className="py-8 md:py-10 grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-10 items-center text-center md:text-left transition-colors duration-500"
                  >
                    {/* Left centered side: Title (right aligned to center icon on md+) */}
                    <div className="flex flex-col md:flex-row items-center justify-center md:justify-end gap-3 md:gap-8">
                      <span
                        className={`order-2 md:order-1 text-[22px] md:text-[28px] lg:text-[32px] leading-[1.2] font-medium transition-colors duration-500 ${
                          isActive ? "text-[#ebe9e4]" : "text-[#555555]"
                        }`}
                      >
                        {title}
                      </span>

                      <div className="order-1 md:order-2 flex items-center justify-center shrink-0">
                        <BenefitIcon
                          icon={benefit.icon}
                          className={`w-7 h-7 transition-colors duration-500 ${
                            isActive ? "text-[#ebe9e4]" : "text-[#555555]"
                          }`}
                        />
                      </div>
                    </div>

                    {/* Right centered side: Description */}
                    <p
                      className={`text-[18px] md:text-[26px] lg:text-[32px] leading-[1.25] font-medium text-balance transition-colors duration-500 ${
                        isActive ? "text-[#ebe9e4]" : "text-[#555555]"
                      }`}
                    >
                      {description}
                    </p>
                  </div>
                </React.Fragment>
              );
            })}
            <div className="w-full h-px bg-[#555555]" aria-hidden="true" />
          </div>
        </div>
      </section>
    </div>
  );
}

/**
 * Full-screen Frequently Asked Questions section positioned after the MarqueeBrand slider.
 */
export function GrigolettiFaq() {
  const { locale, reducedMotion, motionTime } = useApp();
  const faqSectionRef = useRef<HTMLElement>(null);
  const faqHeadingRef = useRef<HTMLHeadingElement>(null);
  const [openFaqIdx, setOpenFaqIdx] = useState<number | null>(null);

  useEffect(() => {
    const section = faqSectionRef.current;
    if (!section || reducedMotion) return;
    const g = ensureGsap();

    const cleanups: Array<() => void> = [];

    if (faqHeadingRef.current) {
      cleanups.push(
        animateWordsReveal(faqHeadingRef.current, {
          trigger: faqHeadingRef.current,
          start: "top 90%",
          duration: motionTime(0.55),
          stagger: 0.04,
          blur: true,
        })
      );
    }

    const faqRows = section.querySelectorAll("[data-grigoletti-faq-row]");
    if (faqRows.length) {
      const faqTween = g.fromTo(
        faqRows,
        { y: 24, opacity: 0.001 },
        {
          y: 0,
          opacity: 1,
          duration: motionTime(0.5),
          stagger: 0.05,
          ease: "grigolettiSnappy",
          clearProps: "transform",
          scrollTrigger: {
            trigger: faqRows[0],
            start: "top 90%",
            once: true,
          },
        }
      );
      cleanups.push(() => {
        faqTween.scrollTrigger?.kill();
        faqTween.kill();
      });
    }

    const rafId = requestAnimationFrame(() => ScrollTrigger.refresh());

    return () => {
      cancelAnimationFrame(rafId);
      cleanups.forEach((fn) => fn());
    };
  }, [reducedMotion, motionTime, locale]);

  return (
    <section
      ref={faqSectionRef}
      id="faq"
      aria-labelledby="grigoletti-faq-heading"
      className="min-h-screen w-full px-4 md:px-6 lg:px-8 py-24 lg:py-32 flex flex-col justify-center bg-light text-[#111111]"
    >
      <div className="w-full flex flex-col gap-14 lg:gap-20">
        <h2
          ref={faqHeadingRef}
          id="grigoletti-faq-heading"
          className="text-[2.5rem] sm:text-[3.75rem] lg:text-[5.25rem] leading-[0.88] font-bold uppercase tracking-tight text-[#111111]"
        >
          {locale === "es" ? "Preguntas Frecuentes" : "Frequently Asked Questions"}
        </h2>

        <div className="w-full flex flex-col">
          <div className="w-full h-px bg-[#bababa]" aria-hidden="true" />
          {GRIGOLETTI_FAQS.map((item, idx) => (
            <FaqAccordionRow
              key={item.number}
              item={item}
              locale={locale}
              open={openFaqIdx === idx}
              onToggle={() => setOpenFaqIdx((prev) => (prev === idx ? null : idx))}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
