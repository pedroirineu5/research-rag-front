/**
 * Store Zustand do tamanho de fonte (acessibilidade).
 *
 * `fontScale` multiplica o font-size do `html` (ver `styles/globals.css`),
 * escalando todo o app já que o Tailwind usa `rem`. Persistido em
 * localStorage — mesmo efeito do zoom nativo do navegador, mas como
 * preferência do usuário (necessário desde que `userScalable` foi
 * reativado no viewport, então isto complementa, não substitui, o zoom).
 */

import { create } from "zustand";
import { devtools, persist } from "zustand/middleware";

const ESCALA_MIN = 1;
const ESCALA_MAX = 2;
const PASSO = 0.125;

interface AccessibilityState {
  fontScale: number;
  increaseFontSize: () => void;
  decreaseFontSize: () => void;
  resetFontSize: () => void;
}

function clamp(valor: number): number {
  return Math.min(
    ESCALA_MAX,
    Math.max(ESCALA_MIN, Math.round(valor * 1000) / 1000),
  );
}

export const useAccessibilityStore = create<AccessibilityState>()(
  devtools(
    persist(
      (set) => ({
        fontScale: 1,
        increaseFontSize: () =>
          set((state) => ({ fontScale: clamp(state.fontScale + PASSO) })),
        decreaseFontSize: () =>
          set((state) => ({ fontScale: clamp(state.fontScale - PASSO) })),
        resetFontSize: () => set({ fontScale: 1 }),
      }),
      { name: "accessibility-storage" },
    ),
    { name: "AccessibilityStore" },
  ),
);

export const ESCALA_FONTE_MIN = ESCALA_MIN;
export const ESCALA_FONTE_MAX = ESCALA_MAX;
