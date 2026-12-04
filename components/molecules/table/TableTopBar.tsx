"use client";

import { useRef } from "react";
import { Search, PlusCircle, RefreshCw, X } from "lucide-react";

interface TableTopBarProps {
  searchValue: string;
  onSearchChange: (value: string) => void;
  searchPlaceholder?: string;
  totalItems: number;
  isLoading?: boolean;
  showSearch?: boolean;
  showTotal?: boolean;
  showAddButton?: boolean;
  onRefresh?: () => void;
  onAdd?: () => void;
  topAction?: React.ReactNode;
  customHeader?: React.ReactNode;
}

export function TableTopBar({
  searchValue,
  onSearchChange,
  searchPlaceholder = "Filtrar itens...",
  totalItems,
  isLoading = false,
  showSearch = true,
  showTotal = true,
  showAddButton = true,
  onRefresh,
  onAdd,
  topAction,
  customHeader,
}: TableTopBarProps) {
  const inputRef = useRef<HTMLInputElement>(null);

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-col-reverse flex-wrap items-end justify-end gap-3 md:flex-row md:justify-between">
        {showSearch ? (
          <div className="relative w-full shadow-md md:max-w-[44%]">
            <span className="pointer-events-none absolute inset-y-0 left-3 flex items-center text-foreground/60">
              <Search size={18} />
            </span>
            <input
              ref={inputRef}
              className="w-full rounded-xl border-0 bg-card py-2 pl-9 pr-8 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
              placeholder={searchPlaceholder}
              value={searchValue}
              onChange={(e) => onSearchChange(e.target.value)}
            />
            {searchValue && (
              <button
                className="absolute inset-y-0 right-2 flex items-center text-foreground/40 hover:text-foreground/70 transition-colors"
                type="button"
                onClick={() => {
                  onSearchChange("");
                  inputRef.current?.focus();
                }}
              >
                <X size={14} />
              </button>
            )}
          </div>
        ) : (
          <div />
        )}

        <div className="flex flex-wrap items-center justify-end gap-2">
          {customHeader}
          {onRefresh && (
            <button
              className="flex h-8 w-8 items-center justify-center rounded-lg bg-default-100 text-foreground/70 transition-colors hover:bg-default-200 disabled:opacity-50"
              disabled={isLoading}
              type="button"
              onClick={onRefresh}
            >
              <RefreshCw
                className={isLoading ? "animate-spin" : ""}
                size={16}
              />
            </button>
          )}
          {showAddButton
            ? (topAction ??
              (onAdd ? (
                <button
                  className="flex h-8 w-8 items-center justify-center rounded-lg bg-transparent text-primary transition-colors hover:bg-default-100"
                  type="button"
                  onClick={onAdd}
                >
                  <PlusCircle size={20} />
                </button>
              ) : null))
            : null}
        </div>
      </div>

      {showTotal && (
        <div className="flex items-center">
          <span className="text-xs text-default-400">Total: {totalItems}</span>
        </div>
      )}
    </div>
  );
}
