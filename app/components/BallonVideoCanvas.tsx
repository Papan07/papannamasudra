"use client";

import React, { useEffect, useRef } from "react";
import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { BALLON_VIDEOS } from "../data/portfolio";
import { useApp } from "../context/AppContext";
import { ensureGsap } from "../lib/gsap";
import { sfx } from "../lib/sfx";

const PANEL_POINTS: Record<string, string[]> = {
  Hex_01: ["Punto_08", "Punto_09", "Punto_05", "Punto_02", "Punto_01", "Punto_04"],
  Hex_02: ["Punto_10", "Punto_07", "Punto_03", "Punto_01", "Punto_02", "Punto_06"],
  Hex_03: ["Punto_15", "Punto_23", "Punto_19", "Punto_11", "Punto_03", "Punto_07"],
  Hex_04: ["Punto_20", "Punto_24", "Punto_16", "Punto_08", "Punto_04", "Punto_12"],
  Hex_05: ["Punto_17", "Punto_26", "Punto_21", "Punto_13", "Punto_05", "Punto_09"],
  Hex_06: ["Punto_22", "Punto_27", "Punto_18", "Punto_10", "Punto_06", "Punto_14"],
  Hex_07: ["Punto_29", "Punto_30", "Punto_20", "Punto_12", "Punto_11", "Punto_19"],
  Hex_08: ["Punto_31", "Punto_32", "Punto_22", "Punto_14", "Punto_13", "Punto_21"],
  Hex_09: ["Punto_38", "Punto_43", "Punto_33", "Punto_23", "Punto_15", "Punto_28"],
  Hex_10: ["Punto_34", "Punto_44", "Punto_35", "Punto_25", "Punto_16", "Punto_24"],
  Hex_11: ["Punto_35", "Punto_45", "Punto_36", "Punto_26", "Punto_17", "Punto_25"],
  Hex_12: ["Punto_37", "Punto_46", "Punto_38", "Punto_28", "Punto_18", "Punto_27"],
  Hex_13: ["Punto_39", "Punto_47", "Punto_48", "Punto_40", "Punto_30", "Punto_29"],
  Hex_14: ["Punto_41", "Punto_49", "Punto_50", "Punto_42", "Punto_32", "Punto_31"],
  Hex_15: ["Punto_51", "Punto_55", "Punto_47", "Punto_39", "Punto_33", "Punto_43"],
  Hex_16: ["Punto_48", "Punto_56", "Punto_52", "Punto_44", "Punto_34", "Punto_40"],
  Hex_17: ["Punto_53", "Punto_57", "Punto_49", "Punto_41", "Punto_36", "Punto_45"],
  Hex_18: ["Punto_50", "Punto_58", "Punto_54", "Punto_46", "Punto_37", "Punto_42"],
  Hex_19: ["Punto_59", "Punto_60", "Punto_57", "Punto_53", "Punto_52", "Punto_56"],
  Hex_20: ["Punto_60", "Punto_59", "Punto_55", "Punto_51", "Punto_54", "Punto_58"],
  Pent_01: ["Punto_11", "Punto_12", "Punto_04", "Punto_01", "Punto_03"],
  Pent_02: ["Punto_13", "Punto_14", "Punto_06", "Punto_02", "Punto_05"],
  Pent_03: ["Punto_16", "Punto_25", "Punto_17", "Punto_09", "Punto_08"],
  Pent_04: ["Punto_18", "Punto_28", "Punto_15", "Punto_07", "Punto_10"],
  Pent_05: ["Punto_33", "Punto_39", "Punto_29", "Punto_19", "Punto_23"],
  Pent_06: ["Punto_30", "Punto_40", "Punto_34", "Punto_24", "Punto_20"],
  Pent_07: ["Punto_36", "Punto_41", "Punto_31", "Punto_21", "Punto_26"],
  Pent_08: ["Punto_32", "Punto_42", "Punto_37", "Punto_27", "Punto_22"],
  Pent_09: ["Punto_52", "Punto_53", "Punto_45", "Punto_35", "Punto_44"],
  Pent_10: ["Punto_54", "Punto_51", "Punto_43", "Punto_38", "Punto_46"],
  Pent_11: ["Punto_55", "Punto_59", "Punto_56", "Punto_48", "Punto_47"],
  Pent_12: ["Punto_57", "Punto_60", "Punto_58", "Punto_50", "Punto_49"],
};

interface BallonVideoCanvasProps {
  onHoverChange: (hovered: boolean) => void;
  onInteracted: () => void;
}

