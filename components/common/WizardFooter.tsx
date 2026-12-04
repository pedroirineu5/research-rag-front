"use client";

/**
 * Rodapé de ações do wizard. Fica fora do `<form>` de cada passo e liga o botão
 * principal ao form via `formId` (`type="submit"`) no modo formulário. No modo
 * navegação (passo já concluído, read-only) o botão principal apenas avança.
 */

import { Button, Tooltip } from "@heroui/react";

interface WizardFooterProps {
  /** Id do form do passo atual (liga o botão principal ao submit). */
  formId: string;
  /** "form" = botão principal submete o passo; "navegar" = só avança. */
  modo: "form" | "navegar";
  rotuloAvancar: string;
  isSaving?: boolean;
  onAvancar?: () => void;
  /** Bloqueia o botão principal (pré-requisitos do passo não cumpridos). */
  isAvancarDesabilitado?: boolean;
  /** Explica no hover por que o botão principal está bloqueado. */
  dicaAvancarDesabilitado?: string;
  mostrarVoltar?: boolean;
  onVoltar?: () => void;
  mostrarPular?: boolean;
  onPular?: () => void;
  mostrarCancelar?: boolean;
  onCancelar?: () => void;
  /** `data-tour` do rodapé — ver `components/onboarding`. */
  dataTour?: string;
}

export function WizardFooter({
  formId,
  modo,
  rotuloAvancar,
  isSaving,
  onAvancar,
  isAvancarDesabilitado,
  dicaAvancarDesabilitado,
  mostrarVoltar,
  onVoltar,
  mostrarPular,
  onPular,
  mostrarCancelar,
  onCancelar,
  dataTour,
}: WizardFooterProps) {
  return (
    <div
      className="flex flex-col gap-3 pt-2 sm:flex-row sm:items-center sm:justify-end"
      data-tour={dataTour}
    >
      {mostrarCancelar && (
        <Button
          className="sm:mr-auto"
          isDisabled={isSaving}
          variant="ghost"
          onPress={onCancelar}
        >
          Cancelar
        </Button>
      )}

      {mostrarVoltar && (
        <Button isDisabled={isSaving} variant="flat" onPress={onVoltar}>
          Voltar
        </Button>
      )}

      {mostrarPular && (
        <Button isDisabled={isSaving} variant="bordered" onPress={onPular}>
          Pular
        </Button>
      )}

      <Tooltip
        content={dicaAvancarDesabilitado}
        isDisabled={!isAvancarDesabilitado || !dicaAvancarDesabilitado}
        placement="top"
      >
        {/* `div` intermediária ancora o Tooltip: um `<button disabled>` não
            emite eventos de ponteiro nem os deixa borbulhar. O botão fica
            "inerte" por classe (`pointer-events-none`) em vez do atributo
            `disabled`, para o hover continuar chegando aqui. */}
        <div className="sm:w-fit">
          <Button
            aria-disabled={isAvancarDesabilitado}
            className={`w-full${
              isAvancarDesabilitado
                ? " pointer-events-none opacity-disabled"
                : ""
            }`}
            color="primary"
            form={modo === "form" ? formId : undefined}
            isLoading={isSaving}
            type={
              modo === "form" && !isAvancarDesabilitado ? "submit" : "button"
            }
            onPress={
              modo === "form" || isAvancarDesabilitado ? undefined : onAvancar
            }
          >
            {rotuloAvancar}
          </Button>
        </div>
      </Tooltip>
    </div>
  );
}
