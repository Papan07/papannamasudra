"use client";

import React, { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { EXPERIMENTS } from "../data/portfolio";
import { useApp } from "../context/AppContext";
import { ensureGsap } from "../lib/gsap";
import { sfx } from "../lib/sfx";
import { AppButton } from "./AppButton";

const PLANE_HEIGHT = 1.5;
const PLANE_WIDTH = (7 / 5) * PLANE_HEIGHT;

function positionPlane(target: THREE.Vector3, offset: number) {
  const abs = Math.abs(offset);
  const clamped = Math.min(abs, 1);
  const eased = (6 * clamped) / (6 + 5 * (1 - clamped));
  const xy = eased * Math.sign(offset) * 3.5;
  const z = -(eased * 5 + Math.max(abs - 1, 0));
  target.set(xy, xy, z);
}

interface PlaneEntry {
  index: number;
  mesh: THREE.Mesh;
  material: THREE.ShaderMaterial;
  video: HTMLVideoElement;
  videoTex: THREE.VideoTexture;
  imgTex: THREE.Texture;
  waveAmplitude: { value: number };
  revealProgress: { value: number };
}

export function ExperimentsCta() {
  const { t, readableMode, motionTime, navigateTo } = useApp();
  const [activeIndex, setActiveIndex] = useState(0);
  const [displayIndex, setDisplayIndex] = useState(0);

  const sectionRef = useRef<HTMLElement>(null);
  const canvasHostRef = useRef<HTMLDivElement>(null);
  const activeIndexRef = useRef(0);
  const progressObjRef = useRef({ value: 0 });
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
  const quickProgressRef = useRef<((v: number) => void) | null>(null);
  const quickCamXRef = useRef<((v: number) => void) | null>(null);
  const quickCamYRef = useRef<((v: number) => void) | null>(null);

  useEffect(() => {
    activeIndexRef.current = activeIndex;
    quickProgressRef.current?.(activeIndex);
  }, [activeIndex]);

  useEffect(() => {
    const g = ensureGsap();
    const section = sectionRef.current;
    if (!section) return;

    quickProgressRef.current = g.quickTo(progressObjRef.current, "value", {
      duration: motionTime(0.4),
      ease: "power3.out",
      onUpdate: () => {
        const rounded = Math.round(progressObjRef.current.value);
        setDisplayIndex(rounded);
      },
    });

    const onMouseMove = (e: MouseEvent) => {
      const nx = (e.clientX / window.innerWidth - 0.5) * 2;
      const ny = (e.clientY / window.innerHeight - 0.5) * 2;
      const cam = cameraRef.current;
      if (cam && !quickCamXRef.current) {
        quickCamXRef.current = g.quickTo(cam.position, "x", {
          duration: motionTime(0.6),
          ease: "power3.out",
        });
        quickCamYRef.current = g.quickTo(cam.position, "y", {
          duration: motionTime(0.6),
          ease: "power3.out",
        });
      }
      quickCamXRef.current?.(nx * 0.05);
      quickCamYRef.current?.(-ny * 0.05);
    };

    section.addEventListener("mousemove", onMouseMove);
    return () => {
      section.removeEventListener("mousemove", onMouseMove);
      quickCamXRef.current = null;
      quickCamYRef.current = null;
    };
  }, [motionTime]);

  useEffect(() => {
    const host = canvasHostRef.current;
    if (!host) return;
    const g = ensureGsap();

    let isVisible = true;
    const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.toneMapping = THREE.NoToneMapping;
    renderer.setClearAlpha(0);

    const w0 = host.clientWidth || 1200;
    const h0 = host.clientHeight || 800;
    renderer.setSize(w0, h0);
    renderer.domElement.style.width = "100%";
    renderer.domElement.style.height = "100%";
    host.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(40, w0 / h0, 0.1, 100);
    camera.position.set(0, 0, 6);
    camera.lookAt(0, 0, 0);
    cameraRef.current = camera;

    const group = new THREE.Group();
    scene.add(group);

    const texLoader = new THREE.TextureLoader();
    const planeEntries: PlaneEntry[] = EXPERIMENTS.map((exp, index) => {
      const geo = new THREE.PlaneGeometry(PLANE_WIDTH, PLANE_HEIGHT, 60, 60);
      const imgTex = texLoader.load(exp.thumbnailUrl);
      imgTex.colorSpace = THREE.SRGBColorSpace;

      const video = document.createElement("video");
      video.src = exp.videoUrl;
      video.crossOrigin = "anonymous";
      video.loop = true;
      video.muted = true;
      video.playsInline = true;
      video.preload = "auto";

      const videoTex = new THREE.VideoTexture(video);
      videoTex.colorSpace = THREE.SRGBColorSpace;

      const waveAmplitude = { value: 0 };
      const revealProgress = { value: 0 };

      const material = new THREE.ShaderMaterial({
        uniforms: {
          uImg: { value: imgTex },
          uVid: { value: videoTex },
          uWaveAmp: { value: 0 },
          uReveal: { value: 0 },
          uMouse: { value: new THREE.Vector2(0.5, 0.5) },
          uTime: { value: 0 },
          uAspect: { value: PLANE_WIDTH / PLANE_HEIGHT },
        },
        vertexShader: `
          uniform float uWaveAmp;
          uniform vec2 uMouse;
          uniform float uTime;
          uniform float uAspect;
          varying vec2 vUv;
          varying float vHighlight;
          void main() {
            vUv = uv;
            vec2 diff = (uv - uMouse) * vec2(uAspect, 1.0);
            float dist = length(diff);
            float falloff = 1.0 - smoothstep(0.0, 0.65, dist);
            float wave = sin(dist * 35.0 - uTime * 6.0);
            vec3 pos = position + vec3(0.0, 0.0, wave * falloff * uWaveAmp * 0.1);
            vHighlight = falloff * uWaveAmp;
            gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
          }
        `,
        fragmentShader: `
          uniform sampler2D uImg;
          uniform sampler2D uVid;
          uniform float uReveal;
          varying vec2 vUv;
          varying float vHighlight;
          void main() {
            float diag = (vUv.x + vUv.y) * 0.5;
            float edge = mix(1.15, -0.15, uReveal);
            float t = smoothstep(edge - 0.15, edge + 0.15, diag);
            vec3 cImg = texture2D(uImg, vUv).rgb;
            vec3 cVid = texture2D(uVid, vUv).rgb;
            float seam = t * (1.0 - t) * 3.0;
            vec3 mixed = mix(mix(cImg, cVid, t), vec3(1.0), seam * 0.2);
            vec3 finalCol = mix(mixed, mixed * 1.2, vHighlight);
            gl_FragColor = vec4(finalCol, 1.0);
          }
        `,
        toneMapped: false,
      });

      const mesh = new THREE.Mesh(geo, material);
      positionPlane(mesh.position, index);
      group.add(mesh);

      return { index, mesh, material, video, videoTex, imgTex, waveAmplitude, revealProgress };
    });

    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2();
    let hoveredEntry: PlaneEntry | null = null;

    const enterEntry = (entry: PlaneEntry, uv?: THREE.Vector2) => {
      hoveredEntry = entry;
      renderer.domElement.style.cursor = "pointer";
      if (uv) entry.material.uniforms.uMouse.value.copy(uv);
      entry.video.play().catch(() => {});
      g.to(entry.waveAmplitude, {
        value: 1,
        duration: motionTime(0.5),
        ease: "power2.out",
        overwrite: true,
        onUpdate: () => {
          entry.material.uniforms.uWaveAmp.value = entry.waveAmplitude.value;
        },
      });
      g.to(entry.revealProgress, {
        value: 1,
        duration: motionTime(0.45),
        ease: "power2.out",
        overwrite: true,
        onUpdate: () => {
          entry.material.uniforms.uReveal.value = entry.revealProgress.value;
        },
      });
    };

    const leaveEntry = (entry: PlaneEntry) => {
      if (hoveredEntry === entry) hoveredEntry = null;
      renderer.domElement.style.cursor = "default";
      g.to(entry.waveAmplitude, {
        value: 0,
        duration: motionTime(0.5),
        ease: "power2.in",
        overwrite: true,
        onUpdate: () => {
          entry.material.uniforms.uWaveAmp.value = entry.waveAmplitude.value;
        },
      });
      g.to(entry.revealProgress, {
        value: 0,
        duration: motionTime(0.45),
        ease: "power2.out",
        overwrite: true,
        onUpdate: () => {
          entry.material.uniforms.uReveal.value = entry.revealProgress.value;
        },
        onComplete: () => entry.video.pause(),
      });
    };

    const hitActive = (e: MouseEvent) => {
      const rect = renderer.domElement.getBoundingClientRect();
      pointer.set(
        ((e.clientX - rect.left) / rect.width) * 2 - 1,
        -((e.clientY - rect.top) / rect.height) * 2 + 1
      );
      raycaster.setFromCamera(pointer, camera);
      const activeEntry = planeEntries[activeIndexRef.current];
      if (!activeEntry) return null;
      const hits = raycaster.intersectObject(activeEntry.mesh, false);
      return hits.length ? { entry: activeEntry, uv: hits[0].uv } : null;
    };

    const onPointerMove = (e: MouseEvent) => {
      const hit = hitActive(e);
      if (hit) {
        if (hoveredEntry !== hit.entry) {
          if (hoveredEntry) leaveEntry(hoveredEntry);
          enterEntry(hit.entry, hit.uv);
        } else if (hit.uv) {
          hit.entry.material.uniforms.uMouse.value.copy(hit.uv);
        }
      } else if (hoveredEntry) {
        leaveEntry(hoveredEntry);
      }
    };

    const onClick = (e: MouseEvent) => {
      const hit = hitActive(e);
      if (hit) {
        sfx.play("clickSpecial");
        const exp = EXPERIMENTS[hit.entry.index];
        navigateTo(`/experiments?experiment=${encodeURIComponent(exp.experiment)}`);
      }
    };

    renderer.domElement.addEventListener("mousemove", onPointerMove);
    renderer.domElement.addEventListener("mouseleave", () => {
      if (hoveredEntry) leaveEntry(hoveredEntry);
    });
    renderer.domElement.addEventListener("click", onClick);

    const io = new IntersectionObserver(
      (entries) => {
        isVisible = entries[0]?.isIntersecting ?? true;
      },
      { threshold: 0.05 }
    );
    io.observe(host);

    const onResize = () => {
      if (!host) return;
      const w = host.clientWidth || 1200;
      const h = host.clientHeight || 800;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener("resize", onResize);

    const start = performance.now();
    let rafId = 0;
    const renderLoop = (now: number) => {
      rafId = requestAnimationFrame(renderLoop);
      if (!isVisible) return;
      const elapsed = (now - start) / 1000;
      const prog = progressObjRef.current.value;
      planeEntries.forEach((p, idx) => {
        positionPlane(p.mesh.position, idx - prog);
        p.material.uniforms.uTime.value = elapsed;
      });
      renderer.render(scene, camera);
    };
    rafId = requestAnimationFrame(renderLoop);

    return () => {
      cancelAnimationFrame(rafId);
      io.disconnect();
      window.removeEventListener("resize", onResize);
      renderer.domElement.removeEventListener("mousemove", onPointerMove);
      renderer.domElement.removeEventListener("click", onClick);
      cameraRef.current = null;
      planeEntries.forEach((p) => {
        p.mesh.geometry.dispose();
        p.material.dispose();
        p.imgTex.dispose();
        p.videoTex.dispose();
        p.video.pause();
        p.video.removeAttribute("src");
        p.video.load();
      });
      renderer.dispose();
      renderer.domElement.remove();
    };
  }, [motionTime, navigateTo]);

  const currentExp = EXPERIMENTS[displayIndex] ?? EXPERIMENTS[0];
  const bracketFill = readableMode ? "#F1F3F5" : "#393B3D";

  return (
    <section
      ref={sectionRef}
      aria-labelledby="experiments-cta-title"
      className="relative text-light overflow-x-clip"
    >
      <div className="relative h-auto lg:h-screen lg:max-h-[calc(var(--size-container)*0.5625)] overflow-clip px-x-site py-10 md:py-20 lg:px-0 lg:py-0">
        {/* Radial Dark & Checkered SVG Background */}
        <svg
          className="absolute top-0 left-0 w-full h-full lg:h-auto pointer-events-none"
          width="100%"
          focusable="false"
          aria-hidden="true"
          viewBox="0 0 1920 1400"
          preserveAspectRatio="xMidYMid slice"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <rect width="1920" height="1400" fill="url(#paint0_radial_697_12836)" />
          <rect width="1920" height="1400" fill="url(#pattern0_697_12836)" fillOpacity="0.13" />
          <defs>
            <radialGradient
              id="paint0_radial_697_12836"
              cx="0"
              cy="0"
              r="1"
              gradientUnits="userSpaceOnUse"
              gradientTransform="translate(960) rotate(-90) scale(1228 2279.63)"
            >
              <stop />
              <stop offset="1" stopColor="#252525" />
            </radialGradient>
            <pattern
              id="pattern0_697_12836"
              patternUnits="userSpaceOnUse"
              patternTransform="matrix(16.8 0 0 16.8 958 698)"
              preserveAspectRatio="none"
              viewBox="0 0 33.6 33.6"
              width="1"
              height="1"
            >
              <rect width="8" height="8" fill="black" />
            </pattern>
          </defs>
        </svg>

        {/* Center Circle */}
        <svg
          className="hidden lg:block w-120 h-auto absolute top-0 right-0 bottom-0 left-0 m-auto pointer-events-none"
          width="100%"
          focusable="false"
          aria-hidden="true"
          viewBox="0 0 662 662"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <circle cx="331" cy="331" r="330.5" stroke={bracketFill} />
        </svg>

        {/* Desktop Overlay UI */}
        <div className="hidden relative z-10 h-auto lg:h-full px-x-site py-20 lg:py-29 lg:flex items-center justify-center pointer-events-none">
          <div className="relative w-full container min-h-180 h-[85vh] max-h-[calc(var(--size-container)*0.5625*0.85)]">
            {/* 4 Corner Brackets */}
            <svg className="hidden lg:block absolute top-0 left-0 w-15.5" viewBox="0 0 62 62" fill="none" aria-hidden="true">
              <path fillRule="evenodd" clipRule="evenodd" d="M61.5 1H35.9941C35.9309 5.4916 35.018 9.93204 33.2979 14.085C31.5138 18.392 28.899 22.3061 25.6025 25.6025C22.3061 28.899 18.392 31.5138 14.085 33.2979C9.93204 35.018 5.4916 35.9299 1 35.9932V62H0V0H61.5V1ZM1 34.9941C5.36023 34.9309 9.67059 34.0439 13.7021 32.374C17.8879 30.6402 21.6919 28.0991 24.8955 24.8955C28.0991 21.6919 30.6402 17.8879 32.374 13.7021C34.0439 9.67059 34.9309 5.36023 34.9941 1H1V34.9941Z" fill={bracketFill} />
            </svg>
            <svg className="hidden lg:block absolute bottom-0 left-0 w-15.5" viewBox="0 0 62 62" fill="none" aria-hidden="true">
              <path fillRule="evenodd" clipRule="evenodd" d="M61.5 61H35.9941C35.9309 56.5084 35.018 52.068 33.2979 47.915C31.5138 43.608 28.899 39.6939 25.6025 36.3975C22.3061 33.101 18.392 30.4862 14.085 28.7021C9.93204 26.982 5.4916 26.0701 1 26.0068V0H0V62H61.5V61ZM1 27.0059C5.36023 27.0691 9.67059 27.9561 13.7021 29.626C17.8879 31.3598 21.6919 33.9009 24.8955 37.1045C28.0991 40.3081 30.6402 44.1121 32.374 48.2979C34.0439 52.3294 34.9309 56.6398 34.9941 61H1V27.0059Z" fill={bracketFill} />
            </svg>
            <svg className="hidden lg:block absolute top-0 right-0 w-15.5" viewBox="0 0 62 62" fill="none" aria-hidden="true">
              <path fillRule="evenodd" clipRule="evenodd" d="M0 1H25.5059C25.5691 5.4916 26.482 9.93204 28.2021 14.085C29.9862 18.392 32.601 22.3061 35.8975 25.6025C39.1939 28.899 43.108 31.5138 47.415 33.2979C51.568 35.018 56.0084 35.9299 60.5 35.9932V62H61.5V0H0V1ZM60.5 34.9941C56.1398 34.9309 51.8294 34.0439 47.7979 32.374C43.6121 30.6402 39.8081 28.0991 36.6045 24.8955C33.4009 21.6919 30.8598 17.8879 29.126 13.7021C27.4561 9.67059 26.5691 5.36023 26.5059 1H60.5V34.9941Z" fill={bracketFill} />
            </svg>
            <svg className="hidden lg:block absolute bottom-0 right-0 w-15.5" viewBox="0 0 62 62" fill="none" aria-hidden="true">
              <path fillRule="evenodd" clipRule="evenodd" d="M0 61H25.5059C25.5691 56.5084 26.482 52.068 28.2021 47.915C29.9862 43.608 32.601 39.6939 35.8975 36.3975C39.1939 33.101 43.108 30.4862 47.415 28.7021C51.568 26.982 56.0084 26.0701 60.5 26.0068V0H61.5V62H0V61ZM60.5 27.0059C56.1398 27.0691 51.8294 27.9561 47.7979 29.626C43.6121 31.3598 39.8081 33.9009 36.6045 37.1045C33.4009 40.3081 30.8598 44.1121 29.126 48.2979C27.4561 52.3294 26.5691 56.6398 26.5059 61H60.5V27.0059Z" fill={bracketFill} />
            </svg>

            <div className="absolute top-0 left-0 w-full h-full">
              <h2 id="experiments-cta-title" className="heading-m mt-32 2xl:mt-24 text-center">
                {t.experiments.title}
              </h2>

              <dl className="absolute top-0 bottom-0 my-auto h-fit w-fit flex flex-col gap-y-16 pointer-events-auto">
                <div className="heading-s flex gap-x-0">
                  <dt className={`min-w-25 mr-4 ${readableMode ? "text-secondary-gray" : "text-dark-gray"}`}>
                    {t.experiments.yearLabel}:
                  </dt>
                  <dd>{currentExp.year}</dd>
                </div>
                <div className="heading-s flex gap-x-0">
                  <dt className={`min-w-25 mr-4 ${readableMode ? "text-secondary-gray" : "text-dark-gray"}`}>
                    {t.experiments.titleLabel}:
                  </dt>
                  <dd>{currentExp.title}</dd>
                </div>
                <div className="heading-s flex gap-x-0">
                  <dt className={`min-w-25 mr-4 ${readableMode ? "text-secondary-gray" : "text-dark-gray"}`}>
                    {t.experiments.toolsLabel}:
                  </dt>
                  <dd>
                    <ul className="flex">
                      {currentExp.categories.map((cat, idx) => (
                        <li key={cat} className="text-right">
                          {cat}
                          {idx < currentExp.categories.length - 1 && <span>,&nbsp;</span>}
                        </li>
                      ))}
                    </ul>
                  </dd>
                </div>
              </dl>

              <div className="absolute top-0 bottom-0 right-0 my-auto h-fit flex flex-col items-end pointer-events-auto">
                <span className="heading-s mb-6">
                  {String(activeIndex + 1).padStart(2, "0")}
                  <span className={readableMode ? "text-secondary-gray" : "text-dark-gray"}>
                    /{String(EXPERIMENTS.length).padStart(2, "0")}
                  </span>
                </span>
                <p className="text-body text-right max-w-102 opacity-100">{currentExp.description}</p>
              </div>

              <div className="absolute bottom-0 left-0 right-0 mb-32 2xl:mb-24 flex justify-center pointer-events-auto">
                <AppButton
                  to="/experiments"
                  label={t.experiments.cta}
                  className="text-center block border-light border text-light hover:text-red-accent hover:border-red-accent"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Desktop 3D Canvas */}
        <div className="hidden lg:flex justify-center absolute top-0 left-0 w-full h-full px-x-site">
          <div ref={canvasHostRef} className="w-full container h-full" />
        </div>

        {/* Mobile Grid */}
        <div className="lg:hidden relative">
          <p className="display-m mb-4">{t.experiments.title}</p>
          <p className="mobile-body">{t.experiments.description}</p>
          <ul className="w-full grid grid-cols-1 md:grid-cols-2 md:gap-x-8 gap-y-8 md:gap-y-12 my-8">
            {EXPERIMENTS.slice(0, 4).map((exp) => (
              <li key={`${exp.title}-mobile`}>
                <div>
                  <img src={exp.thumbnailUrl} alt="Experiment Thumbnail" loading="lazy" className="w-full" />
                  <span className="display-m mt-8 mb-3 block">{exp.title}</span>
                  <p className="mobile-body text-blue-gray mb-4">
                    {exp.categories.map((c, idx) => (
                      <span key={c}>
                        {c}
                        {idx < exp.categories.length - 1 && <span>,&nbsp;</span>}
                      </span>
                    ))}
                  </p>
                  <AppButton
                    className="block border border-light"
                    to={`/experiments?experiment=${encodeURIComponent(exp.experiment)}`}
                    label={t.experiments.viewExperiment}
                  />
                </div>
              </li>
            ))}
          </ul>
        </div>

        {/* Desktop Arrows */}
        <div className="hidden lg:flex items-center justify-between absolute w-172 h-fit top-0 left-0 right-0 bottom-0 m-auto pointer-events-none z-20">
          <button
            type="button"
            aria-label="Prev Experiment"
            onClick={() => {
              sfx.play("clickSoft");
              setActiveIndex((i) => Math.max(i - 1, 0));
            }}
            className={`pointer-events-auto w-10 transition-colors-custom cursor-pointer ${
              activeIndex === 0
                ? readableMode
                  ? "text-secondary-gray"
                  : "text-dark-gray"
                : "text-light hover:text-red-accent"
            }`}
          >
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48" width="100%" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.5">
              <rect x="1" y="1" width="46" height="46" />
              <polygon points="29,15 15,24 29,33" fill="currentColor" stroke="none" />
            </svg>
          </button>
          <button
            type="button"
            aria-label="Next Experiment"
            onClick={() => {
              sfx.play("clickSoft");
              setActiveIndex((i) => Math.min(i + 1, EXPERIMENTS.length - 1));
            }}
            className={`pointer-events-auto w-10 transition-colors-custom cursor-pointer ${
              activeIndex === EXPERIMENTS.length - 1
                ? readableMode
                  ? "text-secondary-gray"
                  : "text-dark-gray"
                : "text-light hover:text-red-accent"
            }`}
          >
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48" width="100%" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.5">
              <rect x="1" y="1" width="46" height="46" />
              <polygon points="19,15 33,24 19,33" fill="currentColor" stroke="none" />
            </svg>
          </button>
        </div>

        <div className="w-full h-fit flex justify-center lg:hidden">
          <div className="w-full flex justify-center items-center gap-x-6">
            <AppButton
              to="/experiments"
              label={t.experiments.cta}
              className="mt-4 w-full text-center block border-light border text-light"
            />
          </div>
        </div>
      </div>
    </section>
  );
}
