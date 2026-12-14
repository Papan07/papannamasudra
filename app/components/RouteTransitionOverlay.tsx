"use client";

import React, { useEffect, useRef, useState } from "react";
import { useApp } from "../context/AppContext";
import { ensureGsap } from "../lib/gsap";

function routeMeta(href: string) {
  if (href.startsWith("/work")) return { label: "Work", primary: "#0A0708", secondary: "#D62839" };
  if (href.startsWith("/experiments")) return { label: "Lab", primary: "#000000", secondary: "#1E00FF" };
  if (href.startsWith("/about-me")) return { label: "About", primary: "#0A1330", secondary: "#00E5FF" };
  if (href.startsWith("/extra")) return { label: "Extra", primary: "#050505", secondary: "#02F367" };
  if (href.startsWith("/faq")) return { label: "FAQ", primary: "#07080B", secondary: "#3A5DAE" };
  return { label: "Home", primary: "#07080B", secondary: "#3A5DAE" };
}

export function RouteTransitionOverlay() {
  const { reducedMotion, motionTime } = useApp();
  const containerRef = useRef<HTMLDivElement>(null);
  const [info, setInfo] = useState({ label: "Home", primary: "#07080B", secondary: "#3A5DAE" });

  useEffect(() => {
    const g = ensureGsap();
    const handler = (ev: Event) => {
      const detail = (ev as CustomEvent<{ href: string; navigate: () => void }>).detail;
      if (!detail) return;
      if (reducedMotion || !containerRef.current) {
        detail.navigate();
        return;
      }

      const meta = routeMeta(detail.href);
      setInfo(meta);

      const container = containerRef.current;
      const leftPanels = container.querySelectorAll("[data-main-anim-left-bg]");
      const rightPanels = container.querySelectorAll("[data-main-anim-right-bg]");
      const textEl = container.querySelector("[data-main-anim-text]");
      const logoEl = container.querySelector("[data-main-anim-logo]");

      document.documentElement.classList.add("is-transitioning");
      container.classList.remove("hidden");

      const tl = g.timeline({
        onComplete: () => {
          container.classList.add("hidden");
          document.documentElement.classList.remove("is-transitioning");
        },
      });

      tl.set(leftPanels, { xPercent: -100 })
        .set(rightPanels, { xPercent: 100 })
        .set([textEl, logoEl], { autoAlpha: 0, scale: 0.92 })
        .to(leftPanels, {
          xPercent: 0,
          duration: motionTime(0.55),
          stagger: motionTime(0.08),
          ease: "stripes",
        })
        .to(
          rightPanels,
          {
            xPercent: 0,
            duration: motionTime(0.55),
            stagger: motionTime(0.08),
            ease: "stripes",
          },
          0
        )
        .to([logoEl, textEl], {
          autoAlpha: 1,
          scale: 1,
          duration: motionTime(0.35),
          stagger: motionTime(0.06),
          ease: "fade",
        }, `-=${motionTime(0.2)}`)
        .call(() => {
          detail.navigate();
        })
        .to([textEl, logoEl], {
          autoAlpha: 0,
          duration: motionTime(0.25),
          ease: "fade",
        }, `+=${motionTime(0.18)}`)
        .to(
          leftPanels,
          {
            xPercent: -100,
            duration: motionTime(0.55),
            stagger: motionTime(0.08),
            ease: "stripes",
          },
          "<"
        )
        .to(
          rightPanels,
          {
            xPercent: 100,
            duration: motionTime(0.55),
            stagger: motionTime(0.08),
            ease: "stripes",
          },
          "<"
        );
    };

    window.addEventListener("app:route-transition", handler);
    return () => window.removeEventListener("app:route-transition", handler);
  }, [reducedMotion, motionTime]);

  return (
    <div
      ref={containerRef}
      aria-hidden="true"
      className="fixed top-0 left-0 z-600 w-full h-screen max-lg:h-lvh pointer-events-none hidden"
      style={
        {
          "--main-anim-primary": info.primary,
          "--main-anim-secondary": info.secondary,
        } as React.CSSProperties
      }
    >
      <div
        data-main-anim-left-bg=""
        className="absolute top-0 left-0 h-screen w-[50%] max-lg:h-[50%] max-lg:w-full bg-light"
      />
      <div
        data-main-anim-left-bg=""
        className="absolute top-0 left-0 h-screen w-[50%] max-lg:h-[50%] max-lg:w-full bg-(--main-anim-secondary)"
      />
      <div
        data-main-anim-left-bg=""
        className="absolute top-0 left-0 h-screen w-[50%] max-lg:h-[50%] max-lg:w-full bg-(--main-anim-primary) overflow-hidden"
      >
        <svg
          className="max-lg:hidden absolute left-10 top-0 bottom-0 my-auto w-30"
          xmlns="http://www.w3.org/2000/svg"
          viewBox="0 0 97 638"
          width="100%"
          fill="none"
          stroke="var(--main-anim-secondary)"
          opacity="0.8"
          strokeWidth="7"
          strokeLinecap="square"
          focusable="false"
        >
          <line x1="93" y1="4" x2="93" y2="634" />
          <path d="M93,164 A158,158 0 0 0 93,448" />
        </svg>
      </div>

      <div
        data-main-anim-right-bg=""
        className="absolute bottom-0 right-0 h-screen w-[50%] max-lg:h-[50%] max-lg:w-full bg-light"
      />
      <div
        data-main-anim-right-bg=""
        className="absolute bottom-0 right-0 h-screen w-[50%] max-lg:h-[50%] max-lg:w-full bg-(--main-anim-secondary)"
      />
      <div
        data-main-anim-right-bg=""
        className="absolute bottom-0 right-0 h-screen w-[50%] max-lg:h-[50%] max-lg:w-full bg-(--main-anim-primary) overflow-hidden"
      >
        <svg
          className="max-lg:hidden absolute right-10 top-0 bottom-0 my-auto w-30"
          xmlns="http://www.w3.org/2000/svg"
          viewBox="0 0 97 638"
          width="100%"
          fill="none"
          stroke="var(--main-anim-secondary)"
          strokeWidth="7"
          strokeLinecap="square"
          focusable="false"
        >
          <line x1="4" y1="4" x2="4" y2="634" />
          <path d="M4,188 A158,158 0 0 1 4,472" />
        </svg>
      </div>

      <div className="absolute top-0 bottom-0 left-0 right-0 m-auto flex flex-col items-center justify-center gap-y-6 text-light">
        <p data-main-anim-text="" className="heading-xl text-[2.5rem] lg:text-[3.5rem]!">
          {info.label}
        </p>
        <svg
          data-main-anim-logo=""
          className="w-30 lg:w-40 h-auto"
          width="100%"
          viewBox="0 0 214 264"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          focusable="false"
        >
          <path
            fillRule="evenodd"
            clipRule="evenodd"
            d="M42.8730 34.5659H85.7407L98.5450 47.3703V71.9216L85.7407 84.7259H60.0210V114.8220H42.8730ZM60.0210 51.1433H78.6532L81.3970 53.8871V65.4047L78.6532 68.1485H60.0210Z"
            fill="currentColor"
          />
          <path
            d="M115.6933 34.5659H132.8413L154.2222 78.1662V34.5659H171.3703V114.8220H154.2222L132.8413 71.2217V114.8220H115.6933Z"
            fill="currentColor"
          />
          <path
            d="M158.565 131.97L171.369 144.774V199.417L158.565 212.221H116.837V131.97H158.565ZM132.84 196.788H152.047L155.361 193.358V151.06L152.047 147.402H132.84V196.788Z"
            fill="currentColor"
          />
          <path
            d="M60.0167 151.9791L62.7605 148.5486H78.8806L81.2817 151.9791V157.5791H98.4297L98.5456 144.7749L85.7413 131.9706H55.6730L42.8687 144.7749V171.7551L81.2817 185.5887L81.3976 192.2189L78.8806 195.6493H62.7605L60.1326 192.2189V186.6179H42.9846L42.8687 199.4223L55.6730 212.2267H85.7413L98.5456 199.4223V172.5576L60.1326 158.7243L60.0167 151.9791Z"
            fill="currentColor"
          />
          <path
            d="M17.148 51.7136V17.4176H197.089V51.7136H214.237V0.269531H0V51.7136H17.148Z"
            fill="currentColor"
          />
          <path
            d="M197.089 195.073V212.221L179.941 229.369H141.417L124.269 229.383L107.135 246.517L107.121 246.531L89.9727 229.383L72.8246 229.369H34.3007L17.1527 212.221V195.073H0V220.792L25.729 246.517H81.3871L98.5444 263.679H115.692L132.854 246.517H188.517L197.089 237.945L205.66 229.369L214.237 220.792V195.073H197.089Z"
            fill="currentColor"
          />
        </svg>
      </div>
    </div>
  );
}
