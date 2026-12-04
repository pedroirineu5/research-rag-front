"use client";

import React from "react";
import { Menu } from "lucide-react";

import { useProtectedRoute } from "@/hooks/useAuthGuard";
import { CascaCarregando } from "@/components/common/CascaCarregando";
import NavbarLateral from "@/components/common/sidebar/NavbarLataral";
import { siteConfig } from "@/config/site";

export default function SystemLayoutClient({
  children,
}: {
  children: React.ReactNode;
}) {
  const { isAuthenticated, isLoading } = useProtectedRoute();
  const [isNavOpen, setIsNavOpen] = React.useState(false);

  if (isLoading) {
    return <CascaCarregando />;
  }

  if (!isAuthenticated) {
    return null;
  }

  return (
    <div className="relative min-h-screen">
      {/* Sidebar fixa (desktop) + drawer (mobile) */}
      <NavbarLateral isNavOpen={isNavOpen} setIsNavOpen={setIsNavOpen} />

      {/* Conteúdo deslocado pelo trilho fixo da sidebar no desktop */}
      <div className="flex min-h-screen flex-col lg:pl-20">
        {/* Gatilho do drawer no mobile */}
        <button
          aria-label="Abrir menu de navegação"
          className="absolute left-3 top-3 z-40 rounded-lg p-2 text-foreground hover:bg-default-100 lg:hidden"
          type="button"
          onClick={() => setIsNavOpen(true)}
        >
          <Menu aria-hidden="true" size={28} />
        </button>

        <main className="grow bg-background text-foreground dark:bg-background-gradient">
          {children}
        </main>
        <footer className="border-t border-gray-800 bg-gray-950 py-4 text-center text-sm text-gray-500">
          © {new Date().getFullYear()} {siteConfig.copyright}
        </footer>
      </div>
    </div>
  );
}
