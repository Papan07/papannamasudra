"use client";

import React, { useEffect, useRef, useState } from "react";
import { PROJECTS } from "../data/portfolio";
import { useApp } from "../context/AppContext";
import { ensureGsap } from "../lib/gsap";
import { sfx } from "../lib/sfx";
import { Icon3D } from "../components/Icon3D";
import { AppButton } from "../components/AppButton";

const CATEGORIES = ["All", "Web Development", "Webflow", "Game Development", "Shopify"];

export default function WorkPage() {
  const { navigateTo, reducedMotion } = useApp();
  const [filter, setFilter] = useState("All");
  const rootRef = useRef<HTMLDivElement>(null);

  const filtered =
    filter === "All" ? PROJECTS : PROJECTS.filter((p) => p.category === filter);

  useEffect(() => {
    if (reducedMotion || !rootRef.current) return;
    const g = ensureGsap();
    const fades = rootRef.current.querySelectorAll("[data-work-fade]");
    g.fromTo(
      fades,
      { opacity: 0, y: 18 },
      { opacity: 1, y: 0, duration: 0.7, stagger: 0.06, ease: "energy" }
    );
  }, [reducedMotion, filter]);

  return (
    <div ref={rootRef} className="relative w-full">
      <div className="is-faded absolute inset-0 dot-grid" aria-hidden="true" />
      <section className="relative px-x-site py-16 lg:py-28 flex justify-center">
        <div className="container">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-8 mb-14">
            <div>
              <div className="mb-8">
                <Icon3D icon="suitcase" label="Work Icon" />
              </div>
              <p className="heading-xs text-with-brackets text-blue-gray mb-4">Work</p>
              <h1 className="display-l lg:heading-l">Selected Projects</h1>
            </div>

            <div className="flex flex-wrap gap-3">
              {CATEGORIES.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => {
                    sfx.play("clickSoft");
                    setFilter(cat);
                  }}
                  className={`px-4 py-2.5 heading-xs border transition-colors-custom cursor-pointer ${
                    filter === cat
                      ? "bg-dark text-light border-dark"
                      : "bg-light text-dark border-secondary-gray hover:border-red-accent hover:text-red-accent"
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          <ul className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-x-8 gap-y-12">
            {filtered.map((project) => (
              <li key={project.slug} data-work-fade="">
                <article className="group">
                  <a
                    href={project.to}
                    onClick={(e) => {
                      e.preventDefault();
                      sfx.play("clickSpecial");
                      navigateTo(project.to);
                    }}
                    onMouseEnter={(e) => {
                      sfx.playForTarget("hoverSecondary", e.currentTarget);
                      const vid = e.currentTarget.querySelector("video");
                      if (vid) {
                        if (!vid.getAttribute("src")) vid.setAttribute("src", project.video.src);
                        vid.style.opacity = "1";
                        vid.play().catch(() => {});
                      }
                    }}
                    onMouseLeave={(e) => {
                      const vid = e.currentTarget.querySelector("video");
                      if (vid) {
                        vid.style.opacity = "0";
                        vid.pause();
                        vid.currentTime = 0;
                      }
                    }}
                    className="block"
                  >
                    <div className="relative overflow-hidden border border-secondary-gray/50 mb-4">
                      <img
                        src={project.image.src}
                        alt={project.image.alt}
                        className="w-full aspect-16/10 object-cover"
                      />
                      <video
                        muted
                        loop
                        playsInline
                        className="opacity-0 absolute inset-0 w-full h-full object-cover transition-opacity duration-200"
                      />
                      <span className="absolute top-3 right-3 px-2.5 py-1 bg-light border border-secondary-gray text-xs font-mono uppercase">
                        {project.category}
                      </span>
                    </div>
                    <div className="flex items-center justify-between gap-4">
                      <h2 className="heading-s group-hover:text-red-accent transition-colors">
                        {project.title}
                      </h2>
                      <span className="text-mono-line-code text-blue-gray">{project.year}</span>
                    </div>
                    <p className="text-body-s text-blue-gray mt-2">{project.role}</p>
                  </a>
                </article>
              </li>
            ))}
          </ul>

          <div className="mt-20 flex justify-center">
            <AppButton
              to="/"
              label="Back to Home"
              className="border border-dark hover:text-red-accent hover:border-red-accent"
            />
          </div>
        </div>
      </section>
    </div>
  );
}
