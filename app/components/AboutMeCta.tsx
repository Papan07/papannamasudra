"use client";

import React, { useEffect, useRef, useSyncExternalStore } from "react";
import { Swiper, SwiperSlide } from "swiper/react";
import { Autoplay, EffectFade } from "swiper/modules";
import type { Swiper as SwiperType } from "swiper";
import { ABOUT_ITEMS } from "../data/portfolio";
import { TOP_DIAGONAL_PATHS, BOTTOM_DIAGONAL_PATHS } from "../data/diagonalPaths";
import { useApp } from "../context/AppContext";
import { ensureGsap } from "../lib/gsap";
import { sfx } from "../lib/sfx";
import { AppButton } from "./AppButton";
import { Icon3D } from "./Icon3D";

function PatternDiagonalBackground() {
  const { reducedMotion, motionTime } = useApp();
  const sectionRef = useRef<HTMLDivElement>(null);
  const topRef = useRef<SVGSVGElement>(null);
  const botRef = useRef<SVGSVGElement>(null);

  useEffect(() => {
    if (reducedMotion || !sectionRef.current || !topRef.current || !botRef.current) return;
    const g = ensureGsap();
    const topStripes = Array.from(topRef.current.querySelectorAll<SVGPathElement>("[data-stripe]"));
    const botStripes = Array.from(botRef.current.querySelectorAll<SVGPathElement>("[data-stripe]"));
    if (!topStripes.length || !botStripes.length) return;

    const topHeights = topStripes.map((s) => s.getBBox().height);
    const botHeights = botStripes.map((s) => s.getBBox().height);

    g.set(topStripes, { y: (i: number) => -(topHeights[i] ?? 0) });
    g.set(botStripes, { y: (i: number) => -(botHeights[i] ?? 0) });

    const tl = g.timeline({
      scrollTrigger: { trigger: sectionRef.current, start: "25% 50%", once: true },
    });
    tl.to(topStripes, {
      y: 0,
      duration: motionTime(0.55),
      ease: "fade",
      stagger: { amount: motionTime(0.75) },
    }).to(
      botStripes,
      {
        y: 0,
        duration: motionTime(0.55),
        ease: "fade",
        stagger: { amount: motionTime(0.75) },
      },
      `-=${motionTime(1)}`
    );

    return () => {
      tl.kill();
    };
  }, [reducedMotion, motionTime]);

  return (
    <div
      ref={sectionRef}
      className="diagonal-background-dots absolute top-0 left-0 w-full h-full pointer-events-none overflow-clip"
      style={{ color: "#3A5DAE" }}
      aria-hidden="true"
    >
      <svg
        ref={topRef}
        className="pattern-right-top"
        aria-hidden="true"
        focusable="false"
        width="100%"
        xmlns="http://www.w3.org/2000/svg"
        viewBox="0 0 2478 913"
        fill="none"
      >
        {TOP_DIAGONAL_PATHS.map((d, i) => (
          <path key={`top-${i}`} data-stripe="" d={d} fill="currentColor" />
        ))}
      </svg>
      <svg
        ref={botRef}
        className="pattern-left-bottom"
        aria-hidden="true"
        focusable="false"
        width="100%"
        xmlns="http://www.w3.org/2000/svg"
        viewBox="0 0 2436 749"
        fill="none"
      >
        {BOTTOM_DIAGONAL_PATHS.map((d, i) => (
          <path key={`bot-${i}`} data-stripe="" d={d} fill="currentColor" />
        ))}
      </svg>
    </div>
  );
}

const subscribeEmpty = () => () => {};
const useIsClient = () => useSyncExternalStore(subscribeEmpty, () => true, () => false);

