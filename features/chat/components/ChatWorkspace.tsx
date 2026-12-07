"use client";

import type { ApiError } from "@/lib/api";
import type { RpgSystem } from "../types";

import React, { useEffect, useMemo, useRef, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import clsx from "clsx";
import { Button, Chip } from "@heroui/react";
import {
  AlertTriangle,
  BookOpen,
  Compass,
  Loader2,
  MessageSquare,
  MessageSquarePlus,
  PanelLeftOpen,
  Search,
  Send,
  ShieldAlert,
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

const MAX_QUESTION_LENGTH = 2000;

const STARTER_PROMPTS = [
  {
    icon: Swords,
    category: "Combate & Equipamento",
    prompt: "What is the Longbow's range, damage, and weapon properties?",
  },
  {
    icon: ShieldAlert,
    category: "Regras de Jogo",
    prompt: "How do death saving throws work when a character drops to 0 HP?",
  },
  {
    icon: Wand2,
    category: "Criação de Personagem",
    prompt: "Help me create a level 1 Elf Wizard step by step using the SRD.",
  },
  {
    icon: Compass,
    category: "Magias & Concentração",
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

  // Sincroniza ID da URL caso mude externamente
  useEffect(() => {
    setActiveConversationId(initialId);
  }, [initialId]);

  // Define sistema padrão assim que a lista carregar
  useEffect(() => {
    if (!selectedSystemSlug && systems.length > 0) {
      setSelectedSystemSlug(systems[0].slug);
    }
  }, [systems, selectedSystemSlug]);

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

  // Auto-scroll ao receber novas mensagens ou iniciar envio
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

      // Devolve o rascunho ao campo caso o envio tenha falhado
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
    <div className="flex h-full flex-col bg-card">
      {/* Topo da barra de conversas: seletor de sistema + botão Nova conversa */}
      <div className="space-y-3 border-b border-divider p-4">
        <div className="flex items-center justify-between gap-2">
          <h2 className="text-sm font-semibold text-foreground">Conversas</h2>
          {isMobileListOpen && (
            <button
              aria-label="Fechar lista de conversas"
              className="rounded-lg p-1 text-text-secondary hover:bg-default-100 md:hidden"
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
              className="text-xs font-medium text-text-secondary"
              htmlFor="system-select"
            >
              Sistema da nova conversa
            </label>
            <select
              className="w-full rounded-xl border border-divider bg-background px-3 py-2 text-xs text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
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
          className="bg-primary font-semibold text-white hover:bg-primary/90"
          isDisabled={isBusy || systems.length === 0}
          isLoading={createConversationMutation.isPending && !pendingQuestion}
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
          <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-text-secondary" />
          <input
            aria-label="Filtrar conversas"
            className="w-full rounded-xl border border-divider bg-background py-1.5 pl-8 pr-7 text-xs text-foreground placeholder:text-text-secondary focus:outline-none focus:ring-2 focus:ring-primary"
            placeholder="Buscar conversa..."
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
          {searchTerm && (
            <button
              aria-label="Limpar busca"
              className="absolute right-2 top-1/2 -translate-y-1/2 text-text-secondary hover:text-foreground"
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
          <div className="flex items-center justify-center gap-2 py-8 text-xs text-text-secondary">
            <Loader2 className="h-4 w-4 animate-spin text-primary" />
            <span>Carregando histórico...</span>
          </div>
        ) : filteredConversations.length === 0 ? (
          <div className="px-3 py-8 text-center text-xs text-text-secondary">
            {searchTerm
              ? "Nenhuma conversa encontrada para esse filtro."
              : "Você ainda não iniciou conversas. Envie uma pergunta ao lado para começar!"}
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
                      "flex w-full flex-col gap-1 rounded-xl px-3 py-2.5 text-left transition-colors",
                      isSelected
                        ? "bg-primary/12 text-primary dark:bg-primary/25 dark:text-white"
                        : "text-foreground hover:bg-default-100",
                    )}
                    type="button"
                    onClick={() => selectConversation(conv.id)}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <span className="line-clamp-1 text-xs font-semibold">
                        {conv.title || "Nova conversa"}
                      </span>
                      <span className="shrink-0 text-[10px] text-text-secondary">
                        {formatConversationDate(conv.created_at)}
                      </span>
                    </div>
                    <div className="flex items-center gap-1.5 text-[11px] text-text-secondary">
                      <MessageSquare className="h-3 w-3 shrink-0" />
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
      <aside className="hidden h-full w-72 shrink-0 border-r border-divider lg:w-80 md:block">
        {renderSidebarContent()}
      </aside>

      {/* Drawer Mobile de Conversas */}
      {isMobileListOpen && (
        <div className="fixed inset-0 z-50 flex md:hidden">
          <div
            aria-hidden="true"
            className="fixed inset-0 bg-black/40"
            onClick={() => setIsMobileListOpen(false)}
          />
          <div className="relative z-10 h-full w-72 max-w-[85vw] shadow-xl">
            {renderSidebarContent()}
          </div>
        </div>
      )}

      {/* Área Principal do Chat */}
      <section className="flex min-w-0 flex-1 flex-col">
        {/* Cabeçalho da Conversa */}
        <header className="flex shrink-0 items-center justify-between gap-3 border-b border-divider bg-card/80 px-4 py-3 pl-14 backdrop-blur-sm md:pl-6 lg:pl-6">
          <div className="flex min-w-0 items-center gap-2.5">
            <button
              aria-label="Abrir histórico de conversas"
              className="inline-flex items-center justify-center rounded-lg border border-divider p-1.5 text-foreground hover:bg-default-100 md:hidden"
              type="button"
              onClick={() => setIsMobileListOpen(true)}
            >
              <PanelLeftOpen className="h-4 w-4" />
            </button>

            <div className="min-w-0">
              <h1 className="truncate text-sm font-semibold text-foreground sm:text-base">
                {activeConversation?.title ||
                  (activeConversationId
                    ? "Nova conversa"
                    : "Assistente de Regras & Personagens")}
              </h1>
              {activeSystem ? (
                <p className="truncate text-xs text-text-secondary">
                  {activeSystem.name} · Respostas em{" "}
                  {formatLanguageLabel(activeSystem.response_language)}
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
              <Chip
                className="hidden sm:inline-flex"
                color="primary"
                size="sm"
                startContent={<BookOpen className="ml-1 h-3 w-3" />}
                variant="flat"
              >
                {activeSystem.slug}
              </Chip>
            )}
            {activeConversationId !== null && (
              <Button
                className="md:hidden"
                isDisabled={isBusy}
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
        <div className="flex-1 overflow-y-auto px-4 py-6 sm:px-6">
          <div className="mx-auto max-w-3xl space-y-5">
            {systemsQuery.isError && (
              <div
                className="flex items-start gap-3 rounded-xl border border-red-400/50 bg-red-100/70 p-4 text-xs text-red-800 dark:border-red-700/60 dark:bg-red-900/30 dark:text-red-300"
                role="alert"
              >
                <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
                <div>
                  <p className="font-semibold">
                    Não foi possível carregar os sistemas da API.
                  </p>
                  <p className="mt-0.5">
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
              <div className="flex items-center justify-center gap-2.5 py-16 text-sm text-text-secondary">
                <Loader2 className="h-5 w-5 animate-spin text-primary" />
                <span>Carregando mensagens da conversa...</span>
              </div>
            ) : showEmptyWelcome ? (
              <div className="space-y-6 py-4 sm:py-8">
                <div className="space-y-2 text-center">
                  <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-primary/10 text-primary">
                    <Sparkles className="h-6 w-6" />
                  </div>
                  <h2 className="text-lg font-bold text-foreground sm:text-xl">
                    Tire dúvidas de regras ou crie seu personagem
                  </h2>
                  <p className="mx-auto max-w-xl text-xs leading-relaxed text-text-secondary sm:text-sm">
                    Todas as respostas são fundamentadas exclusivamente nos
                    trechos recuperados do{" "}
                    <strong>
                      {activeSystem?.name || "Dungeons & Dragons SRD 5.2.1"}
                    </strong>
                    , exibindo as citações do livro. No SRD 5.2.1, o assistente
                    responde em{" "}
                    <strong>
                      {activeSystem
                        ? formatLanguageLabel(activeSystem.response_language)
                        : "Inglês (EN)"}
                    </strong>
                    .
                  </p>
                </div>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  {STARTER_PROMPTS.map((item) => {
                    const Icon = item.icon;

                    return (
                      <button
                        key={item.prompt}
                        className="group flex items-start gap-3 rounded-2xl border border-divider bg-card p-3.5 text-left transition-all hover:border-primary/50 hover:shadow-sm disabled:opacity-50"
                        disabled={isBusy || systems.length === 0}
                        type="button"
                        onClick={() => void submitQuestion(item.prompt)}
                      >
                        <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary transition-colors group-hover:bg-primary group-hover:text-white">
                          <Icon className="h-4 w-4" />
                        </div>
                        <div className="min-w-0 space-y-1">
                          <span className="block text-[11px] font-semibold uppercase tracking-wide text-text-secondary">
                            {item.category}
                          </span>
                          <span className="block text-xs font-medium leading-snug text-foreground">
                            {item.prompt}
                          </span>
                        </div>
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

        {/* Rodapé: Alerta de erro + Composer + Atribuição CC BY 4.0 */}
        <div className="shrink-0 border-t border-divider bg-card/90 px-4 py-3 backdrop-blur-sm sm:px-6">
          <div className="mx-auto max-w-3xl space-y-2.5">
            {actionError && (
              <div
                className={clsx(
                  "flex items-start justify-between gap-3 rounded-xl border px-3.5 py-2.5 text-xs",
                  actionError.isRateLimit
                    ? "border-amber-400/60 bg-amber-100/70 text-amber-900 dark:border-amber-600/50 dark:bg-amber-950/40 dark:text-amber-200"
                    : "border-red-400/50 bg-red-100/70 text-red-800 dark:border-red-700/60 dark:bg-red-900/30 dark:text-red-300",
                )}
                role="alert"
              >
                <div className="flex items-start gap-2">
                  <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
                  <span>{actionError.message}</span>
                </div>
                <button
                  aria-label="Fechar alerta"
                  className="shrink-0 rounded p-0.5 opacity-70 hover:opacity-100"
                  type="button"
                  onClick={() => setActionError(null)}
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              </div>
            )}

            <form
              className="flex items-end gap-2 rounded-2xl border border-divider bg-background px-3.5 py-2 focus-within:border-primary focus-within:ring-1 focus-within:ring-primary"
              onSubmit={handleFormSubmit}
            >
              <textarea
                ref={textareaRef}
                aria-label="Digite sua pergunta sobre regras ou criação de personagem"
                className="max-h-36 min-h-[40px] flex-1 resize-none bg-transparent py-2 text-sm text-foreground placeholder:text-text-secondary focus:outline-none disabled:opacity-60"
                disabled={isBusy || systems.length === 0}
                maxLength={MAX_QUESTION_LENGTH}
                placeholder={
                  systems.length === 0
                    ? "Aguardando sistema indexado..."
                    : "Ask a rules question or build a character... (Enter envia, Shift+Enter quebra linha)"
                }
                rows={1}
                value={draft}
                onChange={(e) => setDraft(e.target.value)}
                onKeyDown={handleComposerKeyDown}
              />

              <div className="flex shrink-0 items-center gap-2 pb-1">
                <span
                  className={clsx(
                    "hidden font-mono text-[11px] sm:inline",
                    draft.length > MAX_QUESTION_LENGTH * 0.9
                      ? "text-danger"
                      : "text-text-secondary",
                  )}
                >
                  {draft.length}/{MAX_QUESTION_LENGTH}
                </span>

                <Button
                  isIconOnly
                  aria-label="Enviar mensagem"
                  className="bg-primary text-white hover:bg-primary/90"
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

            <div className="text-center">
              <SrdAttribution compact />
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

export default ChatWorkspace;
