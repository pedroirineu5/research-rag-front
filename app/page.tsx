"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";

import { BrandLoader } from "@/components/atoms/brand-loader";

/**
 * Página raiz ('/') — redireciona para a tela de login.
 */
export default function HomePage() {
  const router = useRouter();

  useEffect(() => {
    router.replace("/auth/login");
  }, [router]);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      <BrandLoader label="Carregando..." size={120} />
    </div>
  );
}
