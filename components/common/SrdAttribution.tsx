"use client";

import React from "react";
import clsx from "clsx";

import { siteConfig } from "@/config/site";

interface SrdAttributionProps {
  compact?: boolean;
  className?: string;
}

export function SrdAttribution({
  compact = false,
  className,
}: SrdAttributionProps) {
  if (compact) {
    return (
      <p
        className={clsx(
          "text-[11px] leading-relaxed text-text-muted",
          className,
        )}
      >
        Inclui material do{" "}
        <a
          className="font-medium text-primary underline-offset-2 hover:underline dark:text-secondary"
          href={siteConfig.srdUrl}
          rel="noopener noreferrer"
          target="_blank"
        >
          System Reference Document 5.2.1 (“SRD 5.2.1”)
        </a>{" "}
        por Wizards of the Coast LLC, sob{" "}
        <a
          className="font-medium text-primary underline-offset-2 hover:underline dark:text-secondary"
          href={siteConfig.ccByUrl}
          rel="noopener noreferrer"
          target="_blank"
        >
          CC BY 4.0
        </a>
        .
      </p>
    );
  }

  return (
    <p
      className={clsx("text-xs leading-relaxed text-text-secondary", className)}
    >
      This work includes material from the System Reference Document 5.2.1 (“SRD
      5.2.1”) by Wizards of the Coast LLC, available at{" "}
      <a
        className="font-medium text-primary underline-offset-2 hover:underline dark:text-secondary"
        href={siteConfig.srdUrl}
        rel="noopener noreferrer"
        target="_blank"
      >
        {siteConfig.srdUrl}
      </a>
      . The SRD 5.2.1 is licensed under the Creative Commons Attribution 4.0
      International License, available at{" "}
      <a
        className="font-medium text-primary underline-offset-2 hover:underline dark:text-secondary"
        href={siteConfig.ccByUrl}
        rel="noopener noreferrer"
        target="_blank"
      >
        {siteConfig.ccByUrl}
      </a>
      .
    </p>
  );
}

export default SrdAttribution;
