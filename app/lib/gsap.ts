"use client";

import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { CustomEase } from "gsap/CustomEase";

let registered = false;

export function ensureGsap() {
  if (!registered && typeof window !== "undefined") {
    gsap.registerPlugin(ScrollTrigger, CustomEase);
    gsap.config({ force3D: true });
    CustomEase.create("osmo", "M0,0 C0.625,0.05 0,1 1,1");
    CustomEase.create("stripes", "0.65, 0.01, 0.05, 0.99");
    CustomEase.create("energy", "M0,0 C0.32,0.72 0,1 1,1");
    CustomEase.create("smooth", "M0,0 C0.38,0.005 0.215,1 1,1");
    CustomEase.create("relaxed", "M0,0 C0.7,0 0.3,1 1,1");
    CustomEase.create("fade", "M0,0 C0.25,0.1 0.25,1 1,1");
    CustomEase.create("grigoletti", "0.19, 1, 0.22, 1");
    CustomEase.create("grigolettiSnappy", "0.16, 1, 0.3, 1");
    registered = true;
  }
  return gsap;
}

export interface WordsRevealOptions {
  trigger?: Element;
  start?: string;
  delay?: number;
  duration?: number;
  stagger?: number;
  blur?: boolean;
}

/**
 * Splits element text into word spans and reveals them on scroll with optional blur-to-sharp entrance.
 */
export function animateWordsReveal(
  el: HTMLElement,
  options: WordsRevealOptions = {}
): () => void {
  const g = ensureGsap();
  const {
    trigger = el,
    start = "top 80%",
    delay = 0,
    duration = 0.5,
    stagger = 0.03,
    blur = false,
  } = options;

  const originalText = el.textContent ?? "";
  if (!originalText.trim()) return () => {};

  const tokens = originalText.split(/(\s+)/);
  el.textContent = "";
  const wordSpans: HTMLSpanElement[] = [];

  for (const token of tokens) {
    if (!token) continue;
    if (/^\s+$/.test(token)) {
      el.appendChild(document.createTextNode(token));
    } else {
      const span = document.createElement("span");
      span.className = "inline-block will-change-transform";
      span.textContent = token;
      el.appendChild(span);
      wordSpans.push(span);
    }
  }

  if (!wordSpans.length) {
    el.textContent = originalText;
    return () => {};
  }

  const tween = g.fromTo(
    wordSpans,
    {
      y: 18,
      opacity: 0.001,
      ...(blur ? { filter: "blur(6px)" } : {}),
    },
    {
      y: 0,
      opacity: 1,
      ...(blur ? { filter: "blur(0px)" } : {}),
      duration,
      delay,
      stagger,
      ease: "grigolettiSnappy",
      clearProps: "transform,filter",
      scrollTrigger: {
        trigger,
        start,
        once: true,
      },
    }
  );

  return () => {
    tween.kill();
    el.textContent = originalText;
  };
}

const LOWER_CHARS = "abcdefghijklmnopqrstuvwxyz_";

export function scrambleTextTween(
  el: HTMLElement,
  targetText: string,
  duration = 0.4,
  delay = 0
) {
  const g = ensureGsap();
  const startText = el.textContent ?? "";
  const maxLen = Math.max(startText.length, targetText.length);
  const proxy = { p: 0 };

  return g.to(proxy, {
    p: 1,
    duration,
    delay,
    ease: "none",
    onUpdate: () => {
      const progress = proxy.p;
      if (progress >= 1) {
        el.textContent = targetText;
        return;
      }
      const resolvedCount = Math.floor(progress * targetText.length);
      const currentLen = Math.round(
        startText.length + (targetText.length - startText.length) * Math.min(1, progress * 1.4)
      );
      let out = targetText.slice(0, resolvedCount);
      for (let i = resolvedCount; i < Math.min(maxLen, currentLen); i++) {
        out += LOWER_CHARS[Math.floor(Math.random() * LOWER_CHARS.length)];
      }
      el.textContent = out;
    },
    onComplete: () => {
      el.textContent = targetText;
    },
  });
}
