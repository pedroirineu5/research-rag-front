"use client";

import React from "react";
import { CheckIcon } from "lucide-react";
import { cn } from "@heroui/react";

export interface StepperStep {
  label: string;
  description?: string;
}

interface StepperProps {
  steps: StepperStep[];
  currentStep: number; // 0-based index
  orientation?: "horizontal" | "vertical";
  className?: string;
}

export default function Stepper({
  steps,
  currentStep,
  orientation = "horizontal",
  className,
}: StepperProps) {
  const isVertical = orientation === "vertical";

  return (
    <div
      aria-label="Progresso das etapas"
      className={cn(
        isVertical ? "flex flex-col gap-0" : "flex items-start gap-0",
        className,
      )}
      role="list"
    >
      {steps.map((step, index) => {
        const isCompleted = index < currentStep;
        const isActive = index === currentStep;
        const isLast = index === steps.length - 1;

        // Círculo (w-9 = 36px) — usado para alinhar a linha conectora no eixo.
        const circulo = (
          <div
            className={cn(
              "flex items-center justify-center rounded-full shrink-0 font-semibold text-sm transition-colors duration-300",
              "w-9 h-9",
              isCompleted && "bg-primary text-primary-foreground",
              isActive &&
                "bg-primary text-primary-foreground ring-4 ring-primary/20",
              !isCompleted &&
                !isActive &&
                "bg-default-100 text-default-500 border-2 border-default-200",
            )}
          >
            {isCompleted ? (
              <CheckIcon className="w-4 h-4" />
            ) : (
              <span>{index + 1}</span>
            )}
          </div>
        );

        const rotulo = (
          <>
            <p
              className={cn(
                "text-sm font-medium leading-tight",
                isActive && "text-primary",
                isCompleted && "text-default-700",
                !isActive && !isCompleted && "text-default-500",
              )}
            >
              {step.label}
            </p>
            {step.description && (
              <p className="text-xs text-default-500 mt-0.5">
                {step.description}
              </p>
            )}
          </>
        );

        if (isVertical) {
          return (
            <div
              key={index}
              aria-current={isActive ? "step" : undefined}
              className={cn("flex flex-row", !isLast && "flex-1")}
              role="listitem"
            >
              <div className="flex flex-col items-center">
                {circulo}
                {!isLast && (
                  <div
                    className={cn(
                      "w-0.5 flex-1 min-h-8 my-1 transition-colors duration-300",
                      isCompleted ? "bg-primary" : "bg-default-200",
                    )}
                  />
                )}
              </div>
              <div className="ml-3 pb-6">{rotulo}</div>
            </div>
          );
        }

        // Horizontal: cada passo ocupa a mesma fração da largura e o conteúdo
        // (círculo + rótulo) fica centralizado nela. A linha conectora é
        // absoluta, ligando o centro deste círculo ao do próximo.
        return (
          <div
            key={index}
            aria-current={isActive ? "step" : undefined}
            className="relative flex flex-1 flex-col items-center"
            role="listitem"
          >
            {!isLast && (
              <div
                className={cn(
                  "absolute left-1/2 top-4.5 h-0.5 w-full -translate-y-1/2 transition-colors duration-300",
                  isCompleted ? "bg-primary" : "bg-default-200",
                )}
              />
            )}

            <div className="relative z-10">{circulo}</div>

            <div className="mt-2 px-1 text-center">{rotulo}</div>
          </div>
        );
      })}
    </div>
  );
}
