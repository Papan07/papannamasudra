"use client";

import React, { useEffect, useState } from "react";
import { EXPERIMENTS } from "../data/portfolio";
import { sfx } from "../lib/sfx";
import { Icon3D } from "../components/Icon3D";
import { AppButton } from "../components/AppButton";

export default function ExperimentsPage() {
  const [selected, setSelected] = useState(0);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const q = params.get("experiment");
    if (q) {
      const idx = EXPERIMENTS.findIndex(
        (e) => e.experiment.toLowerCase() === q.toLowerCase() || e.title.toLowerCase() === q.toLowerCase()
      );
      if (idx >= 0) {
        const raf = requestAnimationFrame(() => setSelected(idx));
        return () => cancelAnimationFrame(raf);
      }
    }
  }, []);

  const active = EXPERIMENTS[selected];

  return (
    <div className="relative min-h-[calc(100dvh-6.5rem)] w-full text-light overflow-y-auto">
      <div className="absolute inset-0 darkBackground" aria-hidden="true" />
      <div className="absolute inset-0 dot-grid is-dark" aria-hidden="true" />

      <section className="relative px-x-site py-12 lg:py-20 flex justify-center">
        <div className="container">
          <div className="flex items-center justify-between mb-10">
            <div>
              <p className="heading-xs text-with-brackets text-blue mb-3">Lab</p>
              <h1 className="display-l lg:heading-l">Experiments</h1>
            </div>
            <Icon3D
              icon="rubikCubeIcon"
              baseColor="#161616"
              linesColor="#ffffff"
              linesHoverColor="#3A5DAE"
              borderColor="rgba(255,255,255,0.25)"
              borderDetailsColor="#ffffff"
            />
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
            <ul className="lg:col-span-4 flex flex-col gap-3">
              {EXPERIMENTS.map((exp, idx) => (
                <li key={exp.title}>
                  <button
                    type="button"
                    onClick={() => {
                      sfx.play("clickSoft");
                      setSelected(idx);
                    }}
                    className={`w-full text-left p-4 border transition-colors-custom cursor-pointer ${
                      selected === idx
                        ? "border-light bg-light/10 text-light"
                        : "border-dark-gray text-secondary-gray hover:border-blue hover:text-light"
                    }`}
                  >
                    <div className="flex items-center justify-between mb-1">
                      <span className="heading-xs">{exp.title}</span>
                      <span className="font-mono text-xs">{exp.year}</span>
                    </div>
                    <p className="text-xs font-mono text-blue-gray">{exp.categories.join(" · ")}</p>
                  </button>
                </li>
              ))}
            </ul>

            <div className="lg:col-span-8">
              <div className="relative border border-dark-gray bg-black overflow-hidden mb-6 aspect-video">
                <video
                  key={active.videoUrl}
                  src={active.videoUrl}
                  poster={active.thumbnailUrl}
                  autoPlay
                  loop
                  muted
                  playsInline
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                  <h2 className="heading-m mb-2">{active.title}</h2>
                  <p className="text-body text-secondary-gray max-w-2xl">{active.description}</p>
                </div>
                <AppButton
                  to="/"
                  label="Back Home"
                  className="border border-light text-light hover:border-red-accent hover:text-red-accent shrink-0"
                />
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
