"use client";

import type { ChatMessage } from "../types";

import React, { useState } from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import clsx from "clsx";
import { Check, Copy, User as UserIcon } from "lucide-react";

import CitationList from "./CitationList";

import { Logo } from "@/components/icons";

interface MessageBubbleProps {
  message: ChatMessage;
}

function formatMessageTime(isoDate: string): string {
  try {
    const date = new Date(isoDate);

    if (Number.isNaN(date.getTime())) return "";

    return date.toLocaleTimeString("pt-BR", {
      hour: "2-digit",
      minute: "2-digit",
    });
  } catch {
    return "";
  }
}

export function MessageBubble({ message }: MessageBubbleProps) {
  const isUser = message.role === "user";
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(message.content);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard indisponível
    }
  };

  const formattedTime = formatMessageTime(message.created_at);

  if (isUser) {
    return (
      <div className="flex justify-end gap-3">
        <div className="max-w-[85%] sm:max-w-[75%]">
          <div className="rounded-2xl rounded-tr-sm bg-gradient-to-br from-primary to-primary/85 px-4 py-3 text-sm leading-relaxed text-white shadow-sm ring-1 ring-white/10">
            <p className="whitespace-pre-wrap break-words">{message.content}</p>
          </div>
          {formattedTime && (
            <p className="mt-1.5 text-right text-[11px] text-text-muted">
              {formattedTime}
            </p>
          )}
        </div>
        <div className="mt-0.5 hidden h-8 w-8 shrink-0 items-center justify-center rounded-xl border border-primary/30 bg-primary/12 text-primary sm:flex">
          <UserIcon className="h-4 w-4" />
        </div>
      </div>
    );
  }

  return (
    <div className="flex justify-start gap-3">
      <div className="mt-0.5 hidden h-8 w-8 shrink-0 items-center justify-center rounded-xl border border-secondary/35 bg-gradient-to-br from-primary/15 to-secondary/15 text-primary shadow-xs dark:text-secondary sm:flex">
        <Logo size={20} />
      </div>

      <div className="min-w-0 max-w-[96%] flex-1 sm:max-w-[88%]">
        <div className="rounded-2xl rounded-tl-sm border border-divider/70 bg-card px-5 py-4 text-sm text-text-primary shadow-sm">
          {/* Cabeçalho discreto da resposta */}
          <div className="mb-3 flex items-center justify-between gap-2 border-b border-divider/50 pb-2">
            <div className="flex items-center gap-2">
              <span className="font-display text-xs font-semibold tracking-wide text-text-primary">
                Polaris
              </span>
              <span className="rounded-full bg-secondary/15 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-secondary">
                Oráculo SRD
              </span>
            </div>

            <div className="flex items-center gap-2 text-[11px] text-text-muted">
              {formattedTime && <span>{formattedTime}</span>}
              <button
                aria-label="Copiar resposta"
                className="inline-flex items-center gap-1 rounded-lg border border-transparent px-2 py-0.5 text-text-secondary transition-colors hover:border-divider/70 hover:bg-surface hover:text-text-primary"
                type="button"
                onClick={handleCopy}
              >
                {copied ? (
                  <>
                    <Check className="h-3.5 w-3.5 text-success" />
                    <span className="text-success">Copiado</span>
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5" />
                    <span>Copiar</span>
                  </>
                )}
              </button>
            </div>
          </div>

          <div
            className={clsx(
              "space-y-3 leading-relaxed break-words text-text-primary",
              "[&_h1]:font-display [&_h1]:text-base [&_h1]:font-semibold [&_h1]:text-text-primary",
              "[&_h2]:font-display [&_h2]:text-sm [&_h2]:font-semibold [&_h2]:text-text-primary",
              "[&_h3]:text-sm [&_h3]:font-semibold [&_h3]:text-text-primary",
              "[&_strong]:font-semibold [&_strong]:text-text-primary",
              "[&_ul]:list-disc [&_ul]:space-y-1.5 [&_ul]:pl-5 [&_ul]:marker:text-secondary",
              "[&_ol]:list-decimal [&_ol]:space-y-1.5 [&_ol]:pl-5 [&_ol]:marker:font-semibold [&_ol]:marker:text-secondary",
              "[&_code]:rounded-md [&_code]:border [&_code]:border-divider/60 [&_code]:bg-surface [&_code]:px-1.5 [&_code]:py-0.5 [&_code]:font-mono [&_code]:text-xs [&_code]:text-primary dark:[&_code]:text-secondary",
              "[&_pre]:overflow-x-auto [&_pre]:rounded-xl [&_pre]:border [&_pre]:border-divider/60 [&_pre]:bg-surface [&_pre]:p-3.5",
              "[&_pre_code]:border-0 [&_pre_code]:bg-transparent [&_pre_code]:p-0",
              "[&_table]:w-full [&_table]:overflow-hidden [&_table]:rounded-xl [&_table]:border-collapse [&_table]:text-xs",
              "[&_th]:border [&_th]:border-divider/70 [&_th]:bg-surface [&_th]:px-3 [&_th]:py-2 [&_th]:text-left [&_th]:font-semibold [&_th]:text-text-primary",
              "[&_td]:border [&_td]:border-divider/60 [&_td]:px-3 [&_td]:py-2 [&_td]:text-text-secondary",
              "[&_blockquote]:rounded-r-lg [&_blockquote]:border-l-2 [&_blockquote]:border-secondary [&_blockquote]:bg-surface/60 [&_blockquote]:py-2 [&_blockquote]:pl-3.5 [&_blockquote]:pr-3 [&_blockquote]:italic [&_blockquote]:text-text-secondary",
            )}
          >
            <ReactMarkdown remarkPlugins={[remarkGfm]}>
              {message.content}
            </ReactMarkdown>
          </div>

          <CitationList citations={message.citations} />
        </div>
      </div>
    </div>
  );
}

