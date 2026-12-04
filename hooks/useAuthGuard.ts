/**
 * Hook centralizado para proteção de rotas e redirecionamentos
 * Elimina duplicação de lógica de autenticação entre componentes
 */

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

import { useAuth } from "./useAuth";

interface UseAuthGuardOptions {
  /** Rota para onde redirecionar se não autenticado */
  redirectTo?: string;
  /** Se deve redirecionar usuários autenticados (para páginas de login) */
  requiresGuest?: boolean;
  /** Rota para onde redirecionar usuários autenticados */
  guestRedirectTo?: string;
  /** Se deve verificar autenticação automaticamente ao montar */
  autoCheck?: boolean;
}

export function useAuthGuard(options: UseAuthGuardOptions = {}) {
  const {
    redirectTo = "/auth/login",
    requiresGuest = false,
    guestRedirectTo = "/sistema",
    autoCheck = true,
  } = options;

  const { isAuthenticated, isLoading, hasHydrated, checkAuth } = useAuth();
  const router = useRouter();
  const [hasInitialized, setHasInitialized] = useState(false);
  const [isRedirecting, setIsRedirecting] = useState(false);

  // O store hidrata do localStorage na AVALIAÇÃO DO MÓDULO, antes do primeiro
  // render do React — sem esta flag o cliente renderizaria o conteúdo já no
  // primeiro passe enquanto o HTML do servidor traz a casca de carregamento,
  // e o React acusaria mismatch de hidratação. Com ela os dois primeiros
  // renders combinam e o cache só é considerado no passe seguinte.
  const [isMounted, setIsMounted] = useState(false);

  useEffect(() => {
    setIsMounted(true);
  }, []);

  useEffect(() => {
    if (!autoCheck || isRedirecting) return;

    const initializeAuth = async () => {
      // Primeira inicialização - sempre verificar
      if (!hasInitialized) {
        try {
          await checkAuth();
        } catch (error) {
          console.error("Erro na verificação inicial:", error);
        }
        setHasInitialized(true);

        return;
      }

      // Se ainda está carregando, aguarda
      if (isLoading) return;

      // Lógica de redirecionamento apenas após inicialização completa
      if (requiresGuest && isAuthenticated) {
        // Página de visitante, mas usuário está autenticado
        setIsRedirecting(true);
        const currentParams = new URLSearchParams(window.location.search);
        const redirect = currentParams.get("redirect") || guestRedirectTo;

        router.push(redirect);
      } else if (!requiresGuest && !isAuthenticated) {
        // Página protegida, mas usuário não está autenticado
        setIsRedirecting(true);
        const currentPath = window.location.pathname + window.location.search;
        const loginUrl = new URL(redirectTo, window.location.origin);

        if (currentPath !== "/" && !currentPath.includes("/auth/")) {
          loginUrl.searchParams.set("redirect", currentPath);
        }

        router.push(loginUrl.toString());
      }
    };

    initializeAuth();
  }, [
    autoCheck,
    hasInitialized,
    isLoading,
    isAuthenticated,
    requiresGuest,
    isRedirecting,
    checkAuth,
    router,
    redirectTo,
    guestRedirectTo,
  ]);

  // Identidade vinda do localStorage: já dá para renderizar. Bloquear aqui
  // enquanto o `/me` revalida em background serializaria as requisições da
  // tela atrás de um dado que já está em mãos — é o waterfall que se quer
  // evitar. Se a sessão tiver morrido, o `checkAuth` zera o store e o efeito
  // acima redireciona para o login normalmente.
  const temIdentidadeEmCache = isMounted && hasHydrated && isAuthenticated;

  const effectiveIsLoading =
    !isMounted ||
    !hasHydrated ||
    isRedirecting ||
    (!temIdentidadeEmCache && (isLoading || !hasInitialized));

  return {
    isAuthenticated,
    isLoading: effectiveIsLoading,
    /** Identidade em cache e `/me` ainda em voo — para indicador discreto. */
    isRevalidando: temIdentidadeEmCache && isLoading,
    /**
     * Verdadeiro apenas durante a verificação inicial de auth ou um
     * redirecionamento — NÃO fica true a cada login/refresh. Use para o
     * spinner de tela cheia, evitando desmontar o formulário a cada tentativa.
     */
    isInitializing: !hasInitialized || isRedirecting,
    /** Verifica autenticação manualmente */
    checkAuth,
    /** Redireciona para login preservando rota atual */
    redirectToLogin: () => {
      const currentPath = window.location.pathname + window.location.search;
      const loginUrl = new URL(redirectTo, window.location.origin);

      if (currentPath !== "/" && !currentPath.includes("/auth/")) {
        loginUrl.searchParams.set("redirect", currentPath);
      }

      router.push(loginUrl.toString());
    },
    /** Redireciona para sistema após login */
    redirectToSystem: () => {
      const params = new URLSearchParams(window.location.search);
      const redirect = params.get("redirect") || guestRedirectTo;

      router.push(redirect);
    },
  };
}

/**
 * Hook específico para páginas protegidas (sistema)
 */
export function useProtectedRoute() {
  return useAuthGuard({
    redirectTo: "/auth/login",
    requiresGuest: false,
    autoCheck: true,
  });
}

/**
 * Hook específico para páginas de visitante (login, register)
 */
export function useGuestRoute() {
  return useAuthGuard({
    redirectTo: "/auth/login",
    requiresGuest: true,
    guestRedirectTo: "/sistema",
    autoCheck: true,
  });
}

export default useAuthGuard;
