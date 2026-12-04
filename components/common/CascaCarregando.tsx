"use client";

import { Skeleton } from "@heroui/react";

/**
 * Esqueleto da área de conteúdo (cabeçalho do TemplateBase + faixa de atalhos +
 * grade). Reproduz a geometria definitiva para o conteúdo não saltar quando
 * chegar. Usado sozinho pelo `SaudeSistemaGate` (já dentro do `<main>`, sem
 * repetir trilho da sidebar nem o offset `lg:pl-20`).
 */
export const CascaConteudo = () => {
  return (
    <div aria-busy="true" aria-live="polite" className="p-6">
      <span className="sr-only">Carregando…</span>

      <div className="flex flex-col gap-6">
        {/* Cabeçalho do TemplateBase: título e subtítulo. */}
        <div className="flex flex-col gap-2">
          <Skeleton className="h-8 w-56 rounded-lg" />
          <Skeleton className="h-4 w-80 rounded-lg" />
        </div>

        {/* Faixa de atalhos. */}
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 2xl:grid-cols-6">
          {Array.from({ length: 6 }).map((_, i) => (
            <Skeleton key={i} className="h-20 w-full rounded-xl" />
          ))}
        </div>

        {/* Coluna principal + apoio. */}
        <div className="grid items-start gap-4 lg:grid-cols-3">
          <div className="flex flex-col gap-4 lg:col-span-2">
            <Skeleton className="h-64 w-full rounded-xl" />
            <Skeleton className="h-64 w-full rounded-xl" />
          </div>

          <Skeleton className="h-64 w-full rounded-xl" />
        </div>
      </div>
    </div>
  );
};

/**
 * Casca completa do sistema em carregamento (trilho da sidebar + área de
 * conteúdo). Só aparece quando não há identidade em cache (primeiro acesso ou
 * storage limpo) — com usuário hidratado o layout real renderiza direto e o
 * `/me` revalida em background.
 */
export const CascaCarregando = () => {
  return (
    <div className="relative min-h-screen">
      {/* Trilho fixo da sidebar — mesma largura do NavbarLateral no desktop. */}
      <div className="fixed inset-y-0 left-0 hidden w-20 flex-col items-center gap-4 border-r border-divider bg-content1 py-6 lg:flex">
        <Skeleton className="h-10 w-10 rounded-xl" />

        <div className="mt-4 flex flex-col gap-3">
          {Array.from({ length: 5 }).map((_, i) => (
            <Skeleton key={i} className="h-9 w-9 rounded-lg" />
          ))}
        </div>
      </div>

      <div className="flex min-h-screen flex-col lg:pl-20">
        <main className="grow bg-background dark:bg-background-gradient">
          <CascaConteudo />
        </main>
      </div>
    </div>
  );
};
