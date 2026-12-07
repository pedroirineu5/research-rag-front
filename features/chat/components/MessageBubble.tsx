"use client";

import type { ChatMessage } from "../types";

import React, { useState } from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import clsx from "clsx";
import { Bot, Check, Copy, Loader2, User as UserIcon } from "lucide-react";

import CitationList from "./CitationList";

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
      <div className="flex justify-end gap-2.5">
        <div className="max-w-[85%] sm:max-w-[75%]">
          <div className="rounded-2xl rounded-tr-sm bg-primary px-4 py-3 text-sm leading-relaxed text-white shadow-sm">
            <p className="whitespace-pre-wrap break-words">{message.content}</p>
          </div>
          {formattedTime && (
            <p className="mt-1 text-right text-[11px] text-text-secondary">
              {formattedTime}
            </p>
          )}
        </div>
        <div className="mt-0.5 hidden h-8 w-8 shrink-0 items-center justify-center rounded-full bg-primary/15 text-primary sm:flex">
          <UserIcon className="h-4 w-4" />
        </div>
      </div>
    );
  }

  return (
    <div className="flex justify-start gap-2.5">
      <div className="mt-0.5 hidden h-8 w-8 shrink-0 items-center justify-center rounded-full bg-secondary/15 text-secondary sm:flex">
        <Bot className="h-4 w-4" />
      </div>

      <div className="min-w-0 max-w-[95%] flex-1 sm:max-w-[85%]">
        <div className="rounded-2xl rounded-tl-sm border border-divider bg-card px-4 py-3.5 text-sm text-foreground shadow-sm">
          <div
            className={clsx(
              "space-y-2.5 leading-relaxed break-words",
              "[&_h1]:text-base [&_h1]:font-bold [&_h2]:text-sm [&_h2]:font-bold [&_h3]:text-sm [&_h3]:font-semibold",
              "[&_ul]:list-disc [&_ul]:space-y-1 [&_ul]:pl-5",
              "[&_ol]:list-decimal [&_ol]:space-y-1 [&_ol]:pl-5",
              "[&_code]:rounded [&_code]:bg-default-100 [&_code]:px-1.5 [&_code]:py-0.5 [&_code]:font-mono [&_code]:text-xs",
              "[&_pre]:overflow-x-auto [&_pre]:rounded-lg [&_pre]:bg-default-100 [&_pre]:p-3",
              "[&_table]:w-full [&_table]:border-collapse [&_table]:text-xs",
              "[&_th]:border [&_th]:border-divider [&_th]:bg-default-100 [&_th]:px-2.5 [&_th]:py-1.5 [&_th]:text-left [&_th]:font-semibold",
              "[&_td]:border [&_td]:border-divider [&_td]:px-2.5 [&_td]:py-1.5",
              "[&_blockquote]:border-l-2 [&_blockquote]:border-primary [&_blockquote]:pl-3 [&_blockquote]:italic [&_blockquote]:text-text-secondary",
            )}
          >
            <ReactMarkdown remarkPlugins={[remarkGfm]}>
              {message.content}
            </ReactMarkdown>
          </div>

          <CitationList citations={message.citations} />

          <div className="mt-2.5 flex items-center justify-between gap-2 pt-1 text-[11px] text-text-secondary">
            <span>{formattedTime}</span>
            <button
              aria-label="Copiar resposta"
              className="inline-flex items-center gap-1 rounded-md px-2 py-0.5 transition-colors hover:bg-default-100 hover:text-foreground"
              type="button"
              onClick={handleCopy}
            >
              {copied ? (
                <>
                  <Check className="h-3.5 w-3.5 text-success" />
                  <span>Copiado</span>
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
      </div>
    </div>
  );
}

interface PendingTurnViewProps {
  question: string;
}

export function PendingTurnView({ question }: PendingTurnViewProps) {
  return (
    <div className="space-y-4">
      <div className="flex justify-end gap-2.5">
        <div className="max-w-[85%] sm:max-w-[75%]">
          <div className="rounded-2xl rounded-tr-sm bg-primary/90 px-4 py-3 text-sm leading-relaxed text-white shadow-sm">
            <p className="whitespace-pre-wrap break-words">{question}</p>
          </div>
        </div>
        <div className="mt-0.5 hidden h-8 w-8 shrink-0 items-center justify-center rounded-full bg-primary/15 text-primary sm:flex">
          <UserIcon className="h-4 w-4" />
        </div>
      </div>

      <div className="flex justify-start gap-2.5">
        <div className="mt-0.5 hidden h-8 w-8 shrink-0 items-center justify-center rounded-full bg-secondary/15 text-secondary sm:flex">
          <Bot className="h-4 w-4" />
        </div>
        <div className="rounded-2xl rounded-tl-sm border border-divider bg-card px-4 py-3.5 text-sm text-text-secondary shadow-sm">
          <div className="flex items-center gap-2.5">
            <Loader2 className="h-4 w-4 animate-spin text-primary" />
            <span>
              Consultando trechos do livro de regras e formulando resposta...
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
