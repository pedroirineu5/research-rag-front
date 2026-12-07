"use client";

import { Minus, Plus } from "lucide-react";

import {
  ESCALA_FONTE_MAX,
  ESCALA_FONTE_MIN,
  useAccessibilityStore,
} from "@/stores/accessibilityStore";

/** Controle A- / A+ de tamanho de fonte, para o dropdown de Configurações. */
export default function FontSizeControl() {
  const fontScale = useAccessibilityStore((state) => state.fontScale);
  const increaseFontSize = useAccessibilityStore(
    (state) => state.increaseFontSize,
  );
  const decreaseFontSize = useAccessibilityStore(
    (state) => state.decreaseFontSize,
  );

  return (
    <div
      aria-label="Tamanho da fonte"
      className="flex items-center gap-1"
      role="group"
    >
      <button
        aria-label="Diminuir fonte"
        className="rounded p-1 text-primary hover:bg-black/5 disabled:opacity-30 dark:text-white/80 dark:hover:bg-white/10"
        disabled={fontScale <= ESCALA_FONTE_MIN}
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          decreaseFontSize();
        }}
      >
        <Minus size={14} />
      </button>
      <span className="w-9 text-center text-xs tabular-nums">
        {Math.round(fontScale * 100)}%
      </span>
      <button
        aria-label="Aumentar fonte"
        className="rounded p-1 text-primary hover:bg-black/5 disabled:opacity-30 dark:text-white/80 dark:hover:bg-white/10"
        disabled={fontScale >= ESCALA_FONTE_MAX}
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          increaseFontSize();
        }}
      >
        <Plus size={14} />
      </button>
    </div>
  );
}
