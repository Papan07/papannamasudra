"use client";

import React, { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import { GLOBE_COUNTRIES, GLOBE_GROUP_COLORS, type GlobeCountry } from "../data/portfolio";
import { useApp } from "../context/AppContext";
import { ensureGsap } from "../lib/gsap";
import { sfx } from "../lib/sfx";
import { Icon3D } from "./Icon3D";
import { PixelStair } from "./PixelStair";

const GROUP_KEYS = Object.keys(GLOBE_GROUP_COLORS) as (keyof typeof GLOBE_GROUP_COLORS)[];
const GLYPH_CELL = 8;

export function GlobeCta() {
  const { t, locale, reducedMotion } = useApp();
  const canvasHostRef = useRef<HTMLDivElement>(null);
  const [selectedCountry, setSelectedCountry] = useState<GlobeCountry | null>(null);
  const [selectedColor, setSelectedColor] = useState("");
  const focusFnRef = useRef<((country: GlobeCountry) => void) | null>(null);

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
    const isDesktop = window.innerWidth >= 1025;
    const isMobile = window.innerWidth <= 767;
    const fov = isDesktop ? 40 : isMobile ? 27 : 25;
    const camera = new THREE.PerspectiveCamera(fov, w0 / h0, 0.1, 100);
    camera.position.set(0, 0, 9);
    camera.lookAt(0, 0, 0);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enablePan = false;
    controls.enableZoom = false;

    // Build Geist Mono Glyph Atlas: "#." + all unique letters from country codes
    const charset = "#." + [...new Set(GLOBE_COUNTRIES.flatMap((c) => [...c.code]))].join("");
    const atlasCanvas = document.createElement("canvas");
    atlasCanvas.width = GLYPH_CELL * charset.length;
    atlasCanvas.height = GLYPH_CELL;

    const fontStack =
      getComputedStyle(document.documentElement).getPropertyValue("--font-mono").trim() ||
      "'Geist Mono', monospace";
    const drawAtlas = () => {
      const ctx = atlasCanvas.getContext("2d");
      if (!ctx) return;
      ctx.fillStyle = "#000";
      ctx.fillRect(0, 0, atlasCanvas.width, atlasCanvas.height);
      ctx.fillStyle = "#fff";
      ctx.textAlign = "center";
      ctx.textBaseline = "alphabetic";
      ctx.font = `400 8px ${fontStack}`;
      for (let i = 0; i < charset.length; i++) {
        const ch = charset[i];
        const m = ctx.measureText(ch);
        const y = GLYPH_CELL / 2 + (m.actualBoundingBoxAscent - m.actualBoundingBoxDescent) / 2;
        ctx.fillText(ch, i * GLYPH_CELL + GLYPH_CELL / 2, y);
      }
    };
    drawAtlas();

    const atlasTex = new THREE.CanvasTexture(atlasCanvas);
    atlasTex.minFilter = THREE.LinearMipmapLinearFilter;
    atlasTex.magFilter = THREE.NearestFilter;
    document.fonts.load(`400 8px ${fontStack.split(",")[0]}`, charset).then(() => {
      drawAtlas();
      atlasTex.needsUpdate = true;
    }).catch(() => {});

    const texLoader = new THREE.TextureLoader();
    const landTex = texLoader.load("/assets/images/globe/earth-land.webp");
    const countriesTex = texLoader.load("/assets/images/globe/earth-countries-new-new.webp");
    countriesTex.minFilter = THREE.NearestFilter;
    countriesTex.magFilter = THREE.NearestFilter;
    countriesTex.generateMipmaps = false;

    const maxId = Math.max(...GLOBE_COUNTRIES.map((c) => c.id));
    const char0Arr = new Float32Array(maxId + 1);
    const char1Arr = new Float32Array(maxId + 1);
    const groupArr = new Float32Array(maxId + 1);
    for (const c of GLOBE_COUNTRIES) {
      char0Arr[c.id] = charset.indexOf(c.code[0]);
      char1Arr[c.id] = charset.indexOf(c.code[1]);
      groupArr[c.id] = GROUP_KEYS.indexOf(c.group);
    }

    const groupColors = GROUP_KEYS.map((k) => new THREE.Color(GLOBE_GROUP_COLORS[k]));
    const dpr = Math.min(window.devicePixelRatio, 2);

    const globeMat = new THREE.ShaderMaterial({
      transparent: true,
      uniforms: {
        uLand: { value: landTex },
        uCountries: { value: countriesTex },
        uAtlas: { value: atlasTex },
        uCellPx: { value: GLYPH_CELL * dpr },
        uAtlasLen: { value: charset.length },
        uHashIdx: { value: charset.indexOf("#") },
        uDotIdx: { value: charset.indexOf(".") },
        uChar0: { value: char0Arr },
        uChar1: { value: char1Arr },
        uGroupIdx: { value: groupArr },
        uGroupColors: { value: groupColors },
      },
      vertexShader: `
        varying vec2 vUv;
        void main() {
          vUv = uv;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: `
        uniform sampler2D uLand;
        uniform sampler2D uCountries;
        uniform sampler2D uAtlas;
        uniform float uCellPx;
        uniform float uAtlasLen;
        uniform float uHashIdx;
        uniform float uDotIdx;
        uniform float uChar0[26];
        uniform float uChar1[26];
        uniform float uGroupIdx[26];
        uniform vec3 uGroupColors[4];
        varying vec2 vUv;

        float wrapDiff(float a) {
          return a - floor(a + 0.5);
        }

        void main() {
          vec2 coord = gl_FragCoord.xy;
          vec2 cell = floor(coord / uCellPx);
          vec2 center = (cell + 0.5) * uCellPx;
          vec2 delta = center - coord;

          vec2 dx = dFdx(vUv);
          vec2 dy = dFdy(vUv);
          vec2 stepX = vec2(wrapDiff(dx.x), dx.y) / max(abs(dFdx(coord.x)), 0.0001);
          vec2 stepY = vec2(wrapDiff(dy.x), dy.y) / max(abs(dFdy(coord.y)), 0.0001);

          vec2 cellUv = vUv + stepX * delta.x + stepY * delta.y;
          cellUv = vec2(fract(cellUv.x), clamp(cellUv.y, 0.0, 1.0));

          float isLand = step(0.5, texture2D(uLand, cellUv).r);
          float rawId = floor(texture2D(uCountries, cellUv).r * (255.0 / 10.0) + 0.5);
          int cid = int(clamp(rawId, 0.0, 25.0));
          float hasCountry = step(0.5, rawId) * isLand;

          float c0 = 0.0;
          float c1 = 0.0;
          vec3 gCol = vec3(0.0);
          for (int i = 0; i < 26; i++) {
            if (i == cid) {
              c0 = uChar0[i];
              c1 = uChar1[i];
              int gi = int(uGroupIdx[i]);
              if (gi == 0) gCol = uGroupColors[0];
              else if (gi == 1) gCol = uGroupColors[1];
              else if (gi == 2) gCol = uGroupColors[2];
              else gCol = uGroupColors[3];
            }
          }

          float isEven = step(mod(cell.x, 2.0), 0.5);
          float countryChar = mix(c1, c0, isEven);
          float baseChar = mix(uDotIdx, uHashIdx, isLand);
          float finalChar = mix(baseChar, countryChar, hasCountry);

          vec3 finalColor = mix(vec3(0.0), gCol, hasCountry);

          vec2 local = (coord - center) / uCellPx + 0.5;
          vec2 atlasUv = vec2((finalChar + local.x) / uAtlasLen, local.y);
          float alpha = texture2D(uAtlas, atlasUv).r;

          gl_FragColor = vec4(finalColor, alpha);
        }
      `,
    });

    const sphereGeo = new THREE.SphereGeometry(2, 128, 64);
    const earthMesh = new THREE.Mesh(sphereGeo, globeMat);
    scene.add(earthMesh);

    const rotProxy = { value: 0 };
    const spherical = new THREE.Spherical();
    const spinRate = () => (reducedMotion ? 0.025 : 0.05);

    focusFnRef.current = (country: GlobeCountry) => {
      const dur = 1.6;
      spherical.setFromVector3(camera.position);
      const targetTheta = spherical.theta - (THREE.MathUtils.degToRad(country.longitude) + Math.PI / 2);
      const projectedY = earthMesh.rotation.y - spinRate() * dur;
      const deltaY = THREE.MathUtils.euclideanModulo(targetTheta - projectedY + Math.PI, Math.PI * 2) - Math.PI;

      let prev = 0;
      rotProxy.value = 0;
      g.to(rotProxy, {
        value: deltaY,
        duration: dur,
        ease: "relaxed",
        overwrite: true,
        onUpdate: () => {
          earthMesh.rotation.y += rotProxy.value - prev;
          prev = rotProxy.value;
        },
      });
      g.to(spherical, {
        phi: Math.PI / 2 - THREE.MathUtils.degToRad(country.latitude),
        duration: dur,
        ease: "relaxed",
        overwrite: true,
        onUpdate: () => {
          camera.position.setFromSpherical(spherical);
          camera.lookAt(0, 0, 0);
        },
      });
    };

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

    let prevTime = performance.now();
    let rafId = 0;
    const renderLoop = (now: number) => {
      rafId = requestAnimationFrame(renderLoop);
      const dt = Math.min((now - prevTime) / 1000, 0.1);
      prevTime = now;
      if (!isVisible) return;
      earthMesh.rotation.y -= dt * spinRate();
      controls.update();
      renderer.render(scene, camera);
    };
    rafId = requestAnimationFrame(renderLoop);

    return () => {
      cancelAnimationFrame(rafId);
      io.disconnect();
      window.removeEventListener("resize", onResize);
      g.killTweensOf([rotProxy, spherical]);
      controls.dispose();
      sphereGeo.dispose();
      globeMat.dispose();
      landTex.dispose();
      countriesTex.dispose();
      atlasTex.dispose();
      renderer.dispose();
      renderer.domElement.remove();
      focusFnRef.current = null;
    };
  }, [reducedMotion]);

  const cycleGroup = (group: GlobeCountry["group"]) => {
    const items = GLOBE_COUNTRIES.filter((c) => c.group === group);
    const curIdx = selectedCountry ? items.findIndex((c) => c.code === selectedCountry.code) : -1;
    const next = items[(curIdx + 1) % items.length];
    if (next && next.code !== selectedCountry?.code) {
      sfx.play("clickSoft");
      setSelectedCountry(next);
      setSelectedColor(GLOBE_GROUP_COLORS[group]);
      focusFnRef.current?.(next);
    }
  };

  const countryDisplayName = selectedCountry
    ? locale === "es"
      ? selectedCountry.nameEs
      : selectedCountry.nameEn
    : "";

  return (
    <section
      aria-labelledby="globe-title"
      className="relative px-x-site py-10 md:py-15 lg:py-40 mb-10 md:mb-20 flex flex-col items-center lg:flex-row lg:justify-center"
    >
      {/* Mobile Top */}
      <div className="lg:hidden w-full md:mb-10">
        <div className="w-full flex items-center justify-between">
          <Icon3D className="pointer-events-auto" label="Airplane 3D Icon" icon="squaredLocation" scale={1.4} />
          <h2 className="display-m text-with-brackets w-fit pointer-events-auto">{t.globe.title}</h2>
        </div>
        <p className="display-xs mt-6 w-fit pointer-events-auto" aria-hidden="true">
          {"///////"}
        </p>
        <p className="display-xs mt-2 w-fit pointer-events-auto max-w-80">{t.globe.description}</p>
        <div className="w-full flex justify-between mt-2">
          <PixelStair flip className="w-4 text-[#CBD0D8]" />
          <PixelStair flip className="w-4 text-[#CBD0D8]" />
        </div>
      </div>

      {/* 3D Globe Canvas */}
      <div
        ref={canvasHostRef}
        className="lg:absolute lg:top-0 lg:left-0 lg:right-0 lg:mx-auto max-w-none lg:max-w-[1920px] w-screen shrink-0 lg:w-full h-104 md:h-150 lg:h-full globe-fade"
        aria-hidden="true"
      />

      {/* Mobile Legend */}
      <div className="lg:hidden w-full md:mt-10">
        <div className="w-full flex justify-between">
          <PixelStair flip className="w-4 text-[#CBD0D8]" />
          <PixelStair flip className="w-4 text-[#CBD0D8]" />
        </div>
        <div className="flex flex-col items-end">
          {selectedCountry && (
            <p className="display-xs mt-3" style={{ color: selectedColor }}>
              {countryDisplayName}
            </p>
          )}
          <p className="display-xs my-3 w-fit pointer-events-auto" aria-hidden="true">
            ............
          </p>
          <ul className="display-xs grid grid-cols-2 gap-x-7 gap-y-4 w-fit">
            <li
              className="pointer-events-auto flex items-center justify-end cursor-pointer"
              onClick={() => cycleGroup("red")}
            >
              <span className="max-w-46">{t.globe.myCountry}</span>
              <span className="w-3 h-3 bg-[#ff0000] ml-2 shrink-0" aria-hidden="true" />
            </li>
            <li
              className="pointer-events-auto flex items-center justify-end cursor-pointer"
              onClick={() => cycleGroup("green")}
            >
              <span className="max-w-46">{t.globe.alreadyVisited}</span>
              <span className="w-3 h-3 bg-[#00875A] ml-2 shrink-0" aria-hidden="true" />
            </li>
            <li
              className="pointer-events-auto flex items-center justify-end cursor-pointer"
              onClick={() => cycleGroup("pink")}
            >
              <span className="max-w-46">{t.globe.wantToVisit}</span>
              <span className="w-3 h-3 bg-[#C400C4] ml-2 shrink-0" aria-hidden="true" />
            </li>
            <li
              className="pointer-events-auto flex items-center justify-end cursor-pointer"
              onClick={() => cycleGroup("blue")}
            >
              <span className="max-w-46">{t.globe.noVisa}</span>
              <span className="w-3 h-3 bg-blue ml-2 shrink-0" aria-hidden="true" />
            </li>
          </ul>
        </div>
      </div>

      {/* Desktop Overlay */}
      <div className="hidden relative z-10 pointer-events-none w-full container lg:flex items-stretch justify-between min-h-205">
        <div className="flex flex-col max-w-none lg:max-w-102">
          <PixelStair flip className="hidden lg:block w-5 mb-auto hover-red text-[#CBD0D8] pointer-events-auto" />
          <Icon3D className="pointer-events-auto" label="Airplane 3D Icon" icon="squaredLocation" scale={1.4} />
          <h2 id="globe-title" className="heading-s mt-16 text-with-brackets w-fit pointer-events-auto">
            {t.globe.title}
          </h2>
          <p className="heading-s mt-2 w-fit pointer-events-auto" aria-hidden="true">
            {"///////"}
          </p>
          <p className="hidden lg:block heading-s mt-8 w-fit pointer-events-auto" aria-hidden="true">
            ............
          </p>
          <p className="heading-s mt-6 w-fit pointer-events-auto">{t.globe.description}</p>
          <p
            className="hidden lg:block mt-8 text-mono-line-code group w-fit pointer-events-auto code-line-selection-effect"
            aria-hidden="true"
          >
            visitedCountries.length <span className="text-red-accent">&lt;</span> enough
            <span className="text-red-accent">;</span>
          </p>
          <PixelStair flip className="hidden lg:block w-5 mt-auto hover-red text-[#CBD0D8] pointer-events-auto" />
        </div>

        <div className="flex flex-col items-end max-w-102">
          <PixelStair flip className="hidden lg:block w-5 mb-auto hover-red text-[#CBD0D8] pointer-events-auto" />
          {selectedCountry && (
            <p className="heading-s" style={{ color: selectedColor }}>
              {countryDisplayName}
            </p>
          )}
          <p className="heading-s mb-4 pointer-events-auto" aria-hidden="true">
            .................
          </p>
          <ul className="heading-s flex flex-col items-end gap-y-4 text-right">
            <li className="pointer-events-auto">
              <button
                type="button"
                className="flex items-center text-right transition-colors-custom hover:text-[#ff0000] cursor-pointer"
                onClick={() => cycleGroup("red")}
              >
                {t.globe.myCountry}{" "}
                <span className="w-3 h-3 bg-[#ff0000] ml-4 mb-1" aria-hidden="true" />
              </button>
            </li>
            <li className="pointer-events-auto">
              <button
                type="button"
                className="flex items-center text-right transition-colors-custom hover:text-[#00875A] cursor-pointer"
                onClick={() => cycleGroup("green")}
              >
                {t.globe.alreadyVisited}{" "}
                <span className="w-3 h-3 bg-[#00875A] ml-4 mb-1" aria-hidden="true" />
              </button>
            </li>
            <li className="pointer-events-auto">
              <button
                type="button"
                className="flex items-center text-right transition-colors-custom hover:text-[#C400C4] cursor-pointer"
                onClick={() => cycleGroup("pink")}
              >
                {t.globe.wantToVisit}{" "}
                <span className="w-3 h-3 bg-[#C400C4] ml-4 mb-1" aria-hidden="true" />
              </button>
            </li>
            <li className="pointer-events-auto">
              <button
                type="button"
                className="flex items-center text-right text-balance transition-colors-custom hover:text-blue cursor-pointer"
                onClick={() => cycleGroup("blue")}
              >
                {t.globe.noVisa}{" "}
                <span className="w-3 h-3 bg-blue ml-4 mb-1" aria-hidden="true" />
              </button>
            </li>
          </ul>
          <PixelStair flip className="hidden lg:block w-5 mt-auto hover-red text-[#CBD0D8] pointer-events-auto" />
        </div>
      </div>
    </section>
  );
}
