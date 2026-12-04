"use client";

/**
 * Alerta informativo (não é erro). Usado para avisos de contexto que precisam
 * de destaque — ex.: o aviso de salvamento automático por etapa no wizard.
 */

import type { ReactNode } from "react";

import { Info } from "lucide-react";

interface AlertInfoProps {
  children: ReactNode;
}

export function AlertInfo({ children }: AlertInfoProps) {
  return (
    <div className="flex items-start gap-2.5 rounded-xl border border-primary-200 bg-primary-50/60 px-4 py-3 text-sm text-primary-700">
      <Info className="mt-0.5 shrink-0" size={16} />
      <span>{children}</span>
    </div>
  );
}
