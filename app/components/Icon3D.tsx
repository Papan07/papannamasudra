"use client";

import React, { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { LineSegments2 } from "three/examples/jsm/lines/LineSegments2.js";
import { LineSegmentsGeometry } from "three/examples/jsm/lines/LineSegmentsGeometry.js";
import { LineMaterial } from "three/examples/jsm/lines/LineMaterial.js";
import { useApp } from "../context/AppContext";
import { ensureGsap } from "../lib/gsap";

const ICON_MODELS: Record<string, string> = {
  cube: "/assets/models/icons/cube-icon.glb",
  suitcase: "/assets/models/icons/suitcase-icon.glb",
  icosaedro: "/assets/models/icons/icosaedro-icon.glb",
  gearHearth: "/assets/models/icons/gear-hearth-icon.glb",
  chubyHearth: "/assets/models/icons/chuby-hearth-icon.glb",
  squaredLocation: "/assets/models/icons/squared-location-icon.glb",
  codeIcon: "/assets/models/icons/code-icon.glb",
  controlIcon: "/assets/models/icons/control-icon.glb",
  rubikCubeIcon: "/assets/models/icons/rubik-cube-icon.glb",
  starIcon: "/assets/models/icons/star-icon.glb",
};

interface Icon3DProps {
  icon?: keyof typeof ICON_MODELS;
  label?: string;
  baseColor?: string;
  linesColor?: string;
  linesHoverColor?: string;
  borderColor?: string;
  borderDetailsColor?: string;
  scale?: number;
  edgeThreshold?: number;
  className?: string;
}

export function Icon3D({
  icon = "cube",
  label,
  baseColor = "#ffffff",
  linesColor = "#000000",
  linesHoverColor = "#f4392c",
  borderColor = "#CBD0D8",
  borderDetailsColor = "#000000",
  scale = 1,
  edgeThreshold = 5,
  className = "",
}: Icon3DProps) {
  const { readableMode, reducedMotion, motionTime } = useApp();
  const rootRef = useRef<HTMLDivElement>(null);
  const canvasHostRef = useRef<HTMLDivElement>(null);
  const [hovered, setHovered] = useState(false);

  const controlsRef = useRef<{
    enter: () => void;
    leave: () => void;
    clicked: () => void;
  } | null>(null);

  const effectiveBase =
    readableMode && baseColor.toLowerCase() === "#ffffff" ? "#F4F2EE" : baseColor;

  useEffect(() => {
    const host = canvasHostRef.current;
    if (!host) return;

    const g = ensureGsap();
    let disposed = false;
    let isVisible = true;

    const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.toneMapping = THREE.NoToneMapping;
    renderer.setClearAlpha(0);

    const width = host.clientWidth || 92;
    const height = host.clientHeight || 92;
    renderer.setSize(width, height);
    host.appendChild(renderer.domElement);
    renderer.domElement.style.width = "100%";
    renderer.domElement.style.height = "100%";

    const scene = new THREE.Scene();
    const aspect = width / height;
    const frustum = 1;
    const camera = new THREE.OrthographicCamera(
      -frustum * aspect,
      frustum * aspect,
      frustum,
      -frustum,
      0.1,
      100
    );
    camera.position.set(5, 5, 5);
    camera.zoom = 0.4;
    camera.lookAt(0, 0, 0);
    camera.updateProjectionMatrix();

    const faceMat = new THREE.MeshBasicMaterial({
      color: new THREE.Color(effectiveBase),
      toneMapped: false,
      polygonOffset: true,
      polygonOffsetFactor: 1,
      polygonOffsetUnits: 1,
    });

    const lineMat = new LineMaterial({
      color: new THREE.Color(linesColor).getHex(),
      linewidth: 1,
      resolution: new THREE.Vector2(width, height),
    });

    let mesh: THREE.Mesh | null = null;
    let edgesLine: LineSegments2 | null = null;
    let spinTl: gsap.core.Timeline | null = null;

    const loader = new GLTFLoader();
    const modelUrl = ICON_MODELS[icon] || ICON_MODELS.cube;

    loader.load(modelUrl, (gltf) => {
      if (disposed) return;
      let found: THREE.Mesh | null = null;
      gltf.scene.traverse((obj) => {
        if (!found && (obj as THREE.Mesh).isMesh) {
          found = obj as THREE.Mesh;
        }
      });
      if (!found) return;

      const geo = (found as THREE.Mesh).geometry.clone();
      mesh = new THREE.Mesh(geo, faceMat);
      mesh.scale.setScalar(scale);

      const edgesGeo = new THREE.EdgesGeometry(geo, edgeThreshold);
      const segGeo = new LineSegmentsGeometry().fromEdgesGeometry(edgesGeo);
      edgesGeo.dispose();

      edgesLine = new LineSegments2(segGeo, lineMat);
      mesh.add(edgesLine);
      scene.add(mesh);
    });

    const io = new IntersectionObserver(
      (entries) => {
        isVisible = entries[0]?.isIntersecting ?? true;
      },
      { threshold: 0.05 }
    );
    if (rootRef.current) io.observe(rootRef.current);

    const onResize = () => {
      if (!host) return;
      const w = host.clientWidth || 92;
      const h = host.clientHeight || 92;
      renderer.setSize(w, h);
      lineMat.resolution.set(w, h);
      const asp = w / h;
      camera.left = -frustum * asp;
      camera.right = frustum * asp;
      camera.updateProjectionMatrix();
    };
    window.addEventListener("resize", onResize);

    let rafId = 0;
    const renderLoop = () => {
      rafId = requestAnimationFrame(renderLoop);
      if (isVisible) {
        renderer.render(scene, camera);
      }
    };
    rafId = requestAnimationFrame(renderLoop);

    const bounceProxy = { s: 1 };
    const springEase = (e: number) => 1 - Math.exp(-4 * e) * Math.pow(Math.cos(2.5 * Math.PI * e), 2);

    controlsRef.current = {
      enter: () => {
        g.to(camera, {
          zoom: 0.575,
          duration: motionTime(0.2),
          ease: "smooth",
          onUpdate: () => camera.updateProjectionMatrix(),
        });
        if (mesh && !reducedMotion) {
          spinTl?.kill();
          spinTl = g.timeline({ repeat: -1 }).to(mesh.rotation, {
            x: Math.PI * 2,
            y: Math.PI * 2,
            duration: 5,
            ease: "none",
          });
        }
        const targetColor = new THREE.Color(linesHoverColor);
        g.to(lineMat.color, {
          r: targetColor.r,
          g: targetColor.g,
          b: targetColor.b,
          duration: motionTime(0.3),
          ease: "smooth",
        });
      },
      leave: () => {
        g.to(camera, {
          zoom: 0.4,
          duration: motionTime(0.2),
          ease: "smooth",
          onUpdate: () => camera.updateProjectionMatrix(),
        });
        spinTl?.kill();
        spinTl = null;
        if (mesh) {
          g.to(mesh.rotation, {
            x: 0,
            y: 0,
            duration: motionTime(0.6),
            ease: "smooth",
          });
        }
        const targetColor = new THREE.Color(linesColor);
        g.to(lineMat.color, {
          r: targetColor.r,
          g: targetColor.g,
          b: targetColor.b,
          duration: motionTime(0.3),
          ease: "smooth",
        });
      },
      clicked: () => {
        if (!mesh) return;
        g.fromTo(
          bounceProxy,
          { s: 0.65 },
          {
            s: 1,
            duration: motionTime(0.7),
            ease: springEase,
            overwrite: true,
            onUpdate: () => {
              mesh?.scale.setScalar(scale * bounceProxy.s);
            },
          }
        );
      },
    };

    return () => {
      disposed = true;
      cancelAnimationFrame(rafId);
      io.disconnect();
      window.removeEventListener("resize", onResize);
      spinTl?.kill();
      mesh?.geometry.dispose();
      edgesLine?.geometry.dispose();
      faceMat.dispose();
      lineMat.dispose();
      renderer.dispose();
      renderer.domElement.remove();
      controlsRef.current = null;
    };
  }, [icon, effectiveBase, linesColor, linesHoverColor, scale, edgeThreshold, reducedMotion, motionTime]);

  return (
    <div
      ref={rootRef}
      aria-label={label}
      aria-hidden="true"
      className={`w-12 lg:w-18 h-12 lg:h-18 relative icon-3d-parent ${hovered ? "is-hover" : ""} ${className}`}
      style={
        {
          "--base": effectiveBase,
          "--border": borderColor,
          "--border-hover": linesHoverColor,
          "--border-details-color": borderDetailsColor,
        } as React.CSSProperties
      }
      onMouseEnter={() => {
        setHovered(true);
        controlsRef.current?.enter();
      }}
      onMouseLeave={() => {
        setHovered(false);
        controlsRef.current?.leave();
      }}
      onPointerDown={() => {
        controlsRef.current?.clicked();
      }}
    >
      <div className="absolute top-0 left-0 w-full h-full pointer-events-none border-details-parent" aria-hidden="true">
        <span className="border-t-3 border-l-3 -top-0.5 -left-0.5" />
        <span className="border-t-3 border-r-3 -top-0.5 -right-0.5" />
        <span className="border-b-3 border-l-3 -bottom-0.5 -left-0.5" />
        <span className="border-b-3 border-r-3 -bottom-0.5 -right-0.5" />
      </div>
      <div ref={canvasHostRef} className="canvas-icon-container" aria-hidden="true" />
    </div>
  );
}
