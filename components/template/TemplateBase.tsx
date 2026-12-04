"use client";

/**
 * Cabeçalho padrão das telas do sistema.
 */

import { useRef } from "react";
import { ArrowLeft, Search, SlidersHorizontal, Plus, X } from "lucide-react";

/** Ação principal da página (ex.: "Nova pesquisa"). */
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
    <div className="mx-auto flex h-full max-w-11/12 flex-col gap-4 px-4 py-10">
      {/* Cabeçalho */}
      <div className="mb-6 flex flex-col gap-4 border-b border-divider pb-4 md:flex-row md:items-center md:justify-between">
        {/* Região esquerda: identificação */}
        <div className="flex items-start gap-3">
          {onBack && (
            <button
              aria-label="Voltar"
              className="mt-1 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-foreground/70 transition-colors hover:bg-default-100"
              type="button"
              onClick={onBack}
            >
              <ArrowLeft size={20} />
            </button>
          )}

          <div className="flex flex-col">
            <h1 className="text-2xl font-semibold text-foreground">{title}</h1>
            {subtitle && <p className="text-sm text-default-500">{subtitle}</p>}
          </div>
        </div>

        {/* Região direita: ações */}
        <div className="flex flex-wrap items-center gap-2 md:justify-end">
          {search && (
            <div className="relative w-full rounded-xl shadow-sm sm:w-72">
              <span className="pointer-events-none absolute inset-y-0 left-3 flex items-center text-foreground/60">
                <Search size={18} />
              </span>
              <input
                ref={inputRef}
                className="w-full rounded-xl border border-divider bg-card py-2 pl-9 pr-8 text-sm text-foreground focus:border-transparent focus:outline-none focus:ring-2 focus:ring-primary"
                placeholder={search.placeholder ?? "Pesquisar..."}
                value={search.value}
                onChange={(e) => search.onChange(e.target.value)}
              />
              {search.value && (
                <button
                  aria-label="Limpar pesquisa"
                  className="absolute inset-y-0 right-2 flex items-center text-foreground/40 transition-colors hover:text-foreground/70"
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
              className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-2 text-sm font-medium transition-colors ${
                filterActive
                  ? "border-primary-200 bg-primary-50 text-primary-700 hover:bg-primary-100"
                  : "border-default-200 bg-card text-foreground/70 hover:bg-default-100"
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
              className="inline-flex items-center gap-1.5 rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
              type="button"
              onClick={primaryAction.onClick}
            >
              <PrimaryIcon size={16} />
              {primaryAction.label}
            </button>
          )}
        </div>
      </div>

      {/* Conteúdo da página */}
      <div className="flex min-h-0 flex-1 flex-col">{children}</div>
    </div>
  );
}
