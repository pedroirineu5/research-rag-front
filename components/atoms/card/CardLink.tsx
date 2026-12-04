"use client";

import React from "react";
import Link from "next/link";

import { Raio, Sombra, raioClasses, sombraClasses } from "./types";

import { cn } from "@/lib/utils";

type Cor =
  | "primary"
  | "secondary"
  | "success"
  | "warning"
  | "danger"
  | "default";

const corIcone: Record<Cor, string> = {
  primary: "text-primary",
  secondary: "text-secondary",
  success: "text-success",
  warning: "text-warning",
  danger: "text-danger",
  default: "text-default-500",
};

export interface CardLinkProps {
  href: string;
  icone: React.ReactNode;
  titulo: string;
  /** Cor do ícone e do título. Padrão: "primary" */
  cor?: Cor;
  children?: React.ReactNode;
  shadow?: Sombra;
  radius?: Raio;
  className?: string;
  classNameIcone?: string;
  classNameTitulo?: string;
}

export const CardLink = ({
  href,
  icone,
  titulo,
  cor = "primary",
  children,
  shadow = "sm",
  radius = "lg",
  className,
  classNameIcone,
  classNameTitulo,
}: CardLinkProps) => {
  return (
    <Link
      className={cn(
        "flex items-center gap-3 px-4 py-3 min-h-22",
        "bg-white/80 backdrop-blur-sm dark:bg-card dark:backdrop-blur-none",
        "text-text-primary",
        "border border-neutral/10 dark:border-neutral/20",
        "select-none cursor-pointer",
        "transition-all duration-200 ease-in-out",
        "hover:-translate-y-0.5 hover:border-primary/30 hover:bg-primary/5 hover:shadow-md",
        "active:translate-y-0 active:scale-[0.98]",
        "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-background",
        sombraClasses[shadow],
        raioClasses[radius],
        className,
      )}
      href={href}
    >
      <span
        className={cn(
          "flex items-center justify-center shrink-0",
          corIcone[cor],
          classNameIcone,
        )}
      >
        {icone}
      </span>
      <span className="flex flex-col min-w-0 overflow-hidden">
        <span
          className={cn(
            "text-base font-semibold text-foreground leading-tight wrap-break-word",
            classNameTitulo,
          )}
        >
          {titulo}
        </span>
        {children && (
          <span className="text-xs text-default-400 leading-tight">
            {children}
          </span>
        )}
      </span>
    </Link>
  );
};
