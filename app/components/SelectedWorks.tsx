"use client";

import React, { useEffect, useRef, useState } from "react";
import { GRIGOLETTI_PROJECTS, type GrigolettiProject } from "../data/portfolio";
import { useApp } from "../context/AppContext";
import { animateWordsReveal, ensureGsap } from "../lib/gsap";
import { sfx } from "../lib/sfx";
import { AppButton } from "./AppButton";
import { Icon3D } from "./Icon3D";

function ProjectRow({ project }: { project: GrigolettiProject }) {
  const { reducedMotion, motionTime } = useApp();
  const [hovered, setHovered] = useState(false);
  const rowRef = useRef<HTMLAnchorElement>(null);
  const bgWipeRef = useRef<HTMLDivElement>(null);
  const imgWrapRef = useRef<HTMLDivElement>(null);
  const innerRef = useRef<HTMLDivElement>(null);
  const arrowRef = useRef<SVGSVGElement>(null);

  useEffect(() => {
    const g = ensureGsap();
    const row = rowRef.current;
    const bgWipe = bgWipeRef.current;
    const imgWrap = imgWrapRef.current;
    const inner = innerRef.current;
    const arrow = arrowRef.current;
    if (!row || !bgWipe || !imgWrap || !inner || !arrow) return;

    if (hovered) {
      g.to(bgWipe, {
        height: "100%",
        duration: motionTime(0.45),
        ease: "grigoletti",
        overwrite: true,
      });
      g.to(row, {
        paddingLeft: 16,
        paddingRight: 16,
        paddingTop: 16,
        paddingBottom: 16,
        duration: motionTime(0.45),
        ease: "grigoletti",
        overwrite: true,
      });
      g.to(inner, {
        paddingLeft: 0,
        duration: motionTime(0.5),
        ease: "grigoletti",
        overwrite: true,
      });
      g.to(imgWrap, {
        width: 210,
        x: 0,
        scale: 1,
        opacity: 1,
        duration: motionTime(0.5),
        ease: reducedMotion ? "none" : "back.out(1.25)",
        overwrite: true,
      });
      g.to(arrow, {
        rotate: 135,
        duration: motionTime(0.45),
        ease: "grigoletti",
        overwrite: true,
      });
    } else {
      g.to(bgWipe, {
        height: 1,
        duration: motionTime(0.4),
        ease: "grigoletti",
        overwrite: true,
      });
      g.to(row, {
        paddingLeft: 0,
        paddingRight: 0,
        paddingTop: 24,
        paddingBottom: 24,
        duration: motionTime(0.4),
        ease: "grigoletti",
        overwrite: true,
      });
      g.to(inner, {
        paddingLeft: 64,
        duration: motionTime(0.45),
        ease: "grigoletti",
        overwrite: true,
      });
      g.to(imgWrap, {
        width: 0,
        x: -128,
        scale: 0.2,
        opacity: 0.001,
        duration: motionTime(0.38),
        ease: "grigoletti",
        overwrite: true,
      });
      g.to(arrow, {
        rotate: 0,
        duration: motionTime(0.4),
        ease: "grigoletti",
        overwrite: true,
      });
    }
  }, [hovered, motionTime, reducedMotion]);

  return (
    <a
      ref={rowRef}
      href={project.href}
      target="_blank"
      rel="noopener noreferrer"
      data-grigoletti-row=""
      onMouseEnter={(e) => {
        sfx.playForTarget("hoverSecondary", e.currentTarget);
        setHovered(true);
      }}
      onMouseLeave={() => setHovered(false)}
      onClick={() => sfx.play("clickSpecial")}
      className="relative flex flex-row items-center gap-8 py-6 w-full cursor-pointer text-dark no-underline"
    >
      {/* Bottom Line -> Full Background Wipe */}
      <div
        ref={bgWipeRef}
        aria-hidden="true"
        className="absolute bottom-0 left-0 right-0 h-px rounded-lg bg-[#EBE9E4] pointer-events-none"
      />

      {/* Year & Branche */}
      <div className="relative z-10 flex flex-row items-start w-50 shrink-0 font-mono text-sm">
        <span
          className={`transition-colors duration-300 ${
            hovered ? "text-[#555555]" : "text-secondary-gray"
          }`}
        >
          {project.year},&nbsp;
        </span>
        <span
          className={`transition-colors duration-300 ${
            hovered ? "text-[#555555]" : "text-secondary-gray"
          }`}
        >
          {project.branch}
        </span>
      </div>

      {/* Expanding Image + Title */}
      <div
        ref={innerRef}
        className="relative z-10 flex-1 flex items-center gap-8 pl-16 min-w-0"
      >
        <div
          ref={imgWrapRef}
          style={{ width: 0, opacity: 0.001, transform: "translateX(-128px) scale(0.2)" }}
          className="aspect-[1.5/1] shrink-0 overflow-hidden rounded-lg shadow-[0.24px_0.24px_1.7px_-1.125px_rgba(0,0,0,0.12),2px_2px_14.14px_-2.25px_rgba(0,0,0,0.14)]"
        >
          <img
            src={project.image}
            alt={project.title}
            className="w-full h-full object-cover"
          />
        </div>
        <h3 className="flex-1 min-w-0 heading-s lg:text-[2.1rem] tracking-tight truncate">
          {project.title}
        </h3>
      </div>

      {/* Rotating Arrow */}
      <svg
        ref={arrowRef}
        className={`relative z-10 w-5 h-5 shrink-0 transition-colors duration-300 ${
          hovered ? "text-[#555555]" : "text-secondary-gray"
        }`}
        viewBox="0 0 24 24"
        fill="none"
        aria-hidden="true"
      >
        <path
          d="M17 7L7 17M17 17H7V7"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    </a>
  );
}

