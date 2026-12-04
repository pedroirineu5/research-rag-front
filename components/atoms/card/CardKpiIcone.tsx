"use client";

import React from "react";

import { Card } from "./Card";
import { CardBody } from "./CardBody";

import { cn } from "@/lib/utils";

type Cor =
  | "primary"
  | "secondary"
  | "success"
  | "warning"
  | "danger"
  | "default";

const corIconeFundo: Record<Cor, string> = {
  primary: "bg-primary/10 text-primary",
  secondary: "bg-secondary/10 text-secondary",
  success: "bg-success/10 text-success",
  warning: "bg-attention/10 text-attention",
  danger: "bg-danger/10 text-danger",
  default: "bg-neutral/10 text-text-secondary",
};

const corValor: Record<Cor, string> = {
  primary: "text-primary",
  secondary: "text-secondary",
  success: "text-success",
  warning: "text-attention",
  danger: "text-danger",
  default: "text-text-primary",
};

const corBorda: Record<Cor, string> = {
  primary: "border-l-primary",
  secondary: "border-l-secondary",
  success: "border-l-success",
  warning: "border-l-attention",
  danger: "border-l-danger",
  default: "border-l-neutral/30",
};

export interface CardKpiIconeProps {
  titulo: string;
  valor: string | number;
  icone: React.ReactNode;
  cor?: Cor;
  className?: string;
}

export const CardKpiIcone = ({
  titulo,
  valor,
  icone,
  cor = "primary",
  className,
}: CardKpiIconeProps) => {
  return (
    <Card
      className={cn(
        "border-l-4 bg-white/80 backdrop-blur-sm dark:bg-card dark:backdrop-blur-none",
        corBorda[cor],
        className,
      )}
    >
      <CardBody className="flex flex-col gap-3 p-5">
        <div className="flex items-center justify-between gap-2">
          <span className="text-sm leading-snug text-text-secondary">
            {titulo}
          </span>
          <div
            className={cn(
              "flex shrink-0 items-center justify-center rounded-lg p-2",
              corIconeFundo[cor],
            )}
          >
            {icone}
          </div>
        </div>
        <span className={cn("text-4xl font-bold leading-none", corValor[cor])}>
          {valor}
        </span>
      </CardBody>
    </Card>
  );
};