interface PanelEntry {
  name: string;
  mesh: THREE.Mesh;
  faceMat: THREE.ShaderMaterial;
  edgeMat: THREE.LineBasicMaterial;
  edgeLines: THREE.LineSegments;
  video: HTMLVideoElement;
  pointNames: string[];
  link: string;
  experiment: string;
  progress: { value: number };
}

export function BallonVideoCanvas({ onHoverChange, onInteracted }: BallonVideoCanvasProps) {
  const { readableMode, reducedMotion, motionTime, navigateTo } = useApp();
  const hostRef = useRef<HTMLDivElement>(null);
  const baseColorRef = useRef(new THREE.Color(readableMode ? "#F4F2EE" : "#FFFFFF"));

  useEffect(() => {
    baseColorRef.current.set(readableMode ? "#F4F2EE" : "#FFFFFF");
  }, [readableMode]);

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;
    const g = ensureGsap();

    let disposed = false;
    let isVisible = true;

    const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.toneMapping = THREE.NoToneMapping;
    renderer.setClearAlpha(0);
    const w0 = host.clientWidth || 600;
    const h0 = host.clientHeight || 600;
    renderer.setSize(w0, h0);
    renderer.domElement.style.width = "100%";
    renderer.domElement.style.height = "100%";
    renderer.domElement.style.cursor = "grab";
    host.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(35, w0 / h0, 0.1, 100);
    camera.position.set(0, 0, 6);
    camera.lookAt(0, 0, 0);

    const group = new THREE.Group();
    group.scale.set(0.95, 0.95, 0.95);
    scene.add(group);

    const pointMats = new Map<string, THREE.MeshBasicMaterial>();
    const panels: PanelEntry[] = [];
    const videos: HTMLVideoElement[] = [];
    const videoTextures: THREE.VideoTexture[] = [];
    const pauseTimers = new Map<HTMLVideoElement, ReturnType<typeof setTimeout>>();

    BALLON_VIDEOS.forEach((item) => {
      const video = document.createElement("video");
      video.src = `/assets/videos/ballonVideos/${item.file}`;
      video.crossOrigin = "anonymous";
      video.loop = true;
      video.muted = true;
      video.playsInline = true;
      video.preload = "auto";
      videos.push(video);

      const tex = new THREE.VideoTexture(video);
      tex.colorSpace = THREE.SRGBColorSpace;
      tex.flipY = false;
      videoTextures.push(tex);
    });

    const hoverEdgeMat = new THREE.LineBasicMaterial({
      color: new THREE.Color("#f4392c"),
      depthTest: false,
    });

    const loader = new GLTFLoader();
    loader.load("/assets/models/ball-video.glb", (gltf) => {
      if (disposed) return;

      const entries: [string, THREE.Mesh][] = [];
      gltf.scene.traverse((obj) => {
        if ((obj as THREE.Mesh).isMesh) {
          entries.push([obj.name, obj as THREE.Mesh]);
        }
      });

      // Points
      entries
        .filter(([name]) => name.startsWith("Punto"))
        .forEach(([name, srcMesh]) => {
          const mat = new THREE.MeshBasicMaterial({ color: new THREE.Color("#000000") });
          pointMats.set(name, mat);
          const m = new THREE.Mesh(srcMesh.geometry, mat);
          m.position.copy(srcMesh.position);
          m.rotation.copy(srcMesh.rotation);
          m.scale.copy(srcMesh.scale);
          group.add(m);
        });

      // Hex / Pent panels
      let panelIdx = 0;
      entries
        .filter(([name]) => name.startsWith("Hex") || name.startsWith("Pent"))
        .forEach(([name, srcMesh]) => {
          const vidIdx = panelIdx % BALLON_VIDEOS.length;
          panelIdx++;
          const info = BALLON_VIDEOS[vidIdx];
          const tex = videoTextures[vidIdx];
          const video = videos[vidIdx];
          const progress = { value: 0 };

          const faceMat = new THREE.ShaderMaterial({
            uniforms: {
              uBase: { value: baseColorRef.current },
              uTex: { value: tex },
              uProgress: { value: 0 },
            },
            vertexShader: `
              varying vec2 vUv;
              void main() {
                vUv = uv;
                gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
              }
            `,
            fragmentShader: `
              uniform vec3 uBase;
              uniform sampler2D uTex;
              uniform float uProgress;
              varying vec2 vUv;
              void main() {
                vec4 vid = texture2D(uTex, vUv);
                vec3 col = mix(uBase, vid.rgb, uProgress);
                gl_FragColor = vec4(col, 1.0);
              }
            `,
            polygonOffset: true,
            polygonOffsetFactor: 1,
            polygonOffsetUnits: 1,
            toneMapped: false,
          });

          const faceMesh = new THREE.Mesh(srcMesh.geometry, faceMat);
          faceMesh.name = name;
          faceMesh.position.copy(srcMesh.position);
          faceMesh.rotation.copy(srcMesh.rotation);
          faceMesh.scale.copy(srcMesh.scale);
          group.add(faceMesh);

          const edgesGeo = new THREE.EdgesGeometry(srcMesh.geometry, 15);
          const edgeMat = new THREE.LineBasicMaterial({ color: new THREE.Color("#000000") });
          const edgeLines = new THREE.LineSegments(edgesGeo, edgeMat);
          edgeLines.position.copy(srcMesh.position);
          edgeLines.rotation.copy(srcMesh.rotation);
          edgeLines.scale.copy(srcMesh.scale);
          group.add(edgeLines);

          panels.push({
            name,
            mesh: faceMesh,
            faceMat,
            edgeMat,
            edgeLines,
            video,
            pointNames: PANEL_POINTS[name] ?? [],
            link: info.link,
            experiment: info.experiment,
            progress,
          });
        });
    });

    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2();
    const axisX = new THREE.Vector3(1, 0, 0);
    const axisY = new THREE.Vector3(0, 1, 0);

    let activePanel: PanelEntry | null = null;
    let isDragging = false;
    let wasDragged = false;
    let downX = 0;
    let downY = 0;
    let lastX = 0;
    let lastY = 0;
    let velX = 0;
    let velY = 0;

    const tweenColor = (colorObj: THREE.Color, hex: string) => {
      const target = new THREE.Color(hex);
      g.to(colorObj, {
        r: target.r,
        g: target.g,
        b: target.b,
        duration: motionTime(0.3),
        ease: "fade",
        overwrite: true,
      });
    };

    const enterPanel = (p: PanelEntry) => {
      activePanel = p;
      onHoverChange(true);
      sfx.play("hover");
      p.edgeLines.material = hoverEdgeMat;
      p.edgeLines.renderOrder = 1;
      hoverEdgeMat.color.set("#000000");
      tweenColor(hoverEdgeMat.color, "#f4392c");

      g.to(p.progress, {
        value: 1,
        duration: motionTime(0.5),
        ease: "fade",
        overwrite: true,
        onUpdate: () => {
          p.faceMat.uniforms.uProgress.value = p.progress.value;
        },
      });

      p.pointNames.forEach((pn) => {
        const pm = pointMats.get(pn);
        if (pm) tweenColor(pm.color, "#f4392c");
      });

      if (!reducedMotion) {
        g.to(group.scale, {
          x: 1.05,
          y: 1.05,
          z: 1.05,
          duration: motionTime(0.35),
          ease: "smooth",
          overwrite: true,
        });
      }

      const timer = pauseTimers.get(p.video);
      if (timer) clearTimeout(timer);
      p.video.play().catch(() => {});
    };

    const leavePanel = (p: PanelEntry) => {
      if (activePanel === p) activePanel = null;
      onHoverChange(false);
      p.edgeLines.material = p.edgeMat;
      p.edgeLines.renderOrder = 0;
      p.edgeMat.color.copy(hoverEdgeMat.color);
      tweenColor(p.edgeMat.color, "#000000");

      g.to(p.progress, {
        value: 0,
        duration: motionTime(0.5),
        ease: "fade",
        overwrite: true,
        onUpdate: () => {
          p.faceMat.uniforms.uProgress.value = p.progress.value;
        },
      });

      p.pointNames.forEach((pn) => {
        const pm = pointMats.get(pn);
        if (pm) tweenColor(pm.color, "#000000");
      });

      if (!reducedMotion) {
        g.to(group.scale, {
          x: 0.95,
          y: 0.95,
          z: 0.95,
          duration: motionTime(0.35),
          ease: "smooth",
          overwrite: true,
        });
      }

      const oldTimer = pauseTimers.get(p.video);
      if (oldTimer) clearTimeout(oldTimer);
      p.video.pause();
      pauseTimers.set(
        p.video,
        setTimeout(() => {
          if (activePanel?.video !== p.video) {
            p.video.currentTime = 0;
          }
        }, 1000)
      );
    };

    const hitTest = (clientX: number, clientY: number) => {
      const rect = renderer.domElement.getBoundingClientRect();
      pointer.set(
        ((clientX - rect.left) / rect.width) * 2 - 1,
        -((clientY - rect.top) / rect.height) * 2 + 1
      );
      raycaster.setFromCamera(pointer, camera);
      const meshes = panels.map((p) => p.mesh);
      return raycaster.intersectObjects(meshes, false);
    };

    const onPointerMove = (e: PointerEvent) => {
      if (isDragging) {
        velX += (e.clientX - lastX) * 0.01;
        velY += (e.clientY - lastY) * 0.01;
        lastX = e.clientX;
        lastY = e.clientY;
        if (Math.hypot(e.clientX - downX, e.clientY - downY) > 6) {
          onInteracted();
        }
      }

      const hits = hitTest(e.clientX, e.clientY);
      const hitName = hits[0]?.object.name;
      const matched = panels.find((p) => p.name === hitName) ?? null;
      if (matched !== activePanel) {
        if (activePanel) leavePanel(activePanel);
        if (matched) enterPanel(matched);
      }
    };

    const onPointerDown = (e: PointerEvent) => {
      downX = e.clientX;
      downY = e.clientY;
      wasDragged = false;
      const hits = hitTest(e.clientX, e.clientY);
      if (hits.length > 0 && !reducedMotion) {
        isDragging = true;
        lastX = e.clientX;
        lastY = e.clientY;
        renderer.domElement.style.cursor = "grabbing";
      }
    };

    const onPointerUp = (e: PointerEvent) => {
      wasDragged = Math.hypot(e.clientX - downX, e.clientY - downY) > 6;
      isDragging = false;
      renderer.domElement.style.cursor = "grab";
    };

    const onPointerLeave = () => {
      if (activePanel) {
        leavePanel(activePanel);
      }
    };

    const onClick = (e: MouseEvent) => {
      if (wasDragged) return;
      const hits = hitTest(e.clientX, e.clientY);
      const hitName = hits[0]?.object.name;
      const matched = panels.find((p) => p.name === hitName);
      if (matched) {
        sfx.play("clickSpecial");
        const dest = matched.experiment
          ? `${matched.link}?experiment=${encodeURIComponent(matched.experiment)}`
          : matched.link;
        navigateTo(dest);
      }
    };

    renderer.domElement.addEventListener("pointermove", onPointerMove);
    renderer.domElement.addEventListener("pointerdown", onPointerDown);
    renderer.domElement.addEventListener("pointerleave", onPointerLeave);
    renderer.domElement.addEventListener("click", onClick);
    window.addEventListener("pointerup", onPointerUp);

    const io = new IntersectionObserver(
      (entries) => {
        isVisible = entries[0]?.isIntersecting ?? true;
        if (!isVisible) {
          videos.forEach((v) => v.pause());
        }
      },
      { threshold: 0.05 }
    );
    io.observe(host);

    const onResize = () => {
      if (!host) return;
      const w = host.clientWidth || 600;
      const h = host.clientHeight || 600;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener("resize", onResize);

    const idleSpeed = (Math.PI * 2) / 30;
    let prevTime = performance.now();
    let rafId = 0;

    const animate = (now: number) => {
      rafId = requestAnimationFrame(animate);
      const dt = Math.min((now - prevTime) / 1000, 0.1);
      prevTime = now;

      if (!isVisible) return;

      if (!reducedMotion) {
        if (velX || velY) {
          const damp = 1 - Math.pow(0.95, dt * 60);
          group.rotateOnWorldAxis(axisY, velX * damp);
          group.rotateOnWorldAxis(axisX, velY * damp);
          velX = Math.abs(velX) < 1e-4 ? 0 : velX * (1 - damp);
          velY = Math.abs(velY) < 1e-4 ? 0 : velY * (1 - damp);
        }
        if (!isDragging) {
          group.rotation.x -= idleSpeed * dt;
          group.rotation.y += idleSpeed * dt;
        }
      }

      renderer.render(scene, camera);
    };
    rafId = requestAnimationFrame(animate);

    return () => {
      disposed = true;
      cancelAnimationFrame(rafId);
      io.disconnect();
      window.removeEventListener("resize", onResize);
      window.removeEventListener("pointerup", onPointerUp);
      renderer.domElement.removeEventListener("pointermove", onPointerMove);
      renderer.domElement.removeEventListener("pointerdown", onPointerDown);
      renderer.domElement.removeEventListener("pointerleave", onPointerLeave);
      renderer.domElement.removeEventListener("click", onClick);

      pauseTimers.forEach(clearTimeout);
      panels.forEach((p) => {
        p.edgeLines.geometry.dispose();
        p.edgeMat.dispose();
        p.faceMat.dispose();
      });
      pointMats.forEach((m) => m.dispose());
      hoverEdgeMat.dispose();
      videoTextures.forEach((t) => t.dispose());
      videos.forEach((v) => {
        v.pause();
        v.removeAttribute("src");
        v.load();
      });
      renderer.dispose();
      renderer.domElement.remove();
    };
  }, [reducedMotion, motionTime, navigateTo, onHoverChange, onInteracted]);

  return <div ref={hostRef} className="w-full h-full" />;
}
