"use client";

import React from "react";
import { ABOUT_ITEMS, GLOBE_COUNTRIES, SERVICES } from "../data/portfolio";
import { Icon3D } from "../components/Icon3D";
import { AppButton } from "../components/AppButton";

export default function AboutMePage() {
  return (
    <div className="relative w-full">
      <div className="is-faded absolute inset-0 dot-grid" aria-hidden="true" />
      <section className="relative px-x-site py-16 lg:py-28 flex justify-center">
        <div className="container">
          <div className="mb-10">
            <Icon3D icon="gearHearth" scale={1.35} />
          </div>
          <p className="heading-xs text-with-brackets text-red-accent mb-4">About Me</p>
          <h1 className="display-l lg:heading-xl mb-8 max-w-4xl">
            Papan Namasudra — Creative Developer from India
          </h1>
          <p className="text-body text-dark/80 max-w-2xl mb-16">
            I build interactive web experiences, games, WebGL/3D scenes, and editorial websites with
            craft. Outside of code, I enjoy football, League of Legends, languages, and exploring new
            places.
          </p>

          <h2 className="heading-m mb-8">Skills &amp; !Skills</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-20">
            {ABOUT_ITEMS.map((item) => (
              <div
                key={item.title}
                className="border border-secondary-gray bg-light p-6 flex flex-col justify-between gap-6"
              >
                <div className="flex items-center justify-between">
                  <h3 className="heading-s">{item.title}</h3>
                  <span className="font-mono text-sm text-blue">{item.stars}/5 ★</span>
                </div>
                <img
                  src={item.image.src}
                  alt={item.image.alt}
                  className="h-32 object-contain mx-auto"
                />
                <p className="text-body-s text-blue-gray">{item.subtitle}</p>
              </div>
            ))}
          </div>

          <h2 className="heading-m mb-8">Services Lineup</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-20">
            {SERVICES.map((s) => (
              <div key={s.number} className="border border-secondary-gray bg-light p-6">
                <div className="flex items-center justify-between mb-3">
                  <span className="font-mono text-sm text-red-accent">#{s.number}</span>
                  <span className="font-mono text-xs text-blue-gray">
                    {s.position} · {s.debut}
                  </span>
                </div>
                <h3 className="heading-s mb-2">{s.longTitle}</h3>
                <p className="text-body-s text-dark/80">{s.experience}</p>
              </div>
            ))}
          </div>

          <h2 className="heading-m mb-6">Countries Map ({GLOBE_COUNTRIES.length})</h2>
          <div className="flex flex-wrap gap-2.5 mb-14">
            {GLOBE_COUNTRIES.map((c) => (
              <span
                key={c.code}
                className="px-3 py-1.5 border border-secondary-gray bg-light font-mono text-xs uppercase"
              >
                {c.code} — {c.nameEn}
              </span>
            ))}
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
