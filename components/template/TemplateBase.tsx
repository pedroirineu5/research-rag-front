"use client";

/**
 * Cabeçalho editorial padrão das telas do sistema.
 */

import { useRef } from "react";
import { ArrowLeft, Search, SlidersHorizontal, Plus, X } from "lucide-react";

/** Ação principal da página (ex.: "Ir para o Chat"). */
export interface TemplateBaseAction {
  label: string;
  onClick: () => void;
  icon?: React.ElementType;
}

/** Campo de pesquisa controlado. */
export interface TemplateBaseSearch {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
}

interface TemplateBaseProps {
  title: string;
  subtitle?: string;
  /** Exibe o botão de voltar quando informado. */
  onBack?: () => void;
  /** Exibe o campo de pesquisa quando informado. */
  search?: TemplateBaseSearch;
  /** Exibe o botão de filtro quando informado (o template só dispara o callback). */
  onFilter?: () => void;
  /** Destaca o botão de filtro quando há filtros ativos. */
  filterActive?: boolean;
  /** Exibe o botão principal quando informado. */
  primaryAction?: TemplateBaseAction;
  children?: React.ReactNode;
}

export function TemplateBase({
  title,
  subtitle,
  onBack,
  search,
  onFilter,
  filterActive = false,
  primaryAction,
  children,
}: TemplateBaseProps) {
  const inputRef = useRef<HTMLInputElement>(null);

  const PrimaryIcon = primaryAction?.icon ?? Plus;

  return (
    <div className="relative min-h-full bg-background">
      {/* Glow ambiental sutil no topo */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-56 bg-[radial-gradient(ellipse_60%_50%_at_50%_0%,color-mix(in_srgb,var(--secondary)_12%,transparent),transparent_70%)]"
      />

      <div className="relative mx-auto flex h-full max-w-6xl flex-col gap-6 px-5 pb-12 pt-16 sm:px-8 lg:pt-10">
        {/* Cabeçalho */}
        <header className="flex flex-col gap-4 border-b border-divider/70 pb-6 md:flex-row md:items-end md:justify-between">
          <div className="flex items-start gap-3">
            {onBack && (
              <button
                aria-label="Voltar"
                className="mt-1 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-divider/60 bg-card text-text-secondary transition-colors hover:border-secondary/50 hover:text-text-primary"
                type="button"
                onClick={onBack}
              >
                <ArrowLeft size={18} />
              </button>
            )}

            <div className="flex flex-col gap-1">
              <h1 className="font-display text-2xl font-semibold tracking-tight text-text-primary sm:text-3xl">
                {title}
              </h1>
              {subtitle && (
                <p className="max-w-2xl text-sm text-text-secondary">
                  {subtitle}
                </p>
              )}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 md:justify-end">
            {search && (
              <div className="relative w-full rounded-xl sm:w-72">
                <span className="pointer-events-none absolute inset-y-0 left-3 flex items-center text-text-muted">
                  <Search size={16} />
                </span>
                <input
                  ref={inputRef}
                  className="w-full rounded-xl border border-divider/70 bg-card py-2 pl-9 pr-8 text-sm text-text-primary placeholder:text-text-muted focus:border-secondary focus:outline-none focus:ring-2 focus:ring-secondary/25"
                  placeholder={search.placeholder ?? "Pesquisar..."}
                  value={search.value}
                  onChange={(e) => search.onChange(e.target.value)}
                />
                {search.value && (
                  <button
                    aria-label="Limpar pesquisa"
                    className="absolute inset-y-0 right-2 flex items-center text-text-muted transition-colors hover:text-text-primary"
                    type="button"
                    onClick={() => {
                      search.onChange("");
                      inputRef.current?.focus();
                    }}
                  >
                    <X size={14} />
                  </button>
                )}
              </div>
            )}

            {onFilter && (
              <button
                className={`inline-flex items-center gap-1.5 rounded-xl border px-3.5 py-2 text-sm font-medium transition-colors ${
                  filterActive
                    ? "border-secondary/60 bg-secondary/15 text-secondary"
                    : "border-divider/70 bg-card text-text-secondary hover:border-secondary/40 hover:text-text-primary"
                }`}
                type="button"
                onClick={onFilter}
              >
                <SlidersHorizontal size={16} />
                Filtro
              </button>
            )}

            {primaryAction && (
              <button
                className="inline-flex items-center gap-2 rounded-xl bg-button-gradient px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition-all hover:opacity-95 active:scale-[0.98]"
                type="button"
                onClick={primaryAction.onClick}
              >
                <PrimaryIcon size={16} />
                {primaryAction.label}
              </button>
            )}
          </div>
        </header>

        {/* Conteúdo da página */}
        <div className="flex min-h-0 flex-1 flex-col">{children}</div>
      </div>
    </div>
  );
}
