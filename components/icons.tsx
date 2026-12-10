import * as React from "react";

import { IconSvgProps } from "@/lib/types";

/**
 * Emblema Polaris — Estrela Polar inscrita em um octógono/d20 facetado.
 */
export const Logo: React.FC<IconSvgProps> = ({
  size = 36,
  width,
  height,
  ...props
}) => (
  <svg
    aria-hidden="true"
    fill="none"
    height={height || size}
    viewBox="0 0 40 40"
    width={width || size}
    xmlns="http://www.w3.org/2000/svg"
    {...props}
  >
    {/* Moldura hexagonal/d20 */}
    <path
      d="M20 3.2L34.5 11.6V28.4L20 36.8L5.5 28.4V11.6L20 3.2Z"
      stroke="currentColor"
      strokeLinejoin="round"
      strokeOpacity="0.88"
      strokeWidth="2.1"
    />
    {/* Facetas internas sutis */}
    <path
      d="M20 3.2V9.5M34.5 11.6L28.8 14.9M34.5 28.4L28.8 25.1M20 36.8V30.5M5.5 28.4L11.2 25.1M5.5 11.6L11.2 14.9"
      stroke="currentColor"
      strokeLinecap="round"
      strokeOpacity="0.35"
      strokeWidth="1.4"
    />
    {/* Estrela Polaris de 4 pontas */}
    <path
      d="M20 9.8L22.55 17.45L30.2 20L22.55 22.55L20 30.2L17.45 22.55L9.8 20L17.45 17.45L20 9.8Z"
      fill="currentColor"
    />
    {/* Núcleo luminoso */}
    <circle cx="20" cy="20" fill="var(--background, #0d0b11)" r="2.1" />
  </svg>
);

export const MoonFilledIcon = ({
  size = 24,
  width,
  height,
  ...props
}: IconSvgProps) => (
  <svg
    aria-hidden="true"
    focusable="false"
    height={size || height}
    role="presentation"
    viewBox="0 0 24 24"
    width={size || width}
    {...props}
  >
    <path
      d="M21.53 15.93c-.16-.27-.61-.69-1.73-.49a8.46 8.46 0 01-1.88.13 8.409 8.409 0 01-5.91-2.82 8.068 8.068 0 01-1.44-8.66c.44-1.01.13-1.54-.09-1.76s-.77-.55-1.83-.11a10.318 10.318 0 00-6.32 10.21 10.475 10.475 0 007.04 8.99 10 10 0 002.89.55c.16.01.32.02.48.02a10.5 10.5 0 008.47-4.27c.67-.93.49-1.519.32-1.79z"
      fill="currentColor"
    />
  </svg>
);

export const SunFilledIcon = ({
  size = 24,
  width,
  height,
  ...props
}: IconSvgProps) => (
  <svg
    aria-hidden="true"
    focusable="false"
    height={size || height}
    role="presentation"
    viewBox="0 0 24 24"
    width={size || width}
    {...props}
  >
    <g fill="currentColor">
      <path d="M19 12a7 7 0 11-7-7 7 7 0 017 7z" />
      <path d="M12 22.96a.969.969 0 01-1-.96v-.08a1 1 0 012 0 1.038 1.038 0 01-1 1.04zm7.14-2.82a1.024 1.024 0 01-.71-.29l-.13-.13a1 1 0 011.41-1.41l.13.13a1 1 0 010 1.41.984.984 0 01-.7.29zm-14.28 0a1.024 1.024 0 01-.71-.29 1 1 0 010-1.41l.13-.13a1 1 0 011.41 1.41l-.13.13a1 1 0 01-.7.29zM22 13h-.08a1 1 0 010-2 1.038 1.038 0 011.04 1 .969.969 0 01-.96 1zM2.08 13H2a1 1 0 010-2 1.038 1.038 0 011.04 1 .969.969 0 01-.96 1zm16.93-7.01a1.024 1.024 0 01-.71-.29 1 1 0 010-1.41l.13-.13a1 1 0 011.41 1.41l-.13.13a.984.984 0 01-.7.29zm-14.02 0a1.024 1.024 0 01-.71-.29l-.13-.14a1 1 0 011.41-1.41l.13.13a1 1 0 010 1.41.97.97 0 01-.7.3zM12 3.04a.969.969 0 01-1-.96V2a1 1 0 012 0 1.038 1.038 0 01-1 1.04z" />
    </g>
  </svg>
);
