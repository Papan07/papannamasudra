"use client";

import React, { useEffect, useRef, useState } from "react";
import { useApp } from "../context/AppContext";
import { ensureGsap } from "../lib/gsap";
import { sfx } from "../lib/sfx";
import { AppButton } from "./AppButton";

export function ContactDialog() {
  const { contactOpen, closeContact, isRouteDark, readableMode, motionTime, t } = useApp();

  const dialogRef = useRef<HTMLDialogElement>(null);
  const firstPanelRef = useRef<HTMLDivElement>(null);
  const secondPanelRef = useRef<HTMLDivElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const formRef = useRef<HTMLFormElement>(null);
  const tlRef = useRef<gsap.core.Timeline | null>(null);

  const [status, setStatus] = useState<"idle" | "sending" | "success">("idle");

  useEffect(() => {
    const g = ensureGsap();
    const dialog = dialogRef.current;
    const p1 = firstPanelRef.current;
    const p2 = secondPanelRef.current;
    const panel = panelRef.current;
    if (!dialog || !p1 || !p2 || !panel) return;

    if (contactOpen) {
      if (!dialog.open) dialog.showModal();
      const fadeItems = panel.querySelectorAll("[data-dialog-fade-item]");
      const secItems = panel.querySelectorAll("[data-dialog-secondary-item]");
      tlRef.current?.kill();
      const tl = g
        .timeline()
        .fromTo(p1, { xPercent: 100 }, { xPercent: 0, duration: motionTime(0.575), ease: "stripes" })
        .fromTo(p2, { xPercent: 100 }, { xPercent: 0, duration: motionTime(0.575), ease: "stripes" }, `<${motionTime(0.12)}`)
        .fromTo(panel, { xPercent: 100 }, { xPercent: 0, duration: motionTime(0.575), ease: "stripes" }, `<${motionTime(0.12)}`);

      if (fadeItems.length) {
        tl.fromTo(
          fadeItems,
          { y: 40, opacity: 0 },
          { y: 0, opacity: 1, duration: motionTime(0.5), stagger: motionTime(0.05), ease: "power2.out" },
          `<+=${motionTime(0.35)}`
        );
      }
      if (secItems.length) {
        tl.fromTo(
          secItems,
          { autoAlpha: 0, yPercent: 50 },
          { autoAlpha: 1, yPercent: 0, duration: motionTime(0.5), stagger: motionTime(0.04), ease: "fade" },
          `<+=${motionTime(0.2)}`
        );
      }
      tlRef.current = tl;
    } else if (dialog.open) {
      tlRef.current?.kill();
      tlRef.current = g
        .timeline({
          onComplete: () => {
            setStatus("idle");
            dialog.close();
          },
        })
        .to([p1, p2, panel], { xPercent: 100, duration: motionTime(0.575), ease: "stripes" });
    }
  }, [contactOpen, motionTime]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (status === "sending") return;
    sfx.play("click");
    setStatus("sending");
    setTimeout(() => {
      setStatus("success");
      formRef.current?.reset();
    }, 500);
  };

  const btnLabel =
    status === "sending"
      ? t.contact.sending
      : status === "success"
      ? t.contact.sent
      : t.contact.send;

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="contact-title"
      onClick={(e) => {
        if (e.target === dialogRef.current) closeContact();
      }}
      onCancel={(e) => {
        e.preventDefault();
        closeContact();
      }}
      className="fixed bg-transparent top-0 left-0 w-full h-dvh overflow-clip open:flex justify-end z-200"
    >
      <div
        ref={firstPanelRef}
        aria-hidden="true"
        className="pointer-events-none w-163 h-full absolute right-0 top-0"
        style={{ backgroundColor: "#07080B" }}
      />
      <div
        ref={secondPanelRef}
        aria-hidden="true"
        className="pointer-events-none w-163 h-full absolute right-0 top-0"
        style={{ backgroundColor: "#3A5DAE" }}
      />
      <div
        ref={panelRef}
        className={`background-modal-contact w-full max-w-163 h-full pt-11 pb-22 px-8 md:px-16 flex flex-col justify-between items-start relative ${
          isRouteDark ? "border-l-2 border-third-gray" : ""
        }`}
      >
        <div className="w-full flex items-center justify-between">
          <p className="text-light heading-xs">{t.contact.eyebrow}</p>
          <button
            type="button"
            onMouseEnter={(e) => sfx.playForTarget("hoverBracket", e.currentTarget)}
            onClick={() => {
              sfx.play("click");
              closeContact();
            }}
            aria-label="Close"
            className="text-light heading-xs hover-red bg-transparent p-0 group cursor-pointer"
          >
            <span className="transform-fast-transition inline-block group-hover:translate-x-[-50%]">
              [
            </span>
            X
            <span className="transform-fast-transition inline-block group-hover:translate-x-[50%]">
              {"}"}
            </span>
          </button>
        </div>

        <div className="w-full flex flex-col gap-y-8">
          <p
            id="contact-title"
            data-dialog-fade-item=""
            className="text-light heading-l font-semibold!"
          >
            {t.contact.title}
          </p>
          <form ref={formRef} onSubmit={handleSubmit} className="flex flex-col gap-y-8">
            <label htmlFor="contact-name" className="sr-only">
              Name
            </label>
            <input
              data-dialog-fade-item=""
              id="contact-name"
              type="text"
              name="name"
              required
              autoComplete="name"
              placeholder={t.contact.namePlaceholder}
              className={`contact-input ${readableMode ? "placeholder:text-light/80" : ""}`}
            />
            <label htmlFor="contact-email" className="sr-only">
              Email
            </label>
            <input
              data-dialog-fade-item=""
              id="contact-email"
              type="email"
              name="email"
              required
              autoComplete="email"
              placeholder={t.contact.emailPlaceholder}
              className={`contact-input ${readableMode ? "placeholder:text-light/80" : ""}`}
            />
            <label htmlFor="contact-message" className="sr-only">
              Message
            </label>
            <textarea
              data-dialog-fade-item=""
              id="contact-message"
              name="message"
              required
              placeholder={t.contact.messagePlaceholder}
              className={`contact-input min-h-48 lg:min-h-60.5 ${
                readableMode ? "placeholder:text-light/80" : ""
              }`}
            />
            <div data-dialog-fade-item="">
              <AppButton
                type="submit"
                label={btnLabel}
                disabled={status === "sending"}
                className="text-light border-light border bg-[rgba(105,105,105,0.69)] hover:bg-light hover:text-dark disabled:opacity-60 disabled:pointer-events-none"
              />
            </div>
            <p aria-live="polite" className="font-sans text-[1rem] min-h-5 text-light">
              {status === "success" ? t.contact.successMessage : ""}
            </p>
          </form>
        </div>

        <div
          className={`w-full flex flex-wrap items-center justify-between border-t-2 pt-6 ${
            readableMode ? "border-light" : "border-light/50"
          }`}
        >
          <p
            data-dialog-secondary-item=""
            className={`heading-xs w-full mb-6 ${
              readableMode ? "text-light" : "text-light/50"
            }`}
          >
            {t.contact.socialCta}
          </p>
          <a
            data-dialog-secondary-item=""
            href="mailto:contact@elsalaz.xyz"
            className={`readable-element font-sans text-[14px] hover-link-color-transition hover:text-light/75 ${
              readableMode ? "text-light" : "text-light/50"
            }`}
          >
            contact@elsalaz.xyz
          </a>
          <ul aria-label="Social Media" className="flex items-center gap-x-4.5">
            <li data-dialog-secondary-item="">
              <a
                href="https://www.linkedin.com/in/andres-salaz/"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="LinkedIn"
              >
                <svg
                  className={`w-7 text-light ${
                    readableMode ? "opacity-100" : "opacity-50 hover:opacity-75"
                  }`}
                  viewBox="0 0 24 24"
                  fill="currentColor"
                  aria-hidden="true"
                >
                  <path
                    fillRule="evenodd"
                    d="M20.452 20.45h-3.56v-5.57c0-1.328-.022-3.036-1.85-3.036-1.851 0-2.134 1.447-2.134 2.942v5.664H9.352V8.997h3.413v1.566h.049c.475-.9 1.636-1.85 3.367-1.85 3.605 0 4.27 2.371 4.27 5.456v6.281zM5.339 7.433a2.063 2.063 0 1 1 0-4.13 2.065 2.065 0 0 1 0 4.13zM7.12 20.45H3.558V8.997H7.12V20.45zM23 0H1a1 1 0 0 0-1 1v22a1 1 0 0 0 1 1h22a1 1 0 0 0 1-1V1a1 1 0 0 0-1-1z"
                  />
                </svg>
              </a>
            </li>
            <li data-dialog-secondary-item="">
              <a
                href="https://www.instagram.com/el.salaz/"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Instagram"
              >
                <svg
                  className={`w-7 text-light ${
                    readableMode ? "opacity-100" : "opacity-50 hover:opacity-75"
                  }`}
                  viewBox="0 0 24 24"
                  fill="currentColor"
                  aria-hidden="true"
                >
                  <path
                    fillRule="evenodd"
                    d="M12 7a5 5 0 1 0 0 10a5 5 0 0 0 0-10m-3 5a3 3 0 1 0 6 0a3 3 0 0 0-6 0"
                    clipRule="evenodd"
                  />
                  <path d="M18 5a1 1 0 1 0 0 2a1 1 0 0 0 0-2" />
                  <path
                    fillRule="evenodd"
                    d="M5 1a4 4 0 0 0-4 4v14a4 4 0 0 0 4 4h14a4 4 0 0 0 4-4V5a4 4 0 0 0-4-4zm14 2H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V5a2 2 0 0 0-2-2"
                    clipRule="evenodd"
                  />
                </svg>
              </a>
            </li>
            <li data-dialog-secondary-item="">
              <a
                href="https://x.com/DevSalaz"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="X | Twitter"
              >
                <svg
                  className={`w-7 text-light ${
                    readableMode ? "opacity-100" : "opacity-50 hover:opacity-75"
                  }`}
                  viewBox="0 0 24 24"
                  fill="currentColor"
                  aria-hidden="true"
                >
                  <path d="m.058 1 9.267 12.39L0 23.462h2.099l8.163-8.82 6.596 8.82H24l-9.788-13.087L22.892 1h-2.1l-7.517 8.122L7.2 1H.058Zm3.087 1.546h3.28l14.488 19.37h-3.28L3.145 2.547Z" />
                </svg>
              </a>
            </li>
          </ul>
        </div>
      </div>
    </dialog>
  );
}
