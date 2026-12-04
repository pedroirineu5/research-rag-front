"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";

/**
 * Raiz do sistema: redireciona para o dashboard inicial.
 */
export default function SistemaPage() {
  const router = useRouter();

  useEffect(() => {
    router.replace("/sistema/dashboard");
  }, [router]);

  return null;
}
