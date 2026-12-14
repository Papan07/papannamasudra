"use client";

import React, { useState } from "react";
import { Icon3D } from "../components/Icon3D";
import { AppButton } from "../components/AppButton";
import { sfx } from "../lib/sfx";

const FAQS = [
  {
    q: "What kind of projects do you take on?",
    a: "Creative websites, interactive brand experiences, Webflow builds, custom Shopify storefronts, and browser-based 2D/3D games.",
  },
  {
    q: "What tech stack do you usually work with?",
    a: "Next.js, React, Nuxt, TypeScript, Tailwind CSS, Three.js / WebGL, GSAP, Lenis, Webflow, and Unity.",
  },
  {
    q: "Are you available for freelance or studio collaborations?",
    a: "Yes — papanNamasudra.isAvailable = true; Reach out via the Contact drawer or contact@elsalaz.xyz.",
  },
];

export default function FaqPage() {
  const [openIdx, setOpenIdx] = useState<number | null>(0);

  return (
    <div className="relative w-full">
      <div className="is-faded absolute inset-0 dot-grid" aria-hidden="true" />
      <section className="relative px-x-site py-16 lg:py-28 flex justify-center">
        <div className="container max-w-4xl">
          <div className="mb-8">
            <Icon3D icon="controlIcon" />
          </div>
          <p className="heading-xs text-with-brackets text-red-accent mb-4">FAQ</p>
          <h1 className="display-l lg:heading-l mb-12">Frequently Asked Questions</h1>

          <div className="flex flex-col border-t border-secondary-gray mb-12">
            {FAQS.map((item, idx) => {
              const open = openIdx === idx;
              return (
                <div key={item.q} className="border-b border-secondary-gray py-6">
                  <button
                    type="button"
                    onClick={() => {
                      sfx.play("clickSoft");
                      setOpenIdx(open ? null : idx);
                    }}
                    className="w-full flex items-center justify-between text-left gap-4 cursor-pointer"
                  >
                    <span className="heading-s">{item.q}</span>
                    <span className="font-mono text-xl text-red-accent">
                      {open ? "−" : "+"}
                    </span>
                  </button>
                  {open && <p className="text-body text-blue-gray mt-4">{item.a}</p>}
                </div>
              );
            })}
          </div>

          <AppButton
            to="/"
            label="Back to Home"
            className="border border-dark hover:text-red-accent hover:border-red-accent"
          />
        </div>
      </section>
    </div>
  );
}
