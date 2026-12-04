"use client";

import type { TableFilterDef } from "@/components/organism/GenericTable";

import {
  Button,
  Popover,
  PopoverTrigger,
  PopoverContent,
  Select,
  SelectItem,
} from "@heroui/react";
import { SlidersHorizontal, X } from "lucide-react";

interface TableFiltersDropdownProps {
  filters: TableFilterDef[];
  activeFilters: Record<string, any>;
  onFilterChange: (key: string, value: any) => void;
}

const classesSelect = {
  trigger: [
    "!bg-zinc-100 dark:!bg-zinc-800/60",
    "data-[hover=true]:!bg-zinc-200/80 dark:data-[hover=true]:!bg-zinc-700/60",
    "data-[focus=true]:!bg-zinc-200/80 dark:data-[focus=true]:!bg-zinc-700/60",
    "data-[open=true]:!bg-zinc-200/80 dark:data-[open=true]:!bg-zinc-700/60",
    "!rounded-xl !shadow-none",
  ].join(" "),
  value: "!text-text-primary",
  label: "!text-zinc-500 dark:!text-zinc-400",
};

export function TableFiltersDropdown({
  filters,
  activeFilters,
  onFilterChange,
}: TableFiltersDropdownProps) {
  const activeCount = Object.values(activeFilters).filter(
    (v) => v !== null && v !== undefined,
  ).length;

  const handleClearAll = () => {
    filters.forEach((f) => onFilterChange(f.key, null));
  };

  return (
    <Popover offset={8} placement="bottom-end">
      <PopoverTrigger>
        <Button
          className="h-8 rounded-xl bg-card shadow-md hover:bg-default-100"
          data-tour="table-filtros"
          endContent={
            activeCount > 0 ? (
              <span className="flex h-4 min-w-4 items-center justify-center rounded-full bg-primary px-1 text-[10px] font-semibold text-white">
                {activeCount}
              </span>
            ) : undefined
          }
          size="sm"
          startContent={
            <SlidersHorizontal className="text-foreground/50" size={14} />
          }
          variant="flat"
        >
          <span className="font-medium text-foreground/70">Filtros</span>
        </Button>
      </PopoverTrigger>

      <PopoverContent className="w-72 rounded-2xl p-4">
        {/* Header */}
        <div className="mb-4 flex w-full items-center justify-between">
          <span className="text-sm font-semibold text-text-primary">
            Filtros
          </span>
          {activeCount > 0 && (
            <Button
              className="h-6 min-w-0 px-2 text-xs"
              color="danger"
              size="sm"
              startContent={<X size={12} />}
              variant="light"
              onPress={handleClearAll}
            >
              Limpar tudo
            </Button>
          )}
        </div>

        {/* Selects */}
        <div className="flex w-full flex-col gap-3">
          {filters.map((filter) => {
            const selected = activeFilters[filter.key] ?? null;
            const selectedKeys =
              selected !== null
                ? new Set([String(selected)])
                : new Set<string>();

            return (
              <Select
                key={filter.key}
                classNames={classesSelect}
                label={filter.label}
                placeholder={filter.allLabel ?? "Todos"}
                selectedKeys={selectedKeys}
                size="sm"
                variant="flat"
                onSelectionChange={(keys) => {
                  const value = Array.from(keys)[0] ?? null;

                  onFilterChange(filter.key, value ?? null);
                }}
              >
                {filter.options.map((option) => (
                  <SelectItem key={String(option.value)}>
                    {option.label}
                  </SelectItem>
                ))}
              </Select>
            );
          })}
        </div>
      </PopoverContent>
    </Popover>
  );
}
