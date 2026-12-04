"use client";

import {
  ChevronLeft,
  ChevronRight,
  ChevronsLeft,
  ChevronsRight,
} from "lucide-react";

interface TableBottomBarProps {
  page: number;
  pages: number;
  totalItems: number;
  selectedItems: Set<string> | "all";
  showSelectionInfo?: boolean;
  onPageChange: (page: number) => void;
}

function buildPageRange(current: number, total: number): (number | "...")[] {
  if (total <= 7) return Array.from({ length: total }, (_, i) => i + 1);

  const pages: (number | "...")[] = [1];

  if (current > 4) pages.push("...");

  const start = Math.max(2, current - 2);
  const end = Math.min(total - 1, current + 2);

  for (let i = start; i <= end; i++) pages.push(i);

  if (current < total - 3) pages.push("...");
  pages.push(total);

  return pages;
}

export function TableBottomBar({
  page,
  pages,
  totalItems,
  selectedItems,
  showSelectionInfo = true,
  onPageChange,
}: TableBottomBarProps) {
  const pageRange = buildPageRange(page, pages);

  return (
    <div className="flex items-center justify-between px-2 py-2">
      {showSelectionInfo ? (
        <span className="w-[30%] text-xs text-default-400">
          {selectedItems === "all"
            ? "Todos selecionados"
            : `${(selectedItems as Set<string>).size} de ${totalItems} selecionados`}
        </span>
      ) : (
        <div className="w-[30%]" />
      )}

      <div className="flex items-center gap-1">
        <button
          className="flex h-8 w-8 items-center justify-center rounded-full text-foreground/60 transition-colors hover:bg-default-100 disabled:opacity-30 disabled:pointer-events-none"
          disabled={page === 1}
          type="button"
          onClick={() => onPageChange(1)}
        >
          <ChevronsLeft size={15} />
        </button>
        <button
          className="flex h-8 w-8 items-center justify-center rounded-full text-foreground/60 transition-colors hover:bg-default-100 disabled:opacity-30 disabled:pointer-events-none"
          disabled={page === 1}
          type="button"
          onClick={() => onPageChange(page - 1)}
        >
          <ChevronLeft size={15} />
        </button>

        {pageRange.map((p, i) =>
          p === "..." ? (
            <span
              key={`ellipsis-${i}`}
              className="flex h-8 w-8 items-center justify-center text-xs text-default-400"
            >
              …
            </span>
          ) : (
            <button
              key={p}
              className={`flex h-8 w-8 items-center justify-center rounded-full text-sm font-medium transition-colors ${
                p === page
                  ? "bg-primary text-white shadow-sm"
                  : "text-foreground/70 hover:bg-default-100"
              }`}
              type="button"
              onClick={() => onPageChange(p as number)}
            >
              {p}
            </button>
          ),
        )}

        <button
          className="flex h-8 w-8 items-center justify-center rounded-full text-foreground/60 transition-colors hover:bg-default-100 disabled:opacity-30 disabled:pointer-events-none"
          disabled={page === pages}
          type="button"
          onClick={() => onPageChange(page + 1)}
        >
          <ChevronRight size={15} />
        </button>
        <button
          className="flex h-8 w-8 items-center justify-center rounded-full text-foreground/60 transition-colors hover:bg-default-100 disabled:opacity-30 disabled:pointer-events-none"
          disabled={page === pages}
          type="button"
          onClick={() => onPageChange(pages)}
        >
          <ChevronsRight size={15} />
        </button>
      </div>

      <div className="w-[30%]" />
    </div>
  );
}
