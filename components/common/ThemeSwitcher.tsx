"use client";

import { useEffect, useState } from "react";
import { useTheme } from "next-themes";
import { Moon, Sun } from "lucide-react";

export const ThemeSwitcher = () => {
  const { resolvedTheme, setTheme } = useTheme();
  const [isMounted, setIsMounted] = useState(false);

  useEffect(() => {
    setIsMounted(true);
  }, []);

  if (!isMounted) {
    return (
      <div className="h-9 w-28 animate-pulse rounded-full border border-divider/40 bg-card/60" />
    );
  }

  const isDark = resolvedTheme === "dark";

  return (
    <button
      aria-label={isDark ? "Ativar modo claro" : "Ativar modo escuro"}
      className="group inline-flex items-center gap-2 rounded-full border border-divider/60 bg-card/85 px-3 py-1.5 text-xs font-medium text-text-primary shadow-sm backdrop-blur-md transition-all hover:border-secondary/60 hover:bg-card"
      type="button"
      onClick={() => setTheme(isDark ? "light" : "dark")}
    >
      <span className="flex h-5 w-5 items-center justify-center rounded-full bg-primary/15 text-primary transition-transform duration-300 group-hover:rotate-12 dark:bg-secondary/20 dark:text-secondary">
        {isDark ? (
          <Sun className="h-3.5 w-3.5" />
        ) : (
          <Moon className="h-3.5 w-3.5" />
        )}
      </span>
      <span className="pr-0.5 text-text-secondary group-hover:text-text-primary">
        {isDark ? "Pergaminho" : "Obsidiana"}
      </span>
    </button>
  );
};
