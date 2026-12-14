"use client";

import React from "react";
import { Icon3D } from "../components/Icon3D";
import { AppButton } from "../components/AppButton";

export default function ExtraPage() {
  return (
    <div className="relative w-full">
      <div className="is-faded absolute inset-0 dot-grid" aria-hidden="true" />
      <section className="relative px-x-site py-16 lg:py-28 flex justify-center">
        <div className="container max-w-4xl">
          <div className="mb-8">
            <Icon3D icon="starIcon" />
          </div>
          <p className="heading-xs text-with-brackets text-blue mb-4">Extra</p>
          <h1 className="display-l lg:heading-l mb-8">Craft, Benchmarks &amp; Notes</h1>
          <p className="text-body text-dark/80 mb-10">
            A space for technical notes, performance deep-dives, interactive UI studies, and side
            artifacts built with Three.js, shaders, GSAP, and custom design systems.
          </p>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-12">
            <div className="border border-secondary-gray bg-light p-6">
              <p className="font-mono text-xs text-red-accent mb-2">01 / GRAPHICS</p>
              <h2 className="heading-s mb-2">ASCII Halftone Globe</h2>
              <p className="text-body-s text-blue-gray">
                Screen-space quantized UV sampling over a 1D Geist Mono glyph atlas to turn a
                sphere into live country codes.
              </p>
            </div>
            <div className="border border-secondary-gray bg-light p-6">
              <p className="font-mono text-xs text-blue mb-2">02 / MOTION</p>
              <h2 className="heading-s mb-2">Custom GSAP Eases</h2>
              <p className="text-body-s text-blue-gray">
                Hand-tuned cubic bezier curves (osmo, energy, stripes, relaxed) shared across CSS
                transitions and timeline choreography.
              </p>
            </div>
          </div>
          <AppButton
            to="/faq"
            label="Read FAQ"
            className="border border-dark hover:text-red-accent hover:border-red-accent"
          />
        </div>
      </section>
    </div>
  );
}
