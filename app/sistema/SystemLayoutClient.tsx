"use client";

import React from "react";
import { usePathname } from "next/navigation";
import { Menu } from "lucide-react";

import { CascaCarregando } from "@/components/common/CascaCarregando";
import SrdAttribution from "@/components/common/SrdAttribution";
import NavbarLateral from "@/components/common/sidebar/NavbarLataral";
import { siteConfig } from "@/config/site";
import { useProtectedRoute } from "@/hooks/useAuthGuard";

export default function SystemLayoutClient({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const { isAuthenticated, isLoading } = useProtectedRoute();
  const [isNavOpen, setIsNavOpen] = React.useState(false);

  if (isLoading) {
    return <CascaCarregando />;
  }

  if (!isAuthenticated) {
    return null;
  }

  const isFullHeightChat = pathname.startsWith("/sistema/chat");

  return (
    <div className="relative min-h-dvh">
      {/* Sidebar fixa (desktop) + drawer (mobile) */}
      <NavbarLateral isNavOpen={isNavOpen} setIsNavOpen={setIsNavOpen} />

      {/* Conteúdo deslocado pelo trilho fixo da sidebar no desktop */}
      <div className="flex min-h-dvh flex-col lg:pl-20">
        {/* Gatilho do drawer no mobile */}
        <button
          aria-label="Abrir menu de navegação"
          className="fixed left-3 top-2.5 z-40 rounded-lg p-1.5 text-foreground hover:bg-default-100 lg:hidden"
          type="button"
          onClick={() => setIsNavOpen(true)}
        >
          <Menu aria-hidden="true" size={24} />
        </button>

        <main className="grow bg-background text-foreground">{children}</main>

        {!isFullHeightChat && (
          <footer className="space-y-1 border-t border-divider bg-card px-4 py-4 text-center text-xs text-text-secondary">
            <p>
              © {new Date().getFullYear()} {siteConfig.copyright}
            </p>
            <SrdAttribution compact />
          </footer>
        )}
      </div>
    </div>
  );
}
