"use client";

/**
 * Contêiner que interpola a própria altura quando o conteúdo muda de tamanho.
 *
 * Anima a propriedade `height` **de verdade** — medida por `ResizeObserver` —
 * e não um `transform: scale`. Essa é a diferença para o `layout` do
 * framer-motion, que escala a caixa e faz o conteúdo esticar/achatar durante a
 * transição. Aqui o filho fica sempre no tamanho natural; o que muda é o
 * recorte, como uma gaveta abrindo.
 *
 * Trocar o filho por outro de altura diferente basta: o observer mede o novo
 * tamanho e a altura desliza até ele.
 */

import type { ReactNode } from "react";

import { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";

interface AlturaAnimadaProps {
  children: ReactNode;
  /** Duração da interpolação, em segundos. */
  duracao?: number;
}

/** Curva de saída suave (desacelera no fim) — sem overshoot, sem "mola". */
const CURVA = [0.32, 0.72, 0, 1] as const;

export function AlturaAnimada({ children, duracao = 0.6 }: AlturaAnimadaProps) {
  const conteudoRef = useRef<HTMLDivElement>(null);
  // `auto` até a primeira medição — evita travar a altura antes da hora.
  const [altura, setAltura] = useState<number | "auto">("auto");

  useEffect(() => {
    const elemento = conteudoRef.current;

    if (!elemento) return;

    const observador = new ResizeObserver(([entrada]) => {
      setAltura(entrada.contentRect.height);
    });

    observador.observe(elemento);

    return () => observador.disconnect();
  }, []);

  return (
    <motion.div
      animate={{ height: altura }}
      className="overflow-hidden"
      // Sem animação na montagem: só as mudanças posteriores deslizam.
      initial={false}
      transition={{ duration: duracao, ease: CURVA }}
    >
      <div ref={conteudoRef}>{children}</div>
    </motion.div>
  );
}

export default AlturaAnimada;
