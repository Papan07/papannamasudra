"use client";

import React, { useEffect, useRef, useState } from "react";
import { useApp } from "../context/AppContext";
import { sfx } from "../lib/sfx";

interface AppButtonProps {
  label: string;
  to?: string;
  type?: "button" | "submit" | "reset";
  disabled?: boolean;
  className?: string;
  onClick?: () => void;
}

export function AppButton({
  label,
  to,
  type = "button",
  disabled = false,
  className = "",
  onClick,
}: AppButtonProps) {
  const { navigateTo } = useApp();
  const detailRef = useRef<HTMLSpanElement>(null);
  const [detailWidth, setDetailWidth] = useState(0);

  useEffect(() => {
    const measure = () => {
      if (detailRef.current) {
        setDetailWidth(detailRef.current.getBoundingClientRect().width);
      }
    };
    measure();
    window.addEventListener("resize", measure);
    return () => window.removeEventListener("resize", measure);
  }, [label]);

  const sharedClass = `relative overflow-hidden px-4 md:px-8 py-4 md:py-5 w-fit text-button group transition-colors-custom cursor-pointer ${className}`;
  const style = { "--detail-width": `${detailWidth}px` } as React.CSSProperties;

  const inner = (
    <>
      <span
        ref={detailRef}
        className="inline-block opacity-translate-fast-transition group-hover:-translate-x-(--detail-width) group-hover:opacity-0"
      >
        &gt;&gt;
      </span>
      {" \u00A0 "}
      <span className="inline-block transform-fast-transition group-hover:-translate-x-(--detail-width)">
        {label}
      </span>
      <span className="absolute h-fit top-0 bottom-0 my-auto right-0 opacity-translate-fast-transition opacity-0 group-hover:-translate-x-(--detail-width) group-hover:opacity-100">
        &gt;&gt;
      </span>
    </>
  );

  if (to) {
    return (
      <a
        href={to}
        onClick={(e) => {
          e.preventDefault();
          sfx.play("click");
          navigateTo(to);
        }}
        onMouseEnter={(e) => sfx.playForTarget("hover", e.currentTarget)}
        className={sharedClass}
        style={style}
      >
        {inner}
      </a>
    );
  }

  return (
    <button
      type={type}
      disabled={disabled}
      onClick={() => {
        sfx.play("click");
        onClick?.();
      }}
      onMouseEnter={(e) => sfx.playForTarget("hover", e.currentTarget)}
      className={sharedClass}
      style={style}
    >
      {inner}
    </button>
  );
}
