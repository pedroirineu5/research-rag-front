"use client";

import React from "react";
import { useRouter } from "next/navigation";
import { Button, Card, CardBody, CardHeader, Chip } from "@heroui/react";
import {
  BookOpen,
  Clock,
  ExternalLink,
  Globe,
  Loader2,
  MessageSquarePlus,
  Scale,
  ShieldCheck,
} from "lucide-react";

import SrdAttribution from "@/components/common/SrdAttribution";
import { TemplateBase } from "@/components/template";
import { siteConfig } from "@/config/site";
import {
  useCreateConversationMutation,
  useSystemsQuery,
} from "@/features/chat";

export default function SistemasPage() {
  const router = useRouter();
  const systemsQuery = useSystemsQuery();
  const createConversation = useCreateConversationMutation();

  const systems = systemsQuery.data ?? [];

  const handleOpenSystemChat = async (slug: string) => {
    try {
      const created = await createConversation.mutateAsync(slug);

      router.push(`/sistema/chat?c=${created.id}`);
    } catch {
      router.push("/sistema/chat");
    }
  };

  return (
    <TemplateBase
      primaryAction={{
        label: "Ir para o Chat",
        icon: MessageSquarePlus,
        onClick: () => router.push("/sistema/chat"),
      }}
      subtitle="Sistemas de RPG indexados, diretrizes do assistente e atribuição legal."
      title="Sistemas & Licença"
    >
      <div className="space-y-6">
        {/* Lista de Sistemas Indexados */}
        <section className="space-y-3">
          <h2 className="text-base font-semibold text-foreground">
            Bases de conhecimento disponíveis
          </h2>

          {systemsQuery.isLoading ? (
            <Card className="rounded-2xl border border-divider bg-card shadow-sm">
              <CardBody className="flex flex-row items-center justify-center gap-2.5 py-12 text-sm text-text-secondary">
                <Loader2 className="h-5 w-5 animate-spin text-primary" />
                <span>Consultando sistemas prontos na API...</span>
              </CardBody>
            </Card>
          ) : systems.length === 0 ? (
            <Card className="rounded-2xl border border-divider bg-card shadow-sm">
              <CardBody className="py-10 text-center text-sm text-text-secondary">
                Nenhum sistema pronto foi retornado por{" "}
                <code className="font-mono">GET /systems</code>. Verifique se a
                ingestão do PDF foi concluída no backend.
              </CardBody>
            </Card>
          ) : (
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              {systems.map((sys) => (
                <Card
                  key={sys.id}
                  className="rounded-2xl border border-divider bg-card p-2 shadow-sm"
                >
                  <CardHeader className="flex items-start justify-between gap-3 pb-2">
                    <div className="flex items-center gap-3">
                      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
                        <BookOpen className="h-5 w-5" />
                      </div>
                      <div>
                        <h3 className="text-base font-bold text-foreground">
                          {sys.name}
                        </h3>
                        <p className="font-mono text-xs text-text-secondary">
                          {sys.slug}
                        </p>
                      </div>
                    </div>
                    <Chip color="success" size="sm" variant="flat">
                      Indexado
                    </Chip>
                  </CardHeader>

                  <CardBody className="space-y-4 pt-2">
                    <div className="flex flex-wrap gap-2 text-xs">
                      <span className="inline-flex items-center gap-1.5 rounded-lg bg-default-100 px-2.5 py-1 text-foreground">
                        <Globe className="h-3.5 w-3.5 text-primary" />
                        Livro: <strong>{sys.language.toUpperCase()}</strong>
                      </span>
                      <span className="inline-flex items-center gap-1.5 rounded-lg bg-default-100 px-2.5 py-1 text-foreground">
                        <Globe className="h-3.5 w-3.5 text-secondary" />
                        Respostas:{" "}
                        <strong>{sys.response_language.toUpperCase()}</strong>
                      </span>
                    </div>

                    <Button
                      className="bg-primary font-semibold text-white hover:bg-primary/90"
                      isLoading={createConversation.isPending}
                      size="sm"
                      startContent={
                        !createConversation.isPending ? (
                          <MessageSquarePlus className="h-4 w-4" />
                        ) : undefined
                      }
                      onPress={() => void handleOpenSystemChat(sys.slug)}
                    >
                      Iniciar conversa neste sistema
                    </Button>
                  </CardBody>
                </Card>
              ))}
            </div>
          )}
        </section>

        {/* Como funciona / Limites */}
        <section className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <Card className="rounded-2xl border border-divider bg-card p-2 shadow-sm">
            <CardHeader className="flex items-center gap-2.5 pb-1">
              <ShieldCheck className="h-5 w-5 text-primary" />
              <h3 className="text-sm font-bold text-foreground">
                Respostas fundamentadas (Grounding estrito)
              </h3>
            </CardHeader>
            <CardBody className="text-xs leading-relaxed text-text-secondary">
              O assistente consulta exclusivamente os trechos recuperados do PDF
              indexado (até 5 trechos por pergunta) e exibe as citações em cada
              resposta. Quando o livro não sustenta uma resposta, o bot informa
              explicitamente que não encontrou a regra.
            </CardBody>
          </Card>

          <Card className="rounded-2xl border border-divider bg-card p-2 shadow-sm">
            <CardHeader className="flex items-center gap-2.5 pb-1">
              <Clock className="h-5 w-5 text-primary" />
              <h3 className="text-sm font-bold text-foreground">
                Memória da conversa &amp; Limite de uso
              </h3>
            </CardHeader>
            <CardBody className="text-xs leading-relaxed text-text-secondary">
              Cada pergunta considera o contexto das últimas 10 mensagens da
              conversa salva na sua conta. Há um limite de uso por hora para
              controle da API — caso atingido, aguarde a renovação da janela.
            </CardBody>
          </Card>
        </section>

        {/* Atribuição Legal CC BY 4.0 */}
        <Card className="rounded-2xl border border-divider bg-card p-2 shadow-sm">
          <CardHeader className="flex items-center justify-between gap-2 pb-1">
            <div className="flex items-center gap-2.5">
              <Scale className="h-5 w-5 text-primary" />
              <h3 className="text-sm font-bold text-foreground">
                Licença e Atribuição — Dungeons &amp; Dragons SRD 5.2.1
              </h3>
            </div>
            <a
              className="inline-flex items-center gap-1 text-xs font-medium text-primary hover:underline"
              href={siteConfig.ccByUrl}
              rel="noopener noreferrer"
              target="_blank"
            >
              <span>CC BY 4.0</span>
              <ExternalLink className="h-3 w-3" />
            </a>
          </CardHeader>
          <CardBody className="pt-1">
            <SrdAttribution />
          </CardBody>
        </Card>
      </div>
    </TemplateBase>
  );
}
