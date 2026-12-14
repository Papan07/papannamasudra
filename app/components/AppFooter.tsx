"use client";

import React, { useEffect, useRef } from "react";
import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { usePathname } from "next/navigation";
import { useApp } from "../context/AppContext";
import { sfx } from "../lib/sfx";
import { HomeLogo } from "./HomeLogo";
import { HeroRunningHorse } from "./HeroRunningHorse";

function BallonFooterCanvas() {
  const { isRouteDark, readableMode, reducedMotion } = useApp();
  const hostRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;
    let disposed = false;
    let isVisible = true;

    const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.toneMapping = THREE.NoToneMapping;
    renderer.setClearAlpha(0);

    const w0 = host.clientWidth || 1400;
    const h0 = host.clientHeight || 432;
    renderer.setSize(w0, h0);
    renderer.domElement.style.width = "100%";
    renderer.domElement.style.height = "100%";
    host.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const fov = window.innerWidth >= 768 ? 40 : 50;
    const camera = new THREE.PerspectiveCamera(fov, w0 / h0, 0.1, 100);
    camera.position.set(0, 0, 6);
    camera.lookAt(0, 0, 0);

    const group = new THREE.Group();
    group.scale.set(1.75, 1.75, 1.75);
    group.position.set(0, -1, 0);
    scene.add(group);

    const lineHex = isRouteDark ? "#ffffff" : "#000000";
    const fillHex = isRouteDark ? "#161616" : readableMode ? "#F4F2EE" : "#FFFFFF";
    const faceMat = new THREE.MeshBasicMaterial({
      color: new THREE.Color(fillHex),
      polygonOffset: true,
      polygonOffsetFactor: 1,
      polygonOffsetUnits: 1,
    });
    const edgeMat = new THREE.LineBasicMaterial({ color: new THREE.Color(lineHex) });
    const pointMat = new THREE.MeshBasicMaterial({ color: new THREE.Color(lineHex) });

    const edgesGeos: THREE.EdgesGeometry[] = [];
    const loader = new GLTFLoader();
    loader.load("/assets/models/ball-video.glb", (gltf) => {
      if (disposed) return;
      gltf.scene.traverse((obj) => {
        const mesh = obj as THREE.Mesh;
        if (!mesh.isMesh) return;
        if (mesh.name.startsWith("Punto")) {
          const m = new THREE.Mesh(mesh.geometry, pointMat);
          m.position.copy(mesh.position);
          m.rotation.copy(mesh.rotation);
          m.scale.copy(mesh.scale);
          group.add(m);
        } else if (mesh.name.startsWith("Hex") || mesh.name.startsWith("Pent")) {
          const m = new THREE.Mesh(mesh.geometry, faceMat);
          m.position.copy(mesh.position);
          m.rotation.copy(mesh.rotation);
          m.scale.copy(mesh.scale);
          group.add(m);

          const eGeo = new THREE.EdgesGeometry(mesh.geometry, 15);
          edgesGeos.push(eGeo);
          const lines = new THREE.LineSegments(eGeo, edgeMat);
          lines.position.copy(mesh.position);
          lines.rotation.copy(mesh.rotation);
          lines.scale.copy(mesh.scale);
          group.add(lines);
        }
      });
    });

    const io = new IntersectionObserver(
      (entries) => {
        isVisible = entries[0]?.isIntersecting ?? true;
      },
      { threshold: 0.05 }
    );
    io.observe(host);

    const onResize = () => {
      if (!host) return;
      const w = host.clientWidth || 1400;
      const h = host.clientHeight || 432;
      camera.fov = window.innerWidth >= 768 ? 40 : 50;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener("resize", onResize);

    let prev = performance.now();
    let rafId = 0;
    const renderLoop = (now: number) => {
      rafId = requestAnimationFrame(renderLoop);
      const dt = Math.min((now - prev) / 1000, 0.1);
      prev = now;
      if (!isVisible) return;
      if (!reducedMotion) {
        group.rotation.y += ((Math.PI * 2) / 20) * dt;
      }
      renderer.render(scene, camera);
    };
    rafId = requestAnimationFrame(renderLoop);

    return () => {
      disposed = true;
      cancelAnimationFrame(rafId);
      io.disconnect();
      window.removeEventListener("resize", onResize);
      edgesGeos.forEach((g) => g.dispose());
      faceMat.dispose();
      edgeMat.dispose();
      pointMat.dispose();
      renderer.dispose();
      renderer.domElement.remove();
    };
  }, [isRouteDark, readableMode, reducedMotion]);

  return <div ref={hostRef} className="w-full h-full" />;
}

const FOOTER_LINKS = [
  { href: "/work", key: "work" as const },
  { href: "/experiments", key: "experiments" as const },
  { href: "/about-me", key: "aboutMe" as const },
  { href: "/extra", key: "extra" as const },
];

