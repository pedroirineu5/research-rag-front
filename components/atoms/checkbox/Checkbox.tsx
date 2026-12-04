"use client";

import { Check } from "lucide-react";

import { cn } from "@/lib/utils";

export interface CheckboxProps {
  checked: boolean;
  onChange: (checked: boolean) => void;
  label?: string;
  disabled?: boolean;
  className?: string;
}

export const Checkbox = ({
  checked,
  onChange,
  label,
  disabled = false,
  className,
}: CheckboxProps) => {
  return (
    <label
      className={cn(
        "flex cursor-pointer select-none items-center gap-1.5",
        disabled && "cursor-not-allowed opacity-50",
        className,
      )}
    >
      <span
        className={cn(
          "flex h-4 w-4 shrink-0 items-center justify-center rounded border-2 transition-colors duration-150",
          checked
            ? "border-primary bg-primary"
            : "border-zinc-400 bg-transparent dark:border-zinc-500",
          !disabled && !checked && "hover:border-primary",
        )}
      >
        {checked && <Check className="text-white" size={10} strokeWidth={3} />}
      </span>
      <input
        checked={checked}
        className="sr-only"
        disabled={disabled}
        type="checkbox"
        onChange={(e) => !disabled && onChange(e.target.checked)}
      />
      {label && (
        <span className="text-xs text-zinc-500 dark:text-zinc-400">
          {label}
        </span>
      )}
    </label>
  );
};
