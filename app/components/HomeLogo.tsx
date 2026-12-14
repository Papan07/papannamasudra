"use client";

import React from "react";
import Link from "next/link";
import { useApp } from "../context/AppContext";
import { sfx } from "../lib/sfx";

interface HomeLogoProps {
  className?: string;
  isLight?: boolean;
}

export function HomeLogo({ className = "", isLight = false }: HomeLogoProps) {
  const { isRouteDark, navigateTo, t } = useApp();
  const colorClass = isRouteDark || isLight ? "text-light" : "text-black";

  return (
    <Link
      href="/"
      aria-label={t.nav.home}
      onClick={(e) => {
        e.preventDefault();
        sfx.play("click");
        navigateTo("/");
      }}
      onMouseEnter={(e) => sfx.playForTarget("hover", e.currentTarget)}
      className={`group hover-link-color-transition ${colorClass} ${className}`}
    >
      <svg
        className="home-logo overflow-visible"
        width="100%"
        viewBox="0 0 169 206.789"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        focusable="false"
      >
        <path
          fillRule="evenodd"
          clipRule="evenodd"
          d="M33.6567 26.9241H67.3098L77.3618 36.9761V56.2499L67.3098 66.3019H47.1187V89.9286H33.6567ZM47.1187 39.9381H61.7458L63.8998 42.0921V51.1339L61.7458 53.2879H47.1187Z"
          fill="currentColor"
        />
        <path
          d="M90.8240 26.9241H104.2860L121.0710 61.1522V26.9241H134.5330V89.9286H121.0710L104.2860 55.7005V89.9286H90.8240Z"
          fill="currentColor"
        />
        <path
          d="M124.481 103.391L134.532 113.443V156.34L124.481 166.392H91.7227V103.391H124.481ZM104.286 154.277H119.364L121.966 151.583V118.378L119.364 115.506H104.286V154.277Z"
          fill="currentColor"
        />
        <path
          d="M47.1153 119.0985L49.2693 116.4054H61.9243L63.8093 119.0985V123.4948H77.2713L77.3623 113.4429L67.3103 103.3910H43.7053L33.6533 113.4429V134.6235L63.8093 145.4835L63.9003 150.6885L61.9243 153.3815H49.2693L47.2063 150.6885V146.2915H33.7443L33.6533 156.3435L43.7053 166.3955H67.3103L77.3623 156.3435V135.2535L47.2063 124.3938L47.1153 119.0985Z"
          fill="currentColor"
        />
        <path
          className="transform-fast-transition group-hover:translate-y-[-25%]"
          d="M13.462 40.386V13.462H154.724V40.386H168.186V0H0V40.386H13.462Z"
          fill="#F9423A"
        />
        <path
          className="transform-fast-transition group-hover:translate-y-[25%]"
          d="M154.724 152.93V166.392L141.262 179.854H111.019L97.5567 179.865L84.1057 193.316L84.0948 193.327L70.6327 179.865L57.1707 179.854H26.9276L13.4656 166.392V152.93H0V173.121L20.1985 193.316H63.8926L77.3619 206.789H90.8239L104.297 193.316H147.995L154.724 186.587L161.453 179.854L168.186 173.121V152.93H154.724Z"
          fill="#3A5DAE"
        />
      </svg>
    </Link>
  );
}
