"use client";

/**
 * Layout padrão das páginas de criar/editar.
 */

import { Button, Card, CardBody } from "@heroui/react";
import { Save } from "lucide-react";

import { TemplateBase } from "@/components/template";

interface FormPageLayoutProps {
  titulo: string;
  descricao?: string;
  /** Volta/cancela — usado no botão voltar do header e no "Cancelar". */
  onVoltar: () => void;
  /** Id do `<form>` — liga o botão de salvar ao submit externo. */
  formId: string;
  isSaving?: boolean;
  rotuloSalvar?: string;
  rotuloCancelar?: string;
  /** Cabeçalho de seção dentro do Card (ícone opcional + título). */
  tituloSecao?: string;
  iconeSecao?: React.ElementType;
  /**
   * Quando true, não envolve os `children` no Card — a própria página controla
   * seus cards/seções (formulários com múltiplas seções).
   */
  semCard?: boolean;
  children: React.ReactNode;
}

export function FormPageLayout({
  titulo,
  descricao,
  onVoltar,
  formId,
  isSaving = false,
  rotuloSalvar = "Salvar",
  rotuloCancelar = "Cancelar",
  tituloSecao,
  iconeSecao: IconeSecao,
  semCard = false,
  children,
}: FormPageLayoutProps) {
  return (
    <TemplateBase subtitle={descricao} title={titulo} onBack={onVoltar}>
      <div className="flex flex-col gap-6">
        {semCard ? (
          children
        ) : (
          <Card className="rounded-2xl border border-divider bg-card shadow-sm">
            <CardBody className="gap-6 p-6 sm:p-8">
              {tituloSecao && (
                <div className="flex items-center gap-2">
                  {IconeSecao && (
                    <IconeSecao className="text-primary" size={20} />
                  )}
                  <h2 className="text-base font-semibold text-foreground">
                    {tituloSecao}
                  </h2>
                </div>
              )}

              {children}
            </CardBody>
          </Card>
        )}

        {/* Rodapé: ações da página, fora do Card, alinhadas à direita. */}
        <div className="flex justify-end gap-3">
          <Button isDisabled={isSaving} variant="bordered" onPress={onVoltar}>
            {rotuloCancelar}
          </Button>
          <Button
            color="primary"
            form={formId}
            isLoading={isSaving}
            startContent={isSaving ? undefined : <Save size={16} />}
            type="submit"
          >
            {rotuloSalvar}
          </Button>
        </div>
      </div>
    </TemplateBase>
  );
}

export default FormPageLayout;
