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
      ? "1 trecho consultado no grimório"
      : `${citations.length} trechos consultados no grimório`;

  return (
    <div className="mt-4 border-t border-divider/60 pt-3">
      <button
        aria-expanded={isOpen}
        className="group inline-flex items-center gap-2 rounded-full border border-secondary/30 bg-secondary/10 px-3 py-1 text-xs font-medium text-primary transition-all hover:border-secondary/60 hover:bg-secondary/15 dark:text-secondary"
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
      >
        <BookOpen className="h-3.5 w-3.5 shrink-0" />
        <span>{countLabel}</span>
        {isOpen ? (
          <ChevronUp className="h-3.5 w-3.5 shrink-0 transition-transform" />
        ) : (
          <ChevronDown className="h-3.5 w-3.5 shrink-0 transition-transform" />
        )}
      </button>

      {isOpen && (
        <div className="mt-3 space-y-2.5">
          {citations.map((source, index) => (
            <div
              key={`${source.file_id}-${index}`}
              className="rounded-xl border border-divider/60 border-l-2 border-l-secondary bg-surface/65 p-3.5 text-xs transition-colors hover:border-secondary/40"
            >
              <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 font-semibold text-text-primary">
                  <FileText className="h-3.5 w-3.5 shrink-0 text-secondary" />
                  {source.book}
                </span>
                <span className="rounded-md border border-divider/60 bg-card px-2 py-0.5 font-mono text-[10px] text-text-secondary">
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
