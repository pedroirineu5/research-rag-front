"use client";

import type { ThemeProviderProps } from "next-themes";

import * as React from "react";
import dynamic from "next/dynamic";
import { HeroUIProvider } from "@heroui/react";
import { useRouter } from "next/navigation";
import { ThemeProvider as NextThemesProvider } from "next-themes";
import { ToastProvider } from "@heroui/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";

import FontSizeSync from "@/components/common/FontSizeSync";

// Carregado só em dev, num chunk separado: em produção nem o JS do painel é
// baixado (import estático embutiria o devtools no bundle de toda rota).
const ReactQueryDevtools =
  process.env.NODE_ENV === "development"
    ? dynamic(() =>
        import("@tanstack/react-query-devtools").then(
          (mod) => mod.ReactQueryDevtools,
        ),
      )
    : () => null;

export interface ProvidersProps {
  children: React.ReactNode;
  themeProps?: ThemeProviderProps;
}

declare module "@react-types/shared" {
  interface RouterConfig {
    routerOptions: NonNullable<
      Parameters<ReturnType<typeof useRouter>["push"]>[1]
    >;
  }
}

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 1000 * 60 * 5, // 5 minutos
      retry: 1,
    },
  },
});

export function Providers({ children, themeProps }: ProvidersProps) {
  const router = useRouter();

  return (
    <QueryClientProvider client={queryClient}>
      <HeroUIProvider locale="pt-BR" navigate={router.push}>
        <NextThemesProvider {...themeProps}>
          <FontSizeSync />
          {children}
          <ToastProvider
            placement="top-right"
            toastProps={{
              classNames: {
                title: "whitespace-normal break-words",
              },
            }}
          />
        </NextThemesProvider>
      </HeroUIProvider>
      <ReactQueryDevtools initialIsOpen={false} />
    </QueryClientProvider>
  );
}