interface PendingTurnViewProps {
  question: string;
}

export function PendingTurnView({ question }: PendingTurnViewProps) {
  return (
    <div className="space-y-5">
      <div className="flex justify-end gap-3">
        <div className="max-w-[85%] sm:max-w-[75%]">
          <div className="rounded-2xl rounded-tr-sm bg-gradient-to-br from-primary to-primary/85 px-4 py-3 text-sm leading-relaxed text-white shadow-sm ring-1 ring-white/10">
            <p className="whitespace-pre-wrap break-words">{question}</p>
          </div>
        </div>
        <div className="mt-0.5 hidden h-8 w-8 shrink-0 items-center justify-center rounded-xl border border-primary/30 bg-primary/12 text-primary sm:flex">
          <UserIcon className="h-4 w-4" />
        </div>
      </div>

      <div className="flex justify-start gap-3">
        <div className="mt-0.5 hidden h-8 w-8 shrink-0 items-center justify-center rounded-xl border border-secondary/40 bg-gradient-to-br from-primary/15 to-secondary/20 text-secondary sm:flex">
          <Logo className="animate-pulse" size={20} />
        </div>
        <div className="rounded-2xl rounded-tl-sm border border-secondary/30 bg-card px-5 py-4 text-sm text-text-secondary shadow-sm">
          <div className="flex items-center gap-3">
            <span aria-hidden="true" className="inline-flex items-center gap-1">
              <span className="h-2 w-2 animate-bounce rounded-full bg-primary [animation-delay:-0.24s]" />
              <span className="h-2 w-2 animate-bounce rounded-full bg-secondary [animation-delay:-0.12s]" />
              <span className="h-2 w-2 animate-bounce rounded-full bg-primary" />
            </span>
            <span className="text-xs font-medium text-text-secondary sm:text-sm">
              Consultando trechos do livro de regras e formulando resposta...
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