export function SelectedWorks() {
  const { locale, reducedMotion, motionTime, t } = useApp();
  const sectionRef = useRef<HTMLElement>(null);
  const titleRef = useRef<HTMLHeadingElement>(null);
  const leadRef = useRef<HTMLParagraphElement>(null);

  useEffect(() => {
    if (reducedMotion || !sectionRef.current) return;
    const g = ensureGsap();
    const section = sectionRef.current;

    const cleanupTitle = titleRef.current
      ? animateWordsReveal(titleRef.current, {
          trigger: section,
          duration: motionTime(0.5),
          stagger: 0.03,
          blur: true,
        })
      : undefined;

    const cleanupLead = leadRef.current
      ? animateWordsReveal(leadRef.current, {
          trigger: section,
          delay: 0.1,
          duration: motionTime(0.5),
          stagger: 0.02,
          blur: true,
        })
      : undefined;

    const rows = section.querySelectorAll("[data-grigoletti-row], [data-grigoletti-mobile-card]");
    let rowTween: gsap.core.Tween | null = null;
    if (rows.length) {
      rowTween = g.fromTo(
        rows,
        { y: 48, scale: 0.96, opacity: 0.001 },
        {
          y: 0,
          scale: 1,
          opacity: 1,
          duration: motionTime(0.55),
          stagger: 0.08,
          ease: "grigolettiSnappy",
          clearProps: "transform",
          scrollTrigger: {
            trigger: section,
            start: "top 75%",
            once: true,
          },
        }
      );
    }

    return () => {
      cleanupTitle?.();
      cleanupLead?.();
      rowTween?.kill();
    };
  }, [reducedMotion, motionTime, locale]);

  const headingText = locale === "es" ? "Proyectos" : "Projects";
  const eyebrowText = locale === "es" ? "Portafolio" : "Portfolio";
  const leadText =
    locale === "es"
      ? "Ya he ayudado a clientes de diversas industrias a impulsar sus negocios."
      : "I’ve already helped clients from various industries move their businesses forward.";

  return (
    <section
      ref={sectionRef}
      id="projects"
      aria-labelledby="works-title"
      className="relative px-x-site py-20 lg:py-40 flex justify-center"
    >
      <div className="container flex flex-col gap-16 lg:gap-30">
        {/* Top Header matching grigoletti.ch/en/ */}
        <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-10">
          <div className="flex-1 flex flex-col gap-8">
            <Icon3D icon="suitcase" label="Briefcase 3D Icon" />
            <h2
              ref={titleRef}
              id="works-title"
              className="display-l lg:heading-xl font-semibold!"
            >
              {headingText}
            </h2>
          </div>

          <div className="flex-1 flex flex-col sm:flex-row items-start justify-between gap-6 lg:gap-8 lg:pt-16">
            <div className="inline-flex items-center gap-2 shrink-0">
              <span className="w-2 h-2 rounded-full bg-dark inline-block" aria-hidden="true" />
              <p className="heading-xs text-dark">{eyebrowText}</p>
            </div>
            <p
              ref={leadRef}
              className="text-body lg:text-lead max-w-120 text-blue-gray"
            >
              {leadText}
            </p>
          </div>
        </div>

        {/* Desktop Interactive Rows */}
        <div className="hidden lg:flex flex-col w-full">
          {GRIGOLETTI_PROJECTS.map((project) => (
            <ProjectRow key={project.title} project={project} />
          ))}
        </div>

        {/* Mobile Stacked Cards */}
        <div className="lg:hidden flex flex-col divide-y divide-secondary-gray/50">
          {GRIGOLETTI_PROJECTS.map((project) => (
            <a
              key={`mob-${project.title}`}
              href={project.href}
              target="_blank"
              rel="noopener noreferrer"
              data-grigoletti-mobile-card=""
              onClick={() => sfx.play("clickSpecial")}
              className="py-10 flex flex-col gap-4 no-underline text-dark"
            >
              <div className="flex flex-col gap-4">
                <div className="flex items-center justify-between gap-4">
                  <h3 className="display-m">{project.title}</h3>
                  <svg
                    className="w-4 h-4 shrink-0 text-[#555555]"
                    viewBox="0 0 24 24"
                    fill="none"
                    aria-hidden="true"
                  >
                    <path
                      d="M7 17L17 7M7 7H17V17"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                </div>
                <p className="font-mono text-xs text-blue-gray">
                  {project.year}, {project.branch}
                </p>
              </div>
              <img
                src={project.image}
                alt={project.title}
                loading="lazy"
                className="w-full aspect-[1.5/1] object-cover rounded-lg shadow-[0.24px_0.24px_1.7px_-1px_rgba(0,0,0,0.11),2px_2px_14.14px_-2px_rgba(0,0,0,0.15)]"
              />
            </a>
          ))}
        </div>

        <div className="flex justify-start lg:justify-end">
          <AppButton
            label={t.works.cta}
            to="/work"
            className="border-dark border hover:text-red-accent hover:border-red-accent"
          />
        </div>
      </div>
    </section>
  );
}
