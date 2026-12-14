import React from "react";

interface PixelStairProps {
  className?: string;
  flip?: boolean;
}

export function PixelStair({ className = "", flip = false }: PixelStairProps) {
  return (
    <svg
      className={className}
      aria-hidden="true"
      focusable="false"
      width="100%"
      viewBox="0 0 30 20"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      {flip ? (
        <>
          <path d="M30 10L30 1.31134e-06L20 8.74228e-07L20 10L30 10Z" fill="currentColor" />
          <path d="M20 20L20 10L10 10L10 20L20 20Z" fill="currentColor" />
          <path d="M10 10L10 4.37114e-07L0 0L-4.37114e-07 10L10 10Z" fill="currentColor" />
        </>
      ) : (
        <>
          <path d="M30 10L30 20L20 20L20 10L30 10Z" fill="currentColor" />
          <path d="M20 1.03312e-06L20 10L10 10L10 1.47023e-06L20 1.03312e-06Z" fill="currentColor" />
          <path d="M10 10L10 20L0 20L-4.37114e-07 10L10 10Z" fill="currentColor" />
        </>
      )}
    </svg>
  );
}
