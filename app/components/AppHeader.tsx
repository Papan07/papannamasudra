"use client";

import React, { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import { useApp } from "../context/AppContext";
import { ensureGsap } from "../lib/gsap";
import { sfx } from "../lib/sfx";
import { HomeLogo } from "./HomeLogo";

const NAV_LINKS = [
  { href: "/work", key: "work" as const },
  { href: "/experiments", key: "experiments" as const },
  { href: "/about-me", key: "aboutMe" as const },
  { href: "/extra", key: "extra" as const },
];

const MOBILE_NAV_LINKS = [
  { href: "/", key: "home" as const },
  { href: "/work", key: "work" as const },
  { href: "/experiments", key: "experiments" as const },
  { href: "/about-me", key: "aboutMe" as const },
  { href: "/extra", key: "extra" as const },
  { href: "/faq", key: "faq" as const },
];

export function AppHeader() {
  const {
    t,
    locale,
    setLocale,
    contactOpen,
    openContact,
    mobileMenuOpen,
    setMobileMenuOpen,
    isRouteDark,
    motionTime,
    navigateTo,
  } = useApp();
  const pathname = usePathname();

  const animatedHeaderRef = useRef<HTMLElement>(null);
  const visibleRef = useRef(true);
  const lastYRef = useRef(0);

  // Sticky auto-hide on scroll down
  useEffect(() => {
    const g = ensureGsap();
    lastYRef.current = window.scrollY;
    let ticking = false;

    const setVisible = (v: boolean) => {
      if (v === visibleRef.current || !animatedHeaderRef.current) return;
      visibleRef.current = v;
      g.to(animatedHeaderRef.current, {
        yPercent: v ? 0 : -100,
        duration: motionTime(0.4),
        ease: "power2.out",
        overwrite: true,
      });
    };

    const update = () => {
      ticking = false;
      const y = window.scrollY;
      const diff = y - lastYRef.current;
      if (Math.abs(diff) < 4) return;
      setVisible(!(y > window.innerHeight * 0.5) || diff < 0);
      lastYRef.current = y;
    };

    const onScroll = () => {
      if (!ticking) {
        ticking = true;
        requestAnimationFrame(update);
      }
    };

    const headerEl = animatedHeaderRef.current;
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      if (headerEl) g.killTweensOf(headerEl);
    };
  }, [motionTime]);

  // Mobile Menu GSAP Drawer
  const firstPanelRef = useRef<HTMLDivElement>(null);
  const secondPanelRef = useRef<HTMLDivElement>(null);
  const menuContainerRef = useRef<HTMLDivElement>(null);
  const toggleBtnRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const g = ensureGsap();
    if (!firstPanelRef.current || !secondPanelRef.current || !menuContainerRef.current) return;

    if (mobileMenuOpen) {
      const fadeItems = menuContainerRef.current.querySelectorAll("[data-menu-fade-item]");
      const secItems = menuContainerRef.current.querySelectorAll("[data-menu-secondary-item]");
      const tl = g
        .timeline()
        .fromTo(
          firstPanelRef.current,
          { xPercent: 0 },
          { xPercent: -100, duration: motionTime(0.575), ease: "stripes" }
        )
        .fromTo(
          secondPanelRef.current,
          { xPercent: 0 },
          { xPercent: -100, duration: motionTime(0.575), ease: "stripes" },
          `<${motionTime(0.12)}`
        )
        .fromTo(
          menuContainerRef.current,
          { xPercent: 0 },
          { xPercent: -100, duration: motionTime(0.575), ease: "stripes" },
          `<${motionTime(0.12)}`
        );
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
      return () => {
        tl.kill();
      };
    } else {
      const tl = g
        .timeline()
        .to(menuContainerRef.current, { xPercent: 0, duration: motionTime(0.5), ease: "stripes" }, 0)
        .to(firstPanelRef.current, { xPercent: 0, duration: motionTime(0.5), ease: "stripes" }, 0)
        .to(secondPanelRef.current, { xPercent: 0, duration: motionTime(0.5), ease: "stripes" }, 0);
      return () => {
        tl.kill();
      };
    }
  }, [mobileMenuOpen, motionTime]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape" && mobileMenuOpen) {
        setMobileMenuOpen(false);
        toggleBtnRef.current?.focus();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [mobileMenuOpen, setMobileMenuOpen]);

  return (
    <>
      {/* Desktop Sticky Header */}
      <div className="sticky top-0 z-100 w-full pointer-events-none">
        <header
          ref={animatedHeaderRef}
          className={`pointer-events-auto hidden w-full px-x-site lg:flex justify-center items-center md:h-21 lg:h-26 ${
            isRouteDark ? "bg-dark lg:bg-transparent text-third-gray" : "bg-light"
          }`}
          aria-label="Main Header"
        >
          <div className="container h-full flex items-center justify-between">
            <HomeLogo className="md:w-13 lg:w-13.25" />
            <nav className="hidden lg:block" aria-label="Main Navigation">
              <ul className="flex items-center gap-x-16">
                {NAV_LINKS.map((item) => {
                  const active = pathname === item.href || pathname.startsWith(`${item.href}/`);
                  return (
                    <li key={item.href}>
                      <a
                        href={item.href}
                        onClick={(e) => {
                          e.preventDefault();
                          sfx.play("click");
                          navigateTo(item.href);
                        }}
                        onMouseEnter={(e) => sfx.playForTarget("hover", e.currentTarget)}
                        className={`heading-xs hover-red ${active ? "text-red-accent" : ""}`}
                      >
                        {t.nav[item.key]}
                      </a>
                    </li>
                  );
                })}
              </ul>
            </nav>
            <button
              type="button"
              aria-haspopup="dialog"
              aria-expanded={contactOpen}
              onClick={() => {
                sfx.play("click");
                openContact();
              }}
              onMouseEnter={(e) => sfx.playForTarget("hover", e.currentTarget)}
              className={`hidden lg:block heading-xs text-light px-4 py-3 hover-dark-btn btn-bounce cursor-pointer ${
                isRouteDark ? "bg-blue-gray" : "bg-dark"
              }`}
            >
              <span className="btn-bounce-text">{t.nav.contact}</span>
            </button>
          </div>
        </header>
      </div>

      {/* Mobile Header */}
      <header
        className={`lg:hidden sticky top-0 left-0 z-100 w-full px-x-site flex justify-center items-center h-21 overflow-clip ${
          mobileMenuOpen ? "bg-transparent" : isRouteDark ? "bg-dark lg:bg-transparent" : "bg-light"
        } ${isRouteDark ? "text-third-gray" : ""}`}
        aria-label="Main Header (Mobile)"
      >
        <div className="container h-full flex items-center justify-between">
          <HomeLogo className="relative z-150 w-12 md:w-13 lg:w-13.25" isLight={mobileMenuOpen} />
          <button
            ref={toggleBtnRef}
            type="button"
            onClick={() => {
              sfx.play("click");
              setMobileMenuOpen(!mobileMenuOpen);
            }}
            aria-expanded={mobileMenuOpen}
            aria-controls="mobile-menu"
            aria-label={mobileMenuOpen ? "Close Mobile Menu" : "Open Mobile Menu"}
            className={`relative z-150 lg:hidden display-xs text-with-brackets cursor-pointer ${
              isRouteDark || mobileMenuOpen ? "text-light" : "text-dark"
            }`}
          >
            <span aria-hidden="true">{mobileMenuOpen ? "X" : t.nav.menu}</span>
          </button>
        </div>

        {/* Slide Panels */}
        <div
          ref={firstPanelRef}
          aria-hidden="true"
          className="pointer-events-none w-full h-screen fixed right-0 top-0 z-120 translate-x-full"
          style={{ backgroundColor: "#07080B" }}
        />
        <div
          ref={secondPanelRef}
          aria-hidden="true"
          className="pointer-events-none w-full h-screen fixed right-0 top-0 z-120 translate-x-full"
          style={{ backgroundColor: "#3A5DAE" }}
        />
        <div
          id="mobile-menu"
          ref={menuContainerRef}
          inert={!mobileMenuOpen}
          className="lg:hidden fixed top-0 left-0 z-120 w-full h-lvh bg-transparent text-light translate-x-full"
        >
          <div className="relative w-full h-full">
            <svg
              className="w-full h-full absolute inset-0"
              width="100%"
              aria-hidden="true"
              focusable="false"
              viewBox="0 0 1280 852"
              preserveAspectRatio="xMidYMid slice"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
            >
              <rect width="1280" height="852" fill="url(#paint0_radial_header_mobile)" />
              <rect width="1280" height="852" fill="url(#pattern0_header_mobile)" fillOpacity="0.13" />
              <defs>
                <radialGradient
                  id="paint0_radial_header_mobile"
                  cx="0"
                  cy="0"
                  r="1"
                  gradientUnits="userSpaceOnUse"
                  gradientTransform="translate(640 12.78) rotate(-90) scale(839.22 1260.8)"
                >
                  <stop stopColor="#090909" />
                  <stop offset="1" stopColor="#2F2F2F" />
                </radialGradient>
                <pattern
                  id="pattern0_header_mobile"
                  patternUnits="userSpaceOnUse"
                  patternTransform="matrix(16.8 0 0 16.8 638 424)"
                  preserveAspectRatio="none"
                  viewBox="0 0 33.6 33.6"
                  width="1"
                  height="1"
                >
                  <rect width="8" height="8" fill="black" />
                </pattern>
              </defs>
            </svg>

            <div className="relative h-dvh overflow-y-auto px-x-site pt-29 pb-8 flex flex-col">
              <p data-menu-fade-item="" className="display-xs text-with-brackets mb-8">
                {t.nav.exploreLabel}
              </p>
              <nav aria-label="Mobile Menu">
                <ul className="flex flex-col gap-y-8 list-none">
                  {MOBILE_NAV_LINKS.map((item) => {
                    const active = item.href === "/" ? pathname === "/" : pathname.startsWith(item.href);
                    return (
                      <li key={item.href} data-menu-fade-item="">
                        <a
                          href={item.href}
                          onClick={(e) => {
                            e.preventDefault();
                            sfx.play("click");
                            setMobileMenuOpen(false);
                            navigateTo(item.href);
                          }}
                          className={`display-m ${active ? "text-red-accent" : ""}`}
                        >
                          {active && (
                            <span className="w-4 mr-2 -mb-1 inline-block text-red-accent">
                              <svg width="100%" viewBox="0 0 16 24" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
                                <path d="M8 0H0L0 8H8L8 0Z" fill="currentColor" />
                                <path d="M16 8L8 8L8 16H16V8Z" fill="currentColor" />
                                <path d="M8 16L0 16L0 24H8L8 16Z" fill="currentColor" />
                              </svg>
                            </span>
                          )}
                          {t.nav[item.key]}
                        </a>
                      </li>
                    );
                  })}
                </ul>
              </nav>

              <p data-menu-fade-item="" className="display-m mt-8 md:mt-16">
                {t.nav.languageLabel}
              </p>
              <ul className="mt-4 md:mt-8 mb-4 md:mb-0 flex gap-y-4 gap-x-4" aria-label="Languages list">
                <li data-menu-fade-item="" className="display-xs">
                  <button
                    type="button"
                    onClick={() => setLocale("en")}
                    className={`block border p-2 cursor-pointer ${
                      locale === "en" ? "text-red-accent border-red-accent" : "text-light border-light"
                    }`}
                  >
                    English
                  </button>
                </li>
                <li data-menu-fade-item="" className="display-xs">
                  <button
                    type="button"
                    onClick={() => setLocale("es")}
                    className={`block border p-2 cursor-pointer ${
                      locale === "es" ? "text-red-accent border-red-accent" : "text-light border-light"
                    }`}
                  >
                    Español
                  </button>
                </li>
              </ul>

              <div className="text-[#ACACAC] mt-auto">
                <p data-menu-secondary-item="" className="mobile-body mb-4 md:mb-7">
                  {t.nav.descriptionLabel}
                </p>
                <div className="border-t border-light py-4 md:py-7 flex items-center justify-between">
                  <a data-menu-secondary-item="" href="mailto:contact@elsalaz.xyz" className="readable-element mobile-body">
                    contact@elsalaz.xyz
                  </a>
                  <ul className="flex items-center gap-x-4.5" aria-label="Social Media">
                    <li data-menu-secondary-item="">
                      <a href="https://www.linkedin.com/in/andres-salaz/" target="_blank" rel="noopener noreferrer" aria-label="LinkedIn">
                        <svg className="w-7" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                          <path fillRule="evenodd" d="M20.452 20.45h-3.56v-5.57c0-1.328-.022-3.036-1.85-3.036-1.851 0-2.134 1.447-2.134 2.942v5.664H9.352V8.997h3.413v1.566h.049c.475-.9 1.636-1.85 3.367-1.85 3.605 0 4.27 2.371 4.27 5.456v6.281zM5.339 7.433a2.063 2.063 0 1 1 0-4.13 2.065 2.065 0 0 1 0 4.13zM7.12 20.45H3.558V8.997H7.12V20.45zM23 0H1a1 1 0 0 0-1 1v22a1 1 0 0 0 1 1h22a1 1 0 0 0 1-1V1a1 1 0 0 0-1-1z" />
                        </svg>
                      </a>
                    </li>
                    <li data-menu-secondary-item="">
                      <a href="https://www.instagram.com/el.salaz/" target="_blank" rel="noopener noreferrer" aria-label="Instagram">
                        <svg className="w-7" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                          <path fillRule="evenodd" d="M12 7a5 5 0 1 0 0 10a5 5 0 0 0 0-10m-3 5a3 3 0 1 0 6 0a3 3 0 0 0-6 0" clipRule="evenodd" />
                          <path d="M18 5a1 1 0 1 0 0 2a1 1 0 0 0 0-2" />
                          <path fillRule="evenodd" d="M5 1a4 4 0 0 0-4 4v14a4 4 0 0 0 4 4h14a4 4 0 0 0 4-4V5a4 4 0 0 0-4-4zm14 2H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V5a2 2 0 0 0-2-2" clipRule="evenodd" />
                        </svg>
                      </a>
                    </li>
                    <li data-menu-secondary-item="">
                      <a href="https://x.com/DevSalaz" target="_blank" rel="noopener noreferrer" aria-label="X | Twitter">
                        <svg className="w-7" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                          <path d="m.058 1 9.267 12.39L0 23.462h2.099l8.163-8.82 6.596 8.82H24l-9.788-13.087L22.892 1h-2.1l-7.517 8.122L7.2 1H.058Zm3.087 1.546h3.28l14.488 19.37h-3.28L3.145 2.547Z" />
                        </svg>
                      </a>
                    </li>
                  </ul>
                </div>
              </div>
            </div>
          </div>
        </div>
      </header>
    </>
  );
}