export function AboutMeCta() {
  const isClient = useIsClient();
  const { t } = useApp();
  const swiperRef = useRef<SwiperType | null>(null);

  return (
    <section
      className="relative py-16 md:py-30 lg:py-40 px-x-site flex justify-center"
      aria-labelledby="about-title"
    >
      <PatternDiagonalBackground />

      <div className="relative w-full max-w-290 flex flex-col lg:flex-row justify-between items-center">
        {/* Left Info */}
        <div className="w-full lg:w-125 h-fit">
          <div className="lg:w-fit flex justify-start md:justify-center">
            <Icon3D
              icon="gearHearth"
              scale={1.35}
              borderColor="rgba(203, 208, 216, 0.50)"
              baseColor="#F9423A"
              linesColor="#ffffff"
              borderDetailsColor="#ffffff"
              linesHoverColor="#3A5DAE"
              label="3D Cube Rotating Icon"
            />
          </div>
          <h2
            id="about-title"
            className="display-xs text-left md:text-center lg:text-left lg:heading-lead text-light mt-8 lg:mt-10"
          >
            {t.about.title}
          </h2>
          <p className="display-l lg:heading-about text-left md:text-center lg:text-left text-light mt-8 lg:mt-10 text-balance mb-8 lg:mb-0">
            {t.about.subtitle}
          </p>
          <p className="hidden lg:block text-body text-light mt-10">{t.about.description}</p>
          <AppButton
            label={t.about.cta}
            to="/about-me"
            className="border-light border text-light mt-10 hidden lg:block hover:bg-light hover:text-dark"
          />
        </div>

        {/* Right Skill Card */}
        <div className="relative w-full md:w-114 lg:w-122 h-auto bg-light drop-shadow-[0_28.78px_8.527px_rgba(0,0,0,0.11)]">
          <div className="h-16 lg:h-27 flex flex-col items-center justify-center gap-y-1">
            <p className="display-m lg:heading-about-country-name mb-1">{t.about.skillsLabel}</p>
          </div>
          <div className="h-3 lg:h-4 bg-blue" aria-hidden="true" />

          {isClient ? (
            <Swiper
              onSwiper={(sw) => {
                swiperRef.current = sw;
              }}
              className="h-auto relative"
              wrapperTag="ul"
              modules={[EffectFade, Autoplay]}
              effect="fade"
              spaceBetween={0}
              slidesPerView={1}
              speed={300}
              allowTouchMove={false}
              loop
              autoplay={{ delay: 8000, disableOnInteraction: false, pauseOnMouseEnter: true }}
            >
              {ABOUT_ITEMS.map((item) => (
                <SwiperSlide key={item.title} tag="li">
                  <div className="bg-[#FC5461] h-82 md:h-104 lg:h-112 py-4 lg:py-5 flex flex-col items-center justify-between">
                    <h3 className="display-l lg:heading-about-item-title text-dark">{item.title}</h3>
                    <img
                      className="block lg:max-w-none max-h-50 md:max-h-62 lg:max-h-70 object-contain w-[calc(var(--img-w)*0.8)] lg:w-(--img-w)"
                      style={{ "--img-w": `${item.imageMaxWidth}rem` } as React.CSSProperties}
                      src={item.image.src}
                      alt={item.image.alt}
                      loading="lazy"
                    />
                    <div className="w-full flex items-center justify-center" aria-hidden="true">
                      {Array.from({ length: 5 }, (_, i) => (
                        <svg
                          key={i}
                          className={`w-9.5 lg:w-15 ${
                            i + 1 <= item.stars ? "text-blue" : "text-[#CE4A56]"
                          }`}
                          focusable="false"
                          width="100%"
                          viewBox="0 0 59 56"
                          fill="none"
                          xmlns="http://www.w3.org/2000/svg"
                        >
                          <path
                            d="M29.0952 0L35.9636 21.1388H58.1902L40.2085 34.2032L47.0769 55.342L29.0952 42.2775L11.1135 55.342L17.9819 34.2032L0.00022316 21.1388H22.2268L29.0952 0Z"
                            fill="currentColor"
                          />
                        </svg>
                      ))}
                    </div>
                    <p className="sr-only">{item.stars} of 5 stars</p>
                  </div>
                  <div className="h-3 lg:h-4 bg-blue" aria-hidden="true" />
                  <div className="h-16 lg:h-27 bg-light flex flex-col items-center justify-center gap-y-4">
                    <p className="display-l lg:heading-about-item-title text-dark">{item.subtitle}</p>
                  </div>
                </SwiperSlide>
              ))}
            </Swiper>
          ) : (
            <div className="bg-[#FC5461] h-82 md:h-104 lg:h-112" />
          )}

          <button
            type="button"
            onClick={() => {
              sfx.play("clickSoft");
              swiperRef.current?.slidePrev();
            }}
            className="absolute z-10 h-fit top-0 bottom-0 my-auto left-4 lg:left-5 text-dark cursor-pointer hover:text-light transition-colors"
            aria-label="Previous Slide"
          >
            <svg className="w-6.5 lg:w-8" aria-hidden="true" focusable="false" width="100%" viewBox="0 0 26 30" fill="none">
              <path d="M-7.45495e-07 14.7703L25.5824 0.000233486L25.5824 29.5403L-7.45495e-07 14.7703Z" fill="currentColor" />
            </svg>
          </button>
          <button
            type="button"
            onClick={() => {
              sfx.play("clickSoft");
              swiperRef.current?.slideNext();
            }}
            className="absolute z-10 top-0 bottom-0 my-auto right-4 lg:right-5 text-dark cursor-pointer hover:text-light transition-colors"
            aria-label="Next Slide"
          >
            <svg className="w-6.5 lg:w-8" aria-hidden="true" focusable="false" width="100%" viewBox="0 0 26 30" fill="none">
              <path d="M25.582 14.7703L-0.000383893 0.000233486L-0.000385185 29.5403L25.582 14.7703Z" fill="currentColor" />
            </svg>
          </button>
        </div>

        {/* Mobile Footer CTA */}
        <div className="lg:hidden w-full flex flex-col items-center mt-8">
          <p className="mobile-body text-light text-left md:text-center max-w-150 mt-8 md:mt-4">
            {t.about.description}
          </p>
          <AppButton
            label={t.about.cta}
            to="/about-me"
            className="w-full md:w-fit text-center border-light border text-light mt-10 block"
          />
        </div>
      </div>
    </section>
  );
}
