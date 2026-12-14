"use client";

import React from "react";
import { useApp } from "../context/AppContext";
import { sfx } from "../lib/sfx";

export function AccessibilityPanel() {
  const {
    t,
    locale,
    setLocale,
    reducedMotion,
    toggleReducedMotion,
    readableMode,
    toggleReadableMode,
    muted,
    toggleMuted,
  } = useApp();

  return (
    <aside
      aria-label="Accessibility"
      className="hidden lg:block aside-accesibility fixed z-100 right-2.5 top-0 bottom-0 my-auto h-fit w-fit"
    >
      <button
        type="button"
        onMouseEnter={(e) => sfx.playForTarget("hoverSecondary", e.currentTarget)}
        className="accesibility-btn cursor-pointer"
      >
        <svg className="w-full" viewBox="0 0 24 24" width="100%" fill="currentColor" aria-hidden="true">
          <circle cx="12" cy="4.2" r="2.2" />
          <path d="M4 7.5c2.6.7 5.3 1 8 1s5.4-.3 8-1l.5 1.9c-2 .6-4.1.9-6.2 1.1v3.2l2.1 7.1-1.9.6L12.3 15h-.6l-2.2 6.4-1.9-.6 2.1-7.1v-3.2c-2.1-.2-4.2-.5-6.2-1.1z" />
        </svg>
        <span className="sr-only">{t.accessibility.options}</span>
      </button>

      <ul className="accesibility-main-options">
        {/* Animations Toggle */}
        <li className="main-node">
          <button
            type="button"
            onMouseEnter={(e) => sfx.playForTarget("hoverSecondary", e.currentTarget)}
            onClick={toggleReducedMotion}
            className={`accesibility-btn cursor-pointer ${reducedMotion ? "not-active" : ""}`}
          >
            <svg
              className="w-full"
              width="100%"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="square"
              aria-hidden="true"
            >
              <path d="M4 12c2-4 4-4 6 0s4 4 6 0 3-3 4-2" />
              <path d="M4 18h16" />
            </svg>
            <span className="accesibility-state-span">
              {t.accessibility.animations}&nbsp;
              <span className="opacity-50">=&gt;</span>&nbsp;
              <span>{reducedMotion ? "OFF" : "ON"}</span>
            </span>
          </button>
        </li>

        {/* Readable Mode Toggle */}
        <li className="main-node">
          <button
            type="button"
            onMouseEnter={(e) => sfx.playForTarget("hoverSecondary", e.currentTarget)}
            onClick={toggleReadableMode}
            className={`accesibility-btn cursor-pointer ${!readableMode ? "not-active" : ""}`}
          >
            <svg
              className="w-full"
              viewBox="0 0 24 24"
              width="100%"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              aria-hidden="true"
            >
              <circle cx="12" cy="12" r="9" />
              <path d="M12 3a9 9 0 0 1 0 18z" fill="currentColor" />
            </svg>
            <span className="accesibility-state-span">
              {t.accessibility.readableMode}&nbsp;
              <span className="opacity-50">=&gt;</span>&nbsp;
              <span>{readableMode ? "ON" : "OFF"}</span>
            </span>
          </button>
        </li>

        {/* Language Fan-out */}
        <li className="main-node">
          <button
            type="button"
            onMouseEnter={(e) => sfx.playForTarget("hoverSecondary", e.currentTarget)}
            className="accesibility-btn language-btn cursor-pointer"
            aria-label="Language"
          >
            <svg
              className="w-full"
              viewBox="0 0 24 24"
              width="100%"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              aria-hidden="true"
            >
              <circle cx="12" cy="12" r="9" />
              <path d="M3 12h18M12 3c2.5 2.8 2.5 15.2 0 18M12 3c-2.5 2.8-2.5 15.2 0 18" />
            </svg>
          </button>
          <ul className="languages-list" aria-label="Languages list">
            <li className="language-node">
              <button
                type="button"
                onMouseEnter={(e) => sfx.playForTarget("hoverSecondary", e.currentTarget)}
                onClick={() => {
                  sfx.play("click");
                  setLocale("en");
                }}
                aria-label="English (en)"
                className={`accesibility-btn uppercase cursor-pointer ${
                  locale === "en" ? "" : "not-active"
                }`}
              >
                en
              </button>
            </li>
            <li className="language-node">
              <button
                type="button"
                onMouseEnter={(e) => sfx.playForTarget("hoverSecondary", e.currentTarget)}
                onClick={() => {
                  sfx.play("click");
                  setLocale("es");
                }}
                aria-label="Español (es)"
                className={`accesibility-btn uppercase cursor-pointer ${
                  locale === "es" ? "" : "not-active"
                }`}
              >
                es
              </button>
            </li>
            <li className="language-node">
              <button
                type="button"
                onMouseEnter={(e) => sfx.playForTarget("hoverSecondary", e.currentTarget)}
                aria-disabled="true"
                aria-label="Français (fr) WIP"
                className="accesibility-btn uppercase not-active cursor-not-allowed"
              >
                fr
                <span className="accesibility-state-span" aria-hidden="true">
                  WIP
                </span>
              </button>
            </li>
          </ul>
        </li>

        {/* Sound Toggle */}
        <li className="main-node">
          <button
            type="button"
            onMouseEnter={(e) => sfx.playForTarget("hoverSecondary", e.currentTarget)}
            onClick={toggleMuted}
            className={`accesibility-btn cursor-pointer ${muted ? "not-active" : ""}`}
          >
            <svg
              className="w-full"
              viewBox="0 0 24 24"
              width="100%"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="square"
              strokeLinejoin="miter"
              aria-hidden="true"
            >
              <path d="M4 9h4l5-4v14l-5-4H4z" />
              {muted ? (
                <path d="M16 9l5 6M21 9l-5 6" />
              ) : (
                <path d="M16 9.5a4 4 0 0 1 0 5M19 7a7 7 0 0 1 0 10" />
              )}
            </svg>
            <span className="accesibility-state-span">
              {t.accessibility.sound}&nbsp;
              <span className="opacity-50">=&gt;</span>&nbsp;
              <span>{muted ? "OFF" : "ON"}</span>
            </span>
          </button>
        </li>
      </ul>
    </aside>
  );
}
