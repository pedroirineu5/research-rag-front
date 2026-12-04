/**
 * Contagem regressiva simples, para "resfriar" uma ação depois de executada.
 *
 * Guarda o instante-alvo, não um contador decrementado: o `setInterval` só
 * reprojeta quantos segundos faltam. Assim a aba voltar do segundo plano não
 * acumula atraso, e um render extra não pula um segundo.
 */

import { useCallback, useEffect, useRef, useState } from "react";

interface ContagemRegressiva {
  /** Segundos que faltam para liberar. `0` quando não há contagem ativa. */
  segundosRestantes: number;
  /** `true` enquanto a contagem não zerou. */
  ativo: boolean;
  /** Dispara (ou reinicia) a contagem por `segundos`. */
  iniciar: (segundos: number) => void;
}

export function useContagemRegressiva(): ContagemRegressiva {
  const [alvo, setAlvo] = useState<number | null>(null);
  const [segundosRestantes, setSegundosRestantes] = useState(0);
  const intervaloRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const iniciar = useCallback((segundos: number) => {
    setAlvo(Date.now() + segundos * 1000);
  }, []);

  useEffect(() => {
    if (intervaloRef.current) {
      clearInterval(intervaloRef.current);
      intervaloRef.current = null;
    }

    if (alvo === null) {
      setSegundosRestantes(0);

      return;
    }

    const recalcular = () => {
      const faltam = Math.max(0, Math.ceil((alvo - Date.now()) / 1000));

      setSegundosRestantes(faltam);

      if (faltam === 0) {
        setAlvo(null);
      }
    };

    recalcular();
    intervaloRef.current = setInterval(recalcular, 250);

    return () => {
      if (intervaloRef.current) clearInterval(intervaloRef.current);
    };
  }, [alvo]);

  return {
    segundosRestantes,
    ativo: segundosRestantes > 0,
    iniciar,
  };
}
