"use client";

import { useEffect } from "react";

import { useAccessibilityStore } from "@/stores/accessibilityStore";

/**
 * Aplica `fontScale` como `--font-scale` no `<html>`. Componente próprio (sem
 * UI) para que a escala funcione em qualquer página, não só onde o controle
 * é renderizado.
 */
export default function FontSizeSync() {
  const fontScale = useAccessibilityStore((state) => state.fontScale);

  useEffect(() => {
    document.documentElement.style.setProperty(
      "--font-scale",
      String(fontScale),
    );
  }, [fontScale]);

  return null;
}
