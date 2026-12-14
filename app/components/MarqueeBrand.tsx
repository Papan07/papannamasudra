"use client";

import React, { useEffect, useRef, useState } from "react";
import { useApp } from "../context/AppContext";
import { ensureGsap } from "../lib/gsap";

function MarqueeChunk() {
  return (
    <div className="flex shrink-0 h-full items-center" data-marquee-list="">
      <div data-marquee-offset="">
        <p className="marquee-text" data-marquee-text="">
          Papan
          <br />
          Namasudra
        </p>
        <p className="marquee-text" data-marquee-text="">
          Creative
          <br />
          Developer
        </p>
        <p className="marquee-text" data-marquee-text="">
          Papan
          <br />
          Namasudra
        </p>
        <p className="marquee-text" data-marquee-text="">
          Desarrollador
          <br />
          Creativo
        </p>
        <p className="marquee-text" data-marquee-text="">
          Papan
          <br />
          Namasudra
        </p>
        <p className="marquee-text" data-marquee-text="">
          Développeur
          <br />
          Créatif
        </p>
      </div>
    </div>
  );
}

export function MarqueeBrand() {
  const { readableMode, reducedMotion, motionTime } = useApp();
  const containerRef = useRef<HTMLDivElement>(null);
  const middleRef = useRef<HTMLDivElement>(null);
  const tlRef = useRef<gsap.core.Timeline | null>(null);
  const activeWordRef = useRef<HTMLElement | null>(null);
  const [hovered, setHovered] = useState(false);

  useEffect(() => {
    const g = ensureGsap();
    const container = containerRef.current;
    if (!container) return;

    const lists = container.querySelectorAll("[data-marquee-list]");
    const tl = g.timeline({ repeat: -1 }).to(lists, {
      xPercent: -100,
      duration: 30,
      ease: "none",
    });
    if (reducedMotion) tl.pause();
    tlRef.current = tl;

    return () => {
      tl.kill();
    };
  }, [reducedMotion]);

  useEffect(() => {
    if (reducedMotion) {
      tlRef.current?.pause();
    } else if (!hovered) {
      tlRef.current?.resume();
    }
  }, [reducedMotion, hovered]);

  const onEnter = () => {
    const g = ensureGsap();
    const container = containerRef.current;
    const mid = middleRef.current;
    if (!container || !mid) return;

    setHovered(true);
    const midRect = mid.getBoundingClientRect();
    const midX = midRect.left + midRect.width / 2;
    const items = container.querySelectorAll<HTMLElement>("[data-marquee-text]");

    let bestEl: HTMLElement | null = null;
    let bestOffset = Infinity;

    items.forEach((el) => {
      const r = el.getBoundingClientRect();
      const offset = midX - (r.left + r.width / 2);
      if (r.left <= midX && r.right >= midX) {
        bestEl = el;
        bestOffset = offset;
      } else if (Math.abs(offset) < Math.abs(bestOffset) && !bestEl) {
        bestEl = el;
        bestOffset = offset;
      }
    });

    if (!bestEl) return;
    (bestEl as HTMLElement).classList.add("active");
    activeWordRef.current = bestEl;
    tlRef.current?.pause();

    g.to(container.querySelectorAll("[data-marquee-offset]"), {
      x: `+=${bestOffset}`,
      duration: reducedMotion ? motionTime(0.7) : motionTime(0.35),
      ease: "osmo",
      overwrite: true,
    });
  };

  const onLeave = () => {
    setHovered(false);
    activeWordRef.current?.classList.remove("active");
    activeWordRef.current = null;
    if (!reducedMotion) {
      tlRef.current?.resume();
    }
  };

  return (
    <div
      ref={containerRef}
      onMouseEnter={onEnter}
      onMouseLeave={onLeave}
      className={`${hovered ? "is-hovered" : ""
        } marquee-parent w-full relative mb-12 lg:mb-32 h-34 md:h-50 lg:h-83 overflow-hidden flex group`}
      aria-hidden="true"
    >
      <svg
        className={`${readableMode ? "text-third-gray" : "text-light-gray"
          } marquee-svg-transition w-17 md:w-20 lg:w-45 absolute top-0 left-0 right-0 m-auto translate-y-[15%] group-[.is-hovered]:translate-y-[25%] group-[.is-hovered]:text-[#F9423A]`}
        focusable="false"
        aria-hidden="true"
        width="100%"
        viewBox="0 0 179 44"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <path d="M179 44H165.788V13.117H13.2248V40.8524H0V0H179V44Z" fill="currentColor" />
      </svg>

      <div
        ref={middleRef}
        className="absolute top-0 left-0 bottom-0 right-0 m-auto h-full w-1 pointer-events-none"
        aria-hidden="true"
      />

      <MarqueeChunk />
      <MarqueeChunk />
      <MarqueeChunk />
      <MarqueeChunk />

      <svg
        className={`${readableMode ? "text-third-gray" : "text-light-gray"
          } marquee-svg-transition w-17 md:w-20 lg:w-45 absolute bottom-0 left-0 right-0 m-auto translate-y-[-10%] group-[.is-hovered]:translate-y-[-20%] group-[.is-hovered]:text-blue`}
        focusable="false"
        aria-hidden="true"
        width="100%"
        viewBox="0 0 179 66"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <path
          d="M81.8585 66L66.5889 50.9057H20.0895L0 31.0163V0H13.2248V25.6039L25.5733 37.8213H72.0727L89.5066 55.0701L106.941 37.8213H153.44L165.788 25.6039V0H179V31.0163L158.91 50.9057H112.411L97.168 65.9869L81.8585 66Z"
          fill="currentColor"
        />
      </svg>
    </div>
  );
}
