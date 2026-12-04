"use client";

import React from "react";

import { Card } from "./Card";
import { CardBody } from "./CardBody";

import { cn } from "@/lib/utils";

type CorSemaforo = "primary" | "information" | "success" | "warning" | "danger";

const corBorda: Record<CorSemaforo, string> = {
  primary: "border-l-primary",
  information: "border-l-information",
  success: "border-l-success",
  warning: "border-l-attention",
  danger: "border-l-danger",
};

const corTexto: Record<CorSemaforo, string> = {
  primary: "text-primary",
  information: "text-information",
  success: "text-success",
  warning: "text-attention",
  danger: "text-danger",
};

const corBarra: Record<CorSemaforo, string> = {
  primary: "bg-primary/20",
  information: "bg-information/20",
  success: "bg-success/20",
  warning: "bg-attention/20",
  danger: "bg-danger/20",
};

export interface CardKpiBadgeProps {
  titulo: string;
  valor: string | number;
  cor?: CorSemaforo;
  className?: string;
}

export const CardKpiBadge = ({
  titulo,
  valor,
  cor = "primary",
  className,
}: CardKpiBadgeProps) => {
  return (
    <Card
      className={cn(
        "border-l-4 bg-white/80 backdrop-blur-sm dark:bg-card dark:backdrop-blur-none",
        corBorda[cor],
        className,
      )}
    >
      <CardBody className="flex flex-col gap-3 p-5">
        <span className="text-sm leading-snug text-text-secondary">
          {titulo}
        </span>
        <span className={cn("text-4xl font-bold leading-none", corTexto[cor])}>
          {valor}
        </span>
        <div className={cn("h-1 w-12 rounded-full", corBarra[cor])} />
      </CardBody>
    </Card>
  );
};
