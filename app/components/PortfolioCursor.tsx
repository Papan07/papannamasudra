"use client";

import React, { useEffect, useRef } from "react";
import { useApp } from "../context/AppContext";

interface ClickPulse {
  x: number;
  y: number;
  age: number;
  maxAge: number;
  isCanvas: boolean;
}

/**
 * Portfolio-matched kinetic cursor overlay:
 * - Smooth spring-lagged Swiss corner-bracket reticle (`[ ]`) with `mix-blend-difference`
 * - Expands and shifts to brand red (`#f4392c`) / blue (`#3a5dae`) when hovering interactive controls or 3D canvases
 * - Emits crisp square shockwaves on click matching the PixelStair / CAD grid aesthetic
 */
export function PortfolioCursor() {
  const { reducedMotion } = useApp();
  const frameRef = useRef<HTMLDivElement>(null);
  const dotRef = useRef<HTMLDivElement>(null);
  const pulseCanvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const frame = frameRef.current;
    const dot = dotRef.current;
    const canvas = pulseCanvasRef.current;
    if (!frame || !dot || !canvas || reducedMotion) return;

    const isFinePointer = window.matchMedia("(pointer: fine)").matches;
    if (!isFinePointer) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let width = window.innerWidth;
    let height = window.innerHeight;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    window.addEventListener("resize", resize);

    let targetX = -100;
    let targetY = -100;
    let curX = -100;
    let curY = -100;
    let curScale = 1;
    let curRotate = 0;
    let visible = false;
    let isInteractive = false;
    let isCanvas = false;
    let isPressed = false;
    let rafId = 0;
    let lastTime = performance.now();

    const pulses: ClickPulse[] = [];

    const setVisibility = (show: boolean) => {
      visible = show;
      frame.style.opacity = show ? "1" : "0";
      dot.style.opacity = show ? "1" : "0";
    };

    const tick = (now: number) => {
      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;

      // Smooth spring follow for outer bracket frame
      const followFactor = 1 - Math.exp(-16 * dt);
      curX += (targetX - curX) * followFactor;
      curY += (targetY - curY) * followFactor;

      const vx = targetX - curX;
      const vy = targetY - curY;
      const speed = Math.hypot(vx, vy);

      const targetScale = isPressed ? 0.78 : isInteractive ? 1.42 : isCanvas ? 1.58 : 1;
      const targetRotate = isInteractive ? 45 : 0;

      curScale += (targetScale - curScale) * (1 - Math.exp(-14 * dt));
      curRotate += (targetRotate - curRotate) * (1 - Math.exp(-14 * dt));

      // Subtle kinetic stretch along movement axis on quick sweeps
      const velocityStretch = Math.min(0.16, speed * 0.0025);
      const sx = curScale * (1 + velocityStretch);
      const sy = curScale * (1 - velocityStretch * 0.5);

      dot.style.transform = `translate3d(${targetX}px, ${targetY}px, 0) translate(-50%, -50%) scale(${
        isPressed ? 1.5 : 1
      })`;
      frame.style.transform = `translate3d(${curX}px, ${curY}px, 0) translate(-50%, -50%) rotate(${curRotate.toFixed(
        2
      )}deg) scale(${sx.toFixed(3)}, ${sy.toFixed(3)})`;

      // Update border accent states cleanly
      frame.dataset.state = isInteractive ? "interactive" : isCanvas ? "canvas" : "default";

      // Draw crisp square shockwave pulses on click
      ctx.clearRect(0, 0, width, height);
      for (let i = pulses.length - 1; i >= 0; i--) {
        const p = pulses[i];
        p.age += dt;
        const progress = p.age / p.maxAge;
        if (progress >= 1) {
          pulses.splice(i, 1);
          continue;
        }

        const eased = 1 - Math.pow(1 - progress, 3);
        const size = 16 + eased * 44;
        const alpha = (1 - progress) * 0.85;
        const color = p.isCanvas ? `rgba(58, 93, 174, ${alpha})` : `rgba(244, 57, 44, ${alpha})`;

        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.strokeStyle = color;
        ctx.lineWidth = 1.4 * (1 - progress * 0.5);
        ctx.strokeRect(-size / 2, -size / 2, size, size);

        // 4 pixel-square sparks at corners matching PixelStair motif
        const spark = Math.max(1.5, 3.5 * (1 - progress));
        const offset = size / 2 + eased * 8;
        ctx.fillStyle = color;
        ctx.fillRect(-offset - spark / 2, -offset - spark / 2, spark, spark);
        ctx.fillRect(offset - spark / 2, -offset - spark / 2, spark, spark);
        ctx.fillRect(-offset - spark / 2, offset - spark / 2, spark, spark);
        ctx.fillRect(offset - spark / 2, offset - spark / 2, spark, spark);
        ctx.restore();
      }

      const settled =
        Math.abs(targetX - curX) < 0.15 &&
        Math.abs(targetY - curY) < 0.15 &&
        Math.abs(targetScale - curScale) < 0.01 &&
        Math.abs(targetRotate - curRotate) < 0.1 &&
        pulses.length === 0;

      if (!settled) {
        rafId = requestAnimationFrame(tick);
      } else {
        rafId = 0;
      }
    };

    const startLoop = () => {
      if (rafId) return;
      lastTime = performance.now();
      rafId = requestAnimationFrame(tick);
    };

    const updateHoverContext = (target: EventTarget | null) => {
      if (!(target instanceof Element)) {
        isInteractive = false;
        isCanvas = false;
        return;
      }
      isCanvas = Boolean(target.closest("canvas"));
      isInteractive = Boolean(
        target.closest(
          'a, button, [role="button"], input, textarea, select, [data-grigoletti-row], [data-grigoletti-faq-row]'
        )
      );
    };

    const onPointerMove = (e: PointerEvent) => {
      if (e.pointerType === "touch") return;
      if (!visible) {
        curX = e.clientX;
        curY = e.clientY;
        setVisibility(true);
      }
      targetX = e.clientX;
      targetY = e.clientY;
      updateHoverContext(e.target);
      startLoop();
    };

    const onPointerDown = (e: PointerEvent) => {
      if (e.pointerType === "touch") return;
      isPressed = true;
      updateHoverContext(e.target);
      pulses.push({
        x: e.clientX,
        y: e.clientY,
        age: 0,
        maxAge: 0.42,
        isCanvas,
      });
      startLoop();
    };

    const onPointerUp = () => {
      isPressed = false;
      startLoop();
    };

    const onPointerLeave = () => {
      setVisibility(false);
    };

    window.addEventListener("pointermove", onPointerMove, { passive: true });
    window.addEventListener("pointerdown", onPointerDown, { passive: true });
    window.addEventListener("pointerup", onPointerUp, { passive: true });
    document.addEventListener("mouseleave", onPointerLeave);

    return () => {
      window.removeEventListener("resize", resize);
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerdown", onPointerDown);
      window.removeEventListener("pointerup", onPointerUp);
      document.removeEventListener("mouseleave", onPointerLeave);
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, [reducedMotion]);

  if (reducedMotion) return null;

  return (
    <>
      <canvas
        ref={pulseCanvasRef}
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-140"
      />

      {/* Precision center pixel dot (auto-inverts against light/dark/green sections) */}
      <div
        ref={dotRef}
        aria-hidden="true"
        className="pointer-events-none fixed top-0 left-0 z-140 w-1.5 h-1.5 bg-white mix-blend-difference opacity-0 transition-opacity duration-200"
      />

      {/* Lagged Swiss L-bracket square reticle */}
      <div
        ref={frameRef}
        aria-hidden="true"
        data-state="default"
        className="pointer-events-none fixed top-0 left-0 z-140 w-7 h-7 opacity-0 transition-opacity duration-200 mix-blend-difference text-white data-[state=interactive]:mix-blend-normal data-[state=interactive]:text-[#f4392c] data-[state=canvas]:mix-blend-normal data-[state=canvas]:text-[#3a5dae]"
      >
        <span className="absolute top-0 left-0 w-2 h-2 border-t-[1.5px] border-l-[1.5px] border-current" />
        <span className="absolute top-0 right-0 w-2 h-2 border-t-[1.5px] border-r-[1.5px] border-current" />
        <span className="absolute bottom-0 left-0 w-2 h-2 border-b-[1.5px] border-l-[1.5px] border-current" />
        <span className="absolute bottom-0 right-0 w-2 h-2 border-b-[1.5px] border-r-[1.5px] border-current" />
      </div>
    </>
  );
}
