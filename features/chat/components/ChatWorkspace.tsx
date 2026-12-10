"use client";

import type { ApiError } from "@/lib/api";
import type { RpgSystem } from "../types";

import React, { useEffect, useMemo, useRef, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import clsx from "clsx";
import { Button } from "@heroui/react";
import {
  AlertTriangle,
  ArrowUpRight,
  BookOpen,
  Compass,
  Loader2,
  MessageSquare,
  MessageSquarePlus,
  PanelLeftOpen,
  Search,
  Send,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  Swords,
  Wand2,
  X,
} from "lucide-react";

import {
  useConversationDetailQuery,
  useConversationsQuery,
  useCreateConversationMutation,
  useSendMessageMutation,
  useSystemsQuery,
} from "../hooks/useChatQueries";

import { MessageBubble, PendingTurnView } from "./MessageBubble";

import SrdAttribution from "@/components/common/SrdAttribution";
import { Logo } from "@/components/icons";

const MAX_QUESTION_LENGTH = 2000;

const STARTER_PROMPTS = [
  {
    icon: Swords,
    category: "Combate & Equipamento",
    accent: "text-primary bg-primary/12 border-primary/25",
    prompt: "What is the Longbow's range, damage, and weapon properties?",
  },
  {
    icon: ShieldAlert,
    category: "Regras de Jogo",
    accent: "text-secondary bg-secondary/15 border-secondary/30",
    prompt: "How do death saving throws work when a character drops to 0 HP?",
  },
  {
    icon: Wand2,
    category: "Criação de Personagem",
    accent: "text-primary bg-primary/12 border-primary/25",
    prompt: "Help me create a level 1 Elf Wizard step by step using the SRD.",
  },
  {
    icon: Compass,
    category: "Magias & Concentração",
    accent: "text-secondary bg-secondary/15 border-secondary/30",
    prompt:
      "How does concentration work when a spellcaster takes damage in combat?",
  },
];

function formatLanguageLabel(code: string): string {
  const normalized = code.toLowerCase();

  if (normalized.startsWith("en")) return "Inglês (EN)";
  if (normalized.startsWith("pt")) return "Português (PT-BR)";

  return code.toUpperCase();
}

function formatConversationDate(isoDate: string): string {
  try {
    const date = new Date(isoDate);

    if (Number.isNaN(date.getTime())) return "";

    return date.toLocaleDateString("pt-BR", {
      day: "2-digit",
      month: "short",
    });
  } catch {
    return "";
  }
}

export function ChatWorkspace() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const paramId = searchParams.get("c");
  const initialId =
    paramId && !Number.isNaN(Number(paramId)) ? Number(paramId) : null;

  const [activeConversationId, setActiveConversationId] = useState<
    number | null
  >(initialId);
  const [selectedSystemSlug, setSelectedSystemSlug] = useState<string>("");
  const [searchTerm, setSearchTerm] = useState("");
  const [draft, setDraft] = useState("");
  const [pendingQuestion, setPendingQuestion] = useState<string | null>(null);
  const [actionError, setActionError] = useState<{
    message: string;
    isRateLimit?: boolean;
  } | null>(null);
  const [isMobileListOpen, setIsMobileListOpen] = useState(false);

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const systemsQuery = useSystemsQuery();
  const conversationsQuery = useConversationsQuery();
  const detailQuery = useConversationDetailQuery(activeConversationId);
  const createConversationMutation = useCreateConversationMutation();
  const sendMessageMutation = useSendMessageMutation();

  const systems = useMemo(() => systemsQuery.data ?? [], [systemsQuery.data]);
  const conversations = useMemo(
    () => conversationsQuery.data ?? [],
    [conversationsQuery.data],
  );

  useEffect(() => {
    setActiveConversationId(initialId);
  }, [initialId]);

  useEffect(() => {
    if (!selectedSystemSlug && systems.length > 0) {
      setSelectedSystemSlug(systems[0].slug);
    }
  }, [systems, selectedSystemSlug]);

  // Auto-resize suave do textarea
  useEffect(() => {
    const el = textareaRef.current;

    if (!el) return;
    el.style.height = "auto";
    el.style.height = `${Math.min(el.scrollHeight, 144)}px`;
  }, [draft]);

  const systemMap = useMemo(() => {
    const map = new Map<string, RpgSystem>();

    systems.forEach((sys) => map.set(sys.slug, sys));

    return map;
  }, [systems]);

  const activeConversation = detailQuery.data ?? null;
  const activeSystemSlug =
    activeConversation?.system_slug ||
    selectedSystemSlug ||
    systems[0]?.slug ||
    "";
  const activeSystem = systemMap.get(activeSystemSlug) ?? null;

  const filteredConversations = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();

    if (!q) return conversations;

    return conversations.filter((conv) => {
      const title = (conv.title || "Nova conversa").toLowerCase();
      const sysName = (
        systemMap.get(conv.system_slug)?.name || conv.system_slug
      ).toLowerCase();

      return title.includes(q) || sysName.includes(q);
    });
  }, [conversations, searchTerm, systemMap]);

  const isBusy =
    createConversationMutation.isPending || sendMessageMutation.isPending;

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [activeConversation?.messages.length, pendingQuestion]);

  const selectConversation = (id: number | null) => {
    setActiveConversationId(id);
    setActionError(null);
    setIsMobileListOpen(false);

    if (id !== null) {
      router.replace(`/sistema/chat?c=${id}`, { scroll: false });
    } else {
      router.replace("/sistema/chat", { scroll: false });
    }
  };

  const handleStartNewConversation = async () => {
    setActionError(null);

    const slugToUse = selectedSystemSlug || systems[0]?.slug;

    if (!slugToUse) {
      setActionError({
        message:
          "Nenhum sistema de RPG indexado está disponível no momento. Verifique a ingestão do PDF no backend.",
      });

      return;
    }

    try {
      const created = await createConversationMutation.mutateAsync(slugToUse);

      selectConversation(created.id);
      textareaRef.current?.focus();
    } catch (err) {
      const apiErr = err as Partial<ApiError>;

      setActionError({
        message: apiErr?.message || "Não foi possível criar uma nova conversa.",
      });
    }
  };

  const submitQuestion = async (rawContent: string) => {
    const content = rawContent.trim();

    if (!content || isBusy) return;

    if (content.length > MAX_QUESTION_LENGTH) {
      setActionError({
        message: `A pergunta deve ter no máximo ${MAX_QUESTION_LENGTH} caracteres.`,
      });

      return;
    }

    setActionError(null);
    setDraft("");
    setPendingQuestion(content);

    let targetConversationId = activeConversationId;

    try {
      if (targetConversationId === null) {
        const slugToUse = selectedSystemSlug || systems[0]?.slug;

        if (!slugToUse) {
          throw {
            message:
              "Nenhum sistema indexado disponível para iniciar a conversa.",
            status: 409,
          };
        }

        const created = await createConversationMutation.mutateAsync(slugToUse);

        targetConversationId = created.id;
        setActiveConversationId(created.id);
        router.replace(`/sistema/chat?c=${created.id}`, { scroll: false });
      }

      await sendMessageMutation.mutateAsync({
        conversationId: targetConversationId,
        content,
      });
    } catch (err) {
      const apiErr = err as Partial<ApiError>;

      setDraft(content);
      setActionError({
        message:
          apiErr?.message ||
          "Falha ao consultar o assistente. Tente novamente em instantes.",
        isRateLimit: apiErr?.status === 429,
      });
    } finally {
      setPendingQuestion(null);
    }
  };

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    void submitQuestion(draft);
  };

  const handleComposerKeyDown = (
    e: React.KeyboardEvent<HTMLTextAreaElement>,
  ) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      void submitQuestion(draft);
    }
  };

  const renderSidebarContent = () => (
    <div className="flex h-full flex-col bg-surface/85 backdrop-blur-md">
      {/* Topo da barra de conversas */}
      <div className="space-y-3 border-b border-divider/60 p-4">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <h2 className="font-display text-sm font-semibold tracking-tight text-text-primary">
              Sessões
            </h2>
            <span className="rounded-full border border-divider/70 bg-card px-2 py-0.5 font-mono text-[10px] font-medium text-text-secondary">
              {conversations.length}
            </span>
          </div>
          {isMobileListOpen && (
            <button
              aria-label="Fechar lista de conversas"
              className="rounded-lg p-1 text-text-secondary hover:bg-card hover:text-text-primary md:hidden"
              type="button"
              onClick={() => setIsMobileListOpen(false)}
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>

        {systems.length > 1 && (
          <div className="space-y-1">
            <label
              className="text-[11px] font-medium uppercase tracking-wider text-text-muted"
              htmlFor="system-select"
            >
              Sistema da nova conversa
            </label>
            <select
              className="w-full rounded-xl border border-divider/70 bg-card px-3 py-2 text-xs text-text-primary focus:border-secondary focus:outline-none focus:ring-2 focus:ring-secondary/25"
              id="system-select"
              value={selectedSystemSlug}
              onChange={(e) => setSelectedSystemSlug(e.target.value)}
            >
              {systems.map((sys) => (
                <option key={sys.slug} value={sys.slug}>
                  {sys.name} ({sys.response_language})
                </option>
              ))}
            </select>
          </div>
        )}

        <Button
          fullWidth
          className="h-9 bg-button-gradient font-semibold text-white shadow-sm transition-transform hover:opacity-95 active:scale-[0.99]"
          isDisabled={isBusy || systems.length === 0}
          isLoading={createConversationMutation.isPending && !pendingQuestion}
          radius="lg"
          size="sm"
          startContent={
            !(createConversationMutation.isPending && !pendingQuestion) ? (
              <MessageSquarePlus className="h-4 w-4" />
            ) : undefined
          }
          onPress={handleStartNewConversation}
        >
          Nova conversa
        </Button>

        {/* Busca de conversas */}
        <div className="relative">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-text-muted" />
          <input
            aria-label="Filtrar conversas"
            className="w-full rounded-xl border border-divider/70 bg-card py-2 pl-8 pr-7 text-xs text-text-primary placeholder:text-text-muted focus:border-secondary focus:outline-none focus:ring-2 focus:ring-secondary/20"
            placeholder="Buscar no histórico..."
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
          {searchTerm && (
            <button
              aria-label="Limpar busca"
              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-text-muted hover:text-text-primary"
              type="button"
              onClick={() => setSearchTerm("")}
            >
              <X className="h-3.5 w-3.5" />
            </button>
          )}
        </div>
      </div>

      {/* Lista de conversas */}
      <div className="flex-1 overflow-y-auto p-2.5">
        {conversationsQuery.isLoading ? (
          <div className="flex items-center justify-center gap-2 py-10 text-xs text-text-secondary">
            <Loader2 className="h-4 w-4 animate-spin text-secondary" />
            <span>Carregando histórico...</span>
          </div>
        ) : filteredConversations.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-divider/70 bg-card/50 px-4 py-8 text-center text-xs leading-relaxed text-text-secondary">
            {searchTerm
              ? "Nenhuma conversa encontrada para esse filtro."
              : "Seu grimório de conversas está vazio. Envie uma pergunta ao lado para iniciar."}
          </div>
        ) : (
          <ul className="space-y-1">
            {filteredConversations.map((conv) => {
              const isSelected = conv.id === activeConversationId;
              const sys = systemMap.get(conv.system_slug);

              return (
                <li key={conv.id}>
                  <button
                    className={clsx(
                      "group relative flex w-full flex-col gap-1 rounded-xl px-3 py-2.5 text-left transition-all",
                      isSelected
                        ? "bg-card text-text-primary shadow-xs ring-1 ring-secondary/45"
                        : "text-text-secondary hover:bg-card/70 hover:text-text-primary",
                    )}
                    type="button"
                    onClick={() => selectConversation(conv.id)}
                  >
                    {isSelected && (
                      <span
                        aria-hidden="true"
                        className="absolute left-0 top-2.5 bottom-2.5 w-0.5 rounded-r-full bg-secondary"
                      />
                    )}
                    <div className="flex items-start justify-between gap-2">
                      <span
                        className={clsx(
                          "line-clamp-1 text-xs",
                          isSelected
                            ? "font-semibold text-text-primary"
                            : "font-medium",
                        )}
                      >
                        {conv.title || "Nova conversa"}
                      </span>
                      <span className="shrink-0 font-mono text-[10px] text-text-muted">
                        {formatConversationDate(conv.created_at)}
                      </span>
                    </div>
                    <div className="flex items-center gap-1.5 text-[11px] text-text-muted">
                      <MessageSquare
                        className={clsx(
                          "h-3 w-3 shrink-0",
                          isSelected ? "text-secondary" : "text-text-muted",
                        )}
                      />
                      <span className="truncate">
                        {sys?.name || conv.system_slug}
                      </span>
                    </div>
                  </button>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </div>
  );

  const messages = activeConversation?.messages ?? [];
  const showEmptyWelcome =
    !detailQuery.isLoading && messages.length === 0 && !pendingQuestion;

  return (
    <div className="relative flex h-dvh w-full overflow-hidden bg-background">
      {/* Sidebar Desktop de Conversas */}
      <aside className="hidden h-full w-72 shrink-0 border-r border-divider/60 md:block lg:w-80">
        {renderSidebarContent()}
      </aside>

      {/* Drawer Mobile de Conversas */}
      {isMobileListOpen && (
        <div className="fixed inset-0 z-50 flex md:hidden">
          <div
            aria-hidden="true"
            className="fixed inset-0 bg-black/55 backdrop-blur-xs"
            onClick={() => setIsMobileListOpen(false)}
          />
          <div className="relative z-10 h-full w-76 max-w-[85vw] border-r border-divider/60 shadow-2xl">
            {renderSidebarContent()}
          </div>
        </div>
      )}

      {/* Área Principal do Chat */}
      <section className="relative flex min-w-0 flex-1 flex-col">
        {/* Glow sutil de ambiente na área de leitura */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 h-72 bg-[radial-gradient(ellipse_55%_50%_at_50%_0%,color-mix(in_srgb,var(--secondary)_10%,transparent),transparent_72%)]"
        />

        {/* Cabeçalho da Conversa */}
        <header className="relative z-10 flex shrink-0 items-center justify-between gap-3 border-b border-divider/60 bg-card/75 px-4 py-3 pl-14 backdrop-blur-md md:pl-6 lg:pl-6">
          <div className="flex min-w-0 items-center gap-2.5">
            <button
              aria-label="Abrir histórico de conversas"
              className="inline-flex items-center justify-center rounded-xl border border-divider/70 bg-surface p-1.5 text-text-primary transition-colors hover:border-secondary/50 md:hidden"
              type="button"
              onClick={() => setIsMobileListOpen(true)}
            >
              <PanelLeftOpen className="h-4 w-4" />
            </button>

            <div className="min-w-0">
              <h1 className="truncate font-display text-sm font-semibold tracking-tight text-text-primary sm:text-base">
                {activeConversation?.title ||
                  (activeConversationId
                    ? "Nova conversa"
                    : "Oráculo de Regras & Personagens")}
              </h1>
              {activeSystem ? (
                <p className="flex items-center gap-1.5 truncate text-xs text-text-secondary">
                  <span
                    aria-hidden="true"
                    className="inline-block h-1.5 w-1.5 shrink-0 rounded-full bg-success"
                  />
                  <span className="truncate">
                    {activeSystem.name} · Respostas em{" "}
                    {formatLanguageLabel(activeSystem.response_language)}
                  </span>
                </p>
              ) : systemsQuery.isLoading ? (
                <p className="text-xs text-text-secondary">
                  Verificando sistemas indexados...
                </p>
              ) : (
                <p className="text-xs text-danger">
                  Nenhum sistema indexado encontrado
                </p>
              )}
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-2">
            {activeSystem && (
              <span className="hidden items-center gap-1.5 rounded-full border border-secondary/35 bg-secondary/12 px-3 py-1 font-mono text-[11px] font-medium text-primary dark:text-secondary sm:inline-flex">
                <BookOpen className="h-3 w-3" />
                {activeSystem.slug}
              </span>
            )}
            {activeConversationId !== null && (
              <Button
                className="border border-divider/70 bg-surface text-text-primary md:hidden"
                isDisabled={isBusy}
                radius="lg"
                size="sm"
                variant="flat"
                onPress={() => selectConversation(null)}
              >
                Nova
              </Button>
            )}
          </div>
        </header>

        {/* Thread de Mensagens */}
        <div className="relative z-10 flex-1 overflow-y-auto px-4 py-6 sm:px-6">
          <div className="mx-auto max-w-3xl space-y-6">
            {systemsQuery.isError && (
              <div
                className="flex items-start gap-3 rounded-2xl border border-danger/35 bg-danger/10 p-4 text-xs text-danger"
                role="alert"
              >
                <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
                <div>
                  <p className="font-semibold">
                    Não foi possível carregar os sistemas da API.
                  </p>
                  <p className="mt-0.5 opacity-90">
                    Confirme se o backend FastAPI está rodando e acessível em{" "}
                    <code className="font-mono">
                      {process.env.NEXT_PUBLIC_API_URL ||
                        "http://localhost:8002"}
                    </code>
                    .
                  </p>
                </div>
              </div>
            )}

            {detailQuery.isLoading && activeConversationId !== null ? (
              <div className="flex items-center justify-center gap-2.5 py-20 text-sm text-text-secondary">
                <Loader2 className="h-5 w-5 animate-spin text-secondary" />
                <span>Carregando mensagens da conversa...</span>
              </div>
            ) : showEmptyWelcome ? (
              <div className="space-y-8 py-6 sm:py-12">
                {/* Hero editorial */}
                <div className="space-y-4 text-center">
                  <div className="arcane-glow mx-auto flex h-16 w-16 items-center justify-center rounded-2xl border border-secondary/40 bg-gradient-to-br from-primary/15 via-card to-secondary/15 text-primary dark:text-secondary">
                    <Logo size={36} />
                  </div>

                  <div className="space-y-2">
                    <div className="inline-flex items-center gap-1.5 rounded-full border border-secondary/35 bg-secondary/10 px-3 py-1 text-[11px] font-semibold uppercase tracking-wider text-secondary">
                      <Sparkles className="h-3 w-3" />
                      <span>Polaris · Grounded RAG</span>
                    </div>

                    <h2 className="font-display text-2xl font-semibold tracking-tight text-text-primary sm:text-3xl">
                      Tire dúvidas de regras ou crie seu personagem
                    </h2>

                    <p className="mx-auto max-w-xl text-xs leading-relaxed text-text-secondary sm:text-sm">
                      Respostas fundamentadas exclusivamente nos trechos
                      recuperados do{" "}
                      <strong className="font-semibold text-text-primary">
                        {activeSystem?.name || "Dungeons & Dragons SRD 5.2.1"}
                      </strong>
                      , com citações verificáveis do livro. Idioma das
                      respostas:{" "}
                      <strong className="font-semibold text-text-primary">
                        {activeSystem
                          ? formatLanguageLabel(activeSystem.response_language)
                          : "Inglês (EN)"}
                      </strong>
                      .
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center justify-center gap-2 pt-1 text-[11px] text-text-secondary">
                    <span className="inline-flex items-center gap-1.5 rounded-full border border-divider/70 bg-card/80 px-3 py-1">
                      <ShieldCheck className="h-3.5 w-3.5 text-success" />
                      Grounding estrito
                    </span>
                    <span className="inline-flex items-center gap-1.5 rounded-full border border-divider/70 bg-card/80 px-3 py-1">
                      <BookOpen className="h-3.5 w-3.5 text-secondary" />
                      Até 5 citações por resposta
                    </span>
                  </div>
                </div>

                {/* Cartas de consulta inicial */}
                <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
                  {STARTER_PROMPTS.map((item) => {
                    const Icon = item.icon;

                    return (
                      <button
                        key={item.prompt}
                        className="group relative flex items-start gap-3.5 rounded-2xl border border-divider/70 bg-card p-4 text-left shadow-xs transition-all duration-200 hover:-translate-y-0.5 hover:border-secondary/55 hover:shadow-md disabled:pointer-events-none disabled:opacity-50"
                        disabled={isBusy || systems.length === 0}
                        type="button"
                        onClick={() => void submitQuestion(item.prompt)}
                      >
                        <div
                          className={clsx(
                            "mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border transition-transform duration-200 group-hover:scale-105",
                            item.accent,
                          )}
                        >
                          <Icon className="h-4 w-4" />
                        </div>

                        <div className="min-w-0 flex-1 space-y-1 pr-4">
                          <span className="block text-[10px] font-semibold uppercase tracking-[0.14em] text-text-muted">
                            {item.category}
                          </span>
                          <span className="block text-xs font-medium leading-snug text-text-primary sm:text-[13px]">
                            {item.prompt}
                          </span>
                        </div>

                        <ArrowUpRight className="absolute right-3.5 top-3.5 h-4 w-4 text-text-muted transition-all duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-secondary" />
                      </button>
                    );
                  })}
                </div>
              </div>
            ) : (
              <>
                {messages.map((msg) => (
                  <MessageBubble key={msg.id} message={msg} />
                ))}
                {pendingQuestion && (
                  <PendingTurnView question={pendingQuestion} />
                )}
              </>
            )}

            <div ref={messagesEndRef} />
          </div>
        </div>

        {/* Rodapé: Alerta + Composer Flutuante + Atribuição */}
        <div className="relative z-10 shrink-0 border-t border-divider/60 bg-card/85 px-4 py-3.5 backdrop-blur-md sm:px-6">
          <div className="mx-auto max-w-3xl space-y-2.5">
            {actionError && (
              <div
                className={clsx(
                  "flex items-start justify-between gap-3 rounded-xl border px-3.5 py-2.5 text-xs",
                  actionError.isRateLimit
                    ? "border-attention/45 bg-attention/12 text-attention"
                    : "border-danger/40 bg-danger/10 text-danger",
                )}
                role="alert"
              >
                <div className="flex items-start gap-2">
                  <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
                  <span className="leading-relaxed">{actionError.message}</span>
                </div>
                <button
                  aria-label="Fechar alerta"
                  className="shrink-0 rounded p-0.5 opacity-75 hover:opacity-100"
                  type="button"
                  onClick={() => setActionError(null)}
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              </div>
            )}

            <form
              className="flex items-end gap-2.5 rounded-2xl border border-divider/80 bg-background px-4 py-2.5 shadow-sm transition-all focus-within:border-secondary/75 focus-within:ring-2 focus-within:ring-secondary/20"
              onSubmit={handleFormSubmit}
            >
              <textarea
                ref={textareaRef}
                aria-label="Digite sua pergunta sobre regras ou criação de personagem"
                className="max-h-36 min-h-[38px] flex-1 resize-none bg-transparent py-1.5 text-sm text-text-primary placeholder:text-text-muted focus:outline-none disabled:opacity-60"
                disabled={isBusy || systems.length === 0}
                maxLength={MAX_QUESTION_LENGTH}
                placeholder={
                  systems.length === 0
                    ? "Aguardando sistema indexado..."
                    : "Ask a rules question or build a character..."
                }
                rows={1}
                value={draft}
                onChange={(e) => setDraft(e.target.value)}
                onKeyDown={handleComposerKeyDown}
              />

              <div className="flex shrink-0 items-center gap-2.5 pb-0.5">
                {draft.length > 0 && (
                  <span
                    className={clsx(
                      "hidden font-mono text-[11px] sm:inline",
                      draft.length > MAX_QUESTION_LENGTH * 0.9
                        ? "text-danger"
                        : "text-text-muted",
                    )}
                  >
                    {draft.length}/{MAX_QUESTION_LENGTH}
                  </span>
                )}

                <Button
                  isIconOnly
                  aria-label="Enviar mensagem"
                  className="bg-button-gradient text-white shadow-sm transition-transform hover:opacity-95 active:scale-95 disabled:opacity-40"
                  isDisabled={!draft.trim() || isBusy || systems.length === 0}
                  isLoading={isBusy}
                  radius="lg"
                  size="sm"
                  type="submit"
                >
                  {!isBusy && <Send className="h-4 w-4" />}
                </Button>
              </div>
            </form>

            <div className="flex flex-col items-center justify-between gap-1 text-center sm:flex-row">
              <SrdAttribution compact />
              <span className="hidden shrink-0 font-mono text-[10px] text-text-muted sm:inline">
                Enter envia · Shift+Enter quebra linha
              </span>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

export default ChatWorkspace;
