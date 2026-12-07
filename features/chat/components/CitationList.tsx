"use client";

import type { SourceCitation } from "../types";

import React, { useState } from "react";
import { BookOpen, ChevronDown, ChevronUp, FileText } from "lucide-react";

interface CitationListProps {
  citations: SourceCitation[];
}

export function CitationList({ citations }: CitationListProps) {
  const [isOpen, setIsOpen] = useState(false);

  if (!citations || citations.length === 0) {
    return null;
  }

  const countLabel =
    citations.length === 1
      ? "1 trecho consultado no livro"
      : `${citations.length} trechos consultados no livro`;

  return (
    <div className="mt-3 border-t border-divider pt-2.5">
      <button
        aria-expanded={isOpen}
        className="inline-flex items-center gap-1.5 rounded-lg px-2 py-1 text-xs font-medium text-primary transition-colors hover:bg-primary/10"
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
      >
        <BookOpen className="h-3.5 w-3.5 shrink-0" />
        <span>{countLabel}</span>
        {isOpen ? (
          <ChevronUp className="h-3.5 w-3.5 shrink-0" />
        ) : (
          <ChevronDown className="h-3.5 w-3.5 shrink-0" />
        )}
      </button>

      {isOpen && (
        <div className="mt-2.5 space-y-2">
          {citations.map((source, index) => (
            <div
              key={`${source.file_id}-${index}`}
              className="rounded-xl border border-divider bg-background/80 p-3 text-xs"
            >
              <div className="mb-1.5 flex flex-wrap items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 font-semibold text-foreground">
                  <FileText className="h-3.5 w-3.5 shrink-0 text-primary" />
                  {source.book}
                </span>
                <span className="rounded-md bg-default-100 px-2 py-0.5 font-mono text-[11px] text-text-secondary">
                  {source.filename}
                </span>
              </div>
              <p className="whitespace-pre-line leading-relaxed text-text-secondary">
                {source.excerpt}
              </p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default CitationList;
