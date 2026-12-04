/**
 * Estado vazio compartilhado.
 *
 * Um vazio não é um erro: precisa explicar o que falta e oferecer o próximo
 * passo. O bloco é centralizado nos dois eixos para ocupar o espaço reservado
 * do container — uma frase encostada no canto superior esquerdo parece falha de
 * renderização, não informação.
 *
 * Duas variantes, pela moldura:
 *  - `card`: já está dentro de uma casca com borda (ex.: WidgetCard). Não
 *    desenha borda própria e estica na altura disponível.
 *  - `pagina`: bloco autônomo, com borda tracejada e respiro maior.
 */

import type { LucideIcon } from "lucide-react";
import type { ReactNode } from "react";

import { cn } from "@/lib/utils";

export type VarianteEmptyState = "card" | "pagina";

interface EmptyStateProps {
  icone: LucideIcon;
  titulo: string;
  descricao?: string;
  /** Próximo passo — botão ou link. */
  acao?: ReactNode;
  variante?: VarianteEmptyState;
  className?: string;
}

/** Classes por variante — moldura e respiro; o resto é comum. */
const VARIANTES: Record<VarianteEmptyState, { base: string; selo: string }> = {
  card: {
    // `flex-1` preenche a altura reservada pela casca; `h-full` cobre o caso de
    // o container não ser flex.
    base: "h-full flex-1 py-4",
    selo: "size-11",
  },
  pagina: {
    base: "rounded-2xl border border-dashed border-default-200 bg-card px-6 py-16",
    selo: "size-14",
  },
};

export function EmptyState({
  icone: Icone,
  titulo,
  descricao,
  acao,
  variante = "card",
  className,
}: EmptyStateProps) {
  const estilo = VARIANTES[variante];

  return (
    <div
      className={cn(
        "flex flex-col items-center justify-center gap-2 text-center",
        estilo.base,
        className,
      )}
    >
      <span
        className={cn(
          "flex items-center justify-center rounded-full bg-default-100 text-default-400",
          estilo.selo,
        )}
      >
        <Icone
          aria-hidden
          size={variante === "pagina" ? 26 : 22}
          strokeWidth={1.5}
        />
      </span>

      <p className="text-sm font-semibold text-foreground">{titulo}</p>

      {descricao && (
        <p className="max-w-sm text-tiny text-default-500">{descricao}</p>
      )}

      {acao && <div className="mt-1">{acao}</div>}
    </div>
  );
}

export default EmptyState;
