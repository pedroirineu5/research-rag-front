"use client";

import React from "react";
import { BookOpen, Compass, ShieldCheck, Sparkles } from "lucide-react";

import SrdAttribution from "@/components/common/SrdAttribution";
import { ThemeSwitcher } from "@/components/common/ThemeSwitcher";
import { Logo } from "@/components/icons";
import { siteConfig } from "@/config/site";

interface AuthSplitShellProps {
  badge?: string;
  headline: string;
  subtitle: string;
  children: React.ReactNode;
}

const HIGHLIGHTS = [
  {
    icon: ShieldCheck,
    title: "Grounding estrito no SRD 5.2.1",
    description:
      "Respostas fundamentadas exclusivamente nos trechos oficiais recuperados do livro, com citação verificável.",
  },
  {
    icon: Compass,
    title: "Criação guiada de personagens",
    description:
      "Monte fichas passo a passo, consulte classes, magias, armas e regras de combate sem folhear centenas de páginas.",
  },
  {
    icon: BookOpen,
    title: "Histórico salvo na sua conta",
    description:
      "Retome consultas de regras e sessões da campanha com memória contextual das últimas interações.",
  },
];

export function AuthSplitShell({
  badge = "D&D SRD 5.2.1 · RAG",
  headline,
  subtitle,
  children,
}: AuthSplitShellProps) {
  return (
    <main className="relative flex min-h-dvh w-full overflow-hidden bg-auth-gradient text-text-primary transition-colors duration-300 dark:bg-auth-gradient-dark">
      {/* Grade arcana sutil ao fundo */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-arcane-grid opacity-70"
      />

      {/* Ação de tema no topo direito */}
      <div className="fixed right-5 top-5 z-30 sm:right-8 sm:top-6">
        <ThemeSwitcher />
      </div>

      <div className="relative z-10 mx-auto grid w-full max-w-7xl grid-cols-1 lg:grid-cols-12">
        {/* Coluna Editorial (Desktop) */}
        <section className="relative hidden flex-col justify-between p-12 lg:col-span-6 lg:flex xl:col-span-7 xl:p-16">
          {/* Topo: Marca */}
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl border border-secondary/35 bg-card/80 text-primary shadow-sm backdrop-blur-md dark:text-secondary">
              <Logo size={28} />
            </div>
            <div>
              <span className="font-display text-lg font-bold tracking-tight text-text-primary">
                {siteConfig.name}
              </span>
              <span className="block text-[11px] font-medium uppercase tracking-[0.18em] text-text-secondary">
                Arcane Rules Oracle
              </span>
            </div>
          </div>

          {/* Centro: Headline + Pilares */}
          <div className="my-auto max-w-xl space-y-8 py-10">
            <div className="space-y-4">
              <div className="inline-flex items-center gap-2 rounded-full border border-secondary/35 bg-card/75 px-3.5 py-1.5 text-xs font-semibold tracking-wide text-secondary backdrop-blur-md">
                <Sparkles className="h-3.5 w-3.5" />
                <span>{badge}</span>
              </div>

              <h1 className="font-display text-4xl font-semibold leading-[1.12] tracking-tight text-text-primary xl:text-5xl">
                {headline}
              </h1>

              <p className="text-base leading-relaxed text-text-secondary">
                {subtitle}
              </p>
            </div>

            <div className="space-y-3.5">
              {HIGHLIGHTS.map((item) => {
                const Icon = item.icon;

                return (
                  <div
                    key={item.title}
                    className="flex items-start gap-3.5 rounded-2xl border border-divider/60 bg-card/70 p-4 backdrop-blur-md transition-colors hover:border-secondary/40"
                  >
                    <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-primary/12 text-primary dark:bg-secondary/15 dark:text-secondary">
                      <Icon className="h-4 w-4" />
                    </div>
                    <div className="space-y-0.5">
                      <h2 className="text-sm font-semibold text-text-primary">
                        {item.title}
                      </h2>
                      <p className="text-xs leading-relaxed text-text-secondary">
                        {item.description}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Rodapé editorial */}
          <div className="max-w-lg border-t border-divider/50 pt-5">
            <SrdAttribution compact />
          </div>
        </section>

        {/* Coluna de Formulário */}
        <section className="flex flex-col items-center justify-center px-5 py-16 sm:px-8 lg:col-span-6 lg:border-l lg:border-divider/50 lg:bg-card/35 lg:px-12 lg:backdrop-blur-md xl:col-span-5">
          <div className="w-full max-w-md space-y-6">
            {children}

            <footer className="px-2 text-center lg:hidden">
              <SrdAttribution compact />
            </footer>
          </div>
        </section>
      </div>
    </main>
  );
}
