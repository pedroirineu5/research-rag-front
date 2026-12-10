"use client";

import React from "react";
import { useRouter } from "next/navigation";
import { Button } from "@heroui/react";
import {
  ArrowRight,
  BookOpen,
  Clock,
  ExternalLink,
  Globe,
  Loader2,
  MessageSquarePlus,
  Scale,
  ShieldCheck,
  Sparkles,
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
        label: "Abrir Chat",
        icon: MessageSquarePlus,
        onClick: () => router.push("/sistema/chat"),
      }}
      subtitle="Compêndios de RPG indexados, garantias de fundamentação do oráculo e atribuição legal."
      title="Sistemas & Licença"
    >
      <div className="space-y-8">
        {/* Lista de Sistemas Indexados */}
        <section className="space-y-4">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Sparkles className="h-4 w-4 text-secondary" />
              <h2 className="font-display text-lg font-semibold text-text-primary">
                Bases de conhecimento disponíveis
              </h2>
            </div>
            {systems.length > 0 && (
              <span className="rounded-full border border-divider/70 bg-card px-3 py-1 font-mono text-[11px] text-text-secondary">
                {systems.length}{" "}
                {systems.length === 1 ? "compêndio ativo" : "compêndios ativos"}
              </span>
            )}
          </div>

          {systemsQuery.isLoading ? (
            <div className="flex items-center justify-center gap-2.5 rounded-2xl border border-divider/70 bg-card py-14 text-sm text-text-secondary">
              <Loader2 className="h-5 w-5 animate-spin text-secondary" />
              <span>Consultando sistemas prontos na API...</span>
            </div>
          ) : systems.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-divider/80 bg-card/70 px-6 py-12 text-center text-sm text-text-secondary">
              Nenhum sistema pronto foi retornado por{" "}
              <code className="rounded bg-surface px-1.5 py-0.5 font-mono text-xs text-primary dark:text-secondary">
                GET /systems
              </code>
              . Verifique se a ingestão do PDF foi concluída no backend.
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
              {systems.map((sys) => (
                <article
                  key={sys.id}
                  className="group relative flex flex-col justify-between overflow-hidden rounded-2xl border border-divider/70 bg-card p-6 shadow-xs transition-all duration-200 hover:-translate-y-0.5 hover:border-secondary/55 hover:shadow-md"
                >
                  {/* Faixa ornamental superior */}
                  <div
                    aria-hidden="true"
                    className="absolute inset-x-0 top-0 h-1 bg-button-gradient opacity-85"
                  />

                  <div className="space-y-5">
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-center gap-3.5">
                        <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border border-secondary/35 bg-gradient-to-br from-primary/15 to-secondary/15 text-primary dark:text-secondary">
                          <BookOpen className="h-5 w-5" />
                        </div>
                        <div className="min-w-0">
                          <h3 className="font-display text-lg font-semibold leading-snug text-text-primary">
                            {sys.name}
                          </h3>
                          <p className="font-mono text-xs text-text-muted">
                            {sys.slug}
                          </p>
                        </div>
                      </div>

                      <span className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-success/35 bg-success/12 px-2.5 py-1 text-[11px] font-semibold text-success">
                        <span
                          aria-hidden="true"
                          className="h-1.5 w-1.5 animate-pulse rounded-full bg-success"
                        />
                        Indexado
                      </span>
                    </div>

                    <div className="grid grid-cols-2 gap-2.5">
                      <div className="rounded-xl border border-divider/60 bg-surface/65 px-3 py-2.5">
                        <span className="flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-wider text-text-muted">
                          <Globe className="h-3 w-3 text-primary dark:text-secondary" />
                          Idioma do livro
                        </span>
                        <span className="mt-1 block font-mono text-xs font-semibold text-text-primary">
                          {sys.language.toUpperCase()}
                        </span>
                      </div>

                      <div className="rounded-xl border border-divider/60 bg-surface/65 px-3 py-2.5">
                        <span className="flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-wider text-text-muted">
                          <Globe className="h-3 w-3 text-secondary" />
                          Respostas
                        </span>
                        <span className="mt-1 block font-mono text-xs font-semibold text-text-primary">
                          {sys.response_language.toUpperCase()}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="mt-6 pt-1">
                    <Button
                      fullWidth
                      className="h-10 bg-button-gradient font-semibold text-white shadow-sm transition-transform hover:opacity-95 active:scale-[0.99]"
                      endContent={
                        !createConversation.isPending ? (
                          <ArrowRight className="h-4 w-4" />
                        ) : undefined
                      }
                      isLoading={createConversation.isPending}
                      radius="lg"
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
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>

        {/* Como funciona / Limites */}
        <section className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <div className="rounded-2xl border border-divider/70 bg-card p-5 shadow-xs">
            <div className="mb-3 flex items-center gap-3">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-success/30 bg-success/12 text-success">
                <ShieldCheck className="h-4 w-4" />
              </div>
              <h3 className="font-display text-base font-semibold text-text-primary">
                Respostas fundamentadas (Grounding estrito)
              </h3>
            </div>
            <p className="text-xs leading-relaxed text-text-secondary sm:text-sm">
              O assistente consulta exclusivamente os trechos recuperados do PDF
              indexado (até 5 trechos por pergunta) e exibe as citações em cada
              resposta. Quando o livro não sustenta uma resposta, o bot informa
              explicitamente que não encontrou a regra.
            </p>
          </div>

          <div className="rounded-2xl border border-divider/70 bg-card p-5 shadow-xs">
            <div className="mb-3 flex items-center gap-3">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-secondary/35 bg-secondary/15 text-secondary">
                <Clock className="h-4 w-4" />
              </div>
              <h3 className="font-display text-base font-semibold text-text-primary">
                Memória da conversa &amp; Limite de uso
              </h3>
            </div>
            <p className="text-xs leading-relaxed text-text-secondary sm:text-sm">
              Cada pergunta considera o contexto das últimas 10 mensagens da
              conversa salva na sua conta. Há um limite de uso por hora para
              controle da API — caso atingido, aguarde a renovação da janela.
            </p>
          </div>
        </section>

        {/* Atribuição Legal CC BY 4.0 */}
        <section className="rounded-2xl border border-divider/70 bg-card p-6 shadow-xs">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-3 border-b border-divider/50 pb-3">
            <div className="flex items-center gap-3">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-primary/30 bg-primary/12 text-primary dark:border-secondary/35 dark:bg-secondary/15 dark:text-secondary">
                <Scale className="h-4 w-4" />
              </div>
              <h3 className="font-display text-base font-semibold text-text-primary">
                Licença e Atribuição — Dungeons &amp; Dragons SRD 5.2.1
              </h3>
            </div>
            <a
              className="inline-flex items-center gap-1.5 rounded-full border border-secondary/35 bg-secondary/10 px-3 py-1 text-xs font-semibold text-primary transition-colors hover:border-secondary/60 hover:bg-secondary/15 dark:text-secondary"
              href={siteConfig.ccByUrl}
              rel="noopener noreferrer"
              target="_blank"
            >
              <span>CC BY 4.0</span>
              <ExternalLink className="h-3 w-3" />
            </a>
          </div>
          <SrdAttribution />
        </section>
      </div>
    </TemplateBase>
  );
}