export function AppFooter() {
  const { t, isRouteDark, navigateTo } = useApp();
  const pathname = usePathname();
  const hideOnDesktop = pathname?.startsWith("/experiments");

  return (
    <footer className={hideOnDesktop ? "lg:hidden" : ""}>
      <div
        className={`w-full px-x-site flex justify-center items-center pt-8 md:pt-0 ${isRouteDark ? "text-light" : ""
          }`}
      >
        <div className="w-full container">
          <div className="w-full flex justify-between items-center">
            <HomeLogo className="w-12 md:w-13 lg:w-13.25 mb-8 md:mb-0" />
            <nav className="hidden lg:block" aria-label="Footer Navigation">
              <ul className="flex items-center gap-x-21">
                {FOOTER_LINKS.map((item) => {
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
                        className={`heading-xs hover-red ${active ? (isRouteDark ? "text-blue" : "text-red-accent") : ""
                          }`}
                      >
                        {t.nav[item.key]}
                      </a>
                    </li>
                  );
                })}
              </ul>
            </nav>
          </div>

          <div className="w-full lg:grid lg:grid-cols-12 lg:gap-x-8 md:my-8 lg:mt-15 lg:mb-13">
            <div className="lg:col-span-4">
              <p className="display-l lg:footer-headline text-pretty mb-4 lg:mb-0">
                {t.footer.headline}
              </p>
              <p
                className="hidden lg:block mt-4 lg:mt-8 text-mono-line-code code-line-selection-effect"
                aria-hidden="true"
              >
                papanNamasudra.isAvailable <span className="text-red-accent">=</span> true
                <span className="text-red-accent">;</span>
              </p>
            </div>
            <div className="lg:col-start-9 lg:col-span-4">
              <p className="mobile-body lg:text-body text-left lg:text-right text-balance mb-8 lg:mb-4">
                {t.footer.description}
              </p>
              <address className="font-normal flex flex-col items-start lg:items-end not-italic">
                <a
                  href="mailto:contact@elsalaz.xyz"
                  className="mobile-text-lead lg:footer-email text-right mb-4 hover-red readable-element"
                >
                  contact@elsalaz.xyz
                </a>
                <ul aria-label="Social Media" className="flex items-center gap-x-4.5">
                  <li>
                    <a
                      href="https://www.linkedin.com/in/andres-salaz/"
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label="LinkedIn"
                    >
                      <svg className="w-7 hover-red hover-link-color-transition" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                        <path
                          fillRule="evenodd"
                          d="M20.452 20.45h-3.56v-5.57c0-1.328-.022-3.036-1.85-3.036-1.851 0-2.134 1.447-2.134 2.942v5.664H9.352V8.997h3.413v1.566h.049c.475-.9 1.636-1.85 3.367-1.85 3.605 0 4.27 2.371 4.27 5.456v6.281zM5.339 7.433a2.063 2.063 0 1 1 0-4.13 2.065 2.065 0 0 1 0 4.13zM7.12 20.45H3.558V8.997H7.12V20.45zM23 0H1a1 1 0 0 0-1 1v22a1 1 0 0 0 1 1h22a1 1 0 0 0 1-1V1a1 1 0 0 0-1-1z"
                        />
                      </svg>
                    </a>
                  </li>
                  <li>
                    <a
                      href="https://www.instagram.com/el.salaz/"
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label="Instagram"
                    >
                      <svg className="w-7 hover-red hover-link-color-transition" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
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
                  <li>
                    <a
                      href="https://x.com/DevSalaz"
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label="X | Twitter"
                    >
                      <svg className="w-7 hover-red hover-link-color-transition" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                        <path d="m.058 1 9.267 12.39L0 23.462h2.099l8.163-8.82 6.596 8.82H24l-9.788-13.087L22.892 1h-2.1l-7.517 8.122L7.2 1H.058Zm3.087 1.546h3.28l14.488 19.37h-3.28L3.145 2.547Z" />
                      </svg>
                    </a>
                  </li>
                </ul>
              </address>
            </div>
          </div>

          <div className="block lg:hidden mt-4">
            <nav aria-label="Footer Navigation (Mobile)">
              <ul>
                {FOOTER_LINKS.map((item) => (
                  <li
                    key={`mob-f-${item.href}`}
                    className={`border-b ${isRouteDark ? "border-light text-light" : "border-secondary-gray text-third-gray"
                      }`}
                  >
                    <a
                      href={item.href}
                      onClick={(e) => {
                        e.preventDefault();
                        sfx.play("click");
                        navigateTo(item.href);
                      }}
                      className="block py-4 display-xs"
                    >
                      {t.nav[item.key]}
                    </a>
                  </li>
                ))}
              </ul>
            </nav>
          </div>
        </div>
      </div>

      {/* Masked 3D Wireframe Ball */}
      <div className="mask-[linear-gradient(0deg,transparent_23.63%,black_66.82%)] mt-10 lg:mt-0">
        <div className="relative w-full">
          <div className="absolute top-0 left-0 w-full h-full dot-grid" aria-hidden="true" />
          <div className="w-full flex justify-center">
            <div className="w-full md:max-w-[80%] lg:w-full lg:max-w-full">
              <div className="w-full h-80 md:h-108 relative pointer-events-none">
                <div className="w-full h-full absolute top-0 left-0">
                  <BallonFooterCanvas />
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Galloping horse along the very bottom of the Footer */}
      <HeroRunningHorse
        theme={isRouteDark ? "light" : "dark"}
        containerClassName="pointer-events-none relative w-full -mt-12 md:-mt-16 pb-2 h-18 sm:h-22 md:h-28 lg:h-32 overflow-hidden z-10"
      />
    </footer>
  );
}
