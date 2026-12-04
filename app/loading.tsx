"use client";

import { BrandLoader } from "@/components/atoms/brand-loader";

/**
 * Página de carregamento global do Research RAG.
 */
export default function Loading() {
  return (
    <div className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-gray-50 dark:bg-gray-900">
      <BrandLoader size={120} />
    </div>
  );
}
