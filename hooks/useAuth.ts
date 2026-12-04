/**
 * Hook para autenticação integrado com Zustand store
 * Cuida apenas de autenticação. Permissões: usePermissions. Visão: useWorkspace.
 */

import {
  useAuth as useAuthState,
  useAuthActions,
  type LoginCredentials,
  type RegisterData,
  type User,
} from "@/stores/authStore";

export interface UseAuthReturn {
  // Estado da autenticação
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  error: string | null;
  /** `true` depois que o store terminou de ler o localStorage. */
  hasHydrated: boolean;

  // Ações
  login: (
    credentials: LoginCredentials,
  ) => Promise<{ success: boolean; message: string }>;
  register: (
    data: RegisterData,
  ) => Promise<{ success: boolean; message: string }>;
  logout: () => Promise<void>;
  checkAuth: () => Promise<void>;
  clearError: () => void;
}

export function useAuth(): UseAuthReturn {
  const state = useAuthState();
  const actions = useAuthActions();

  return {
    user: state.user,
    isAuthenticated: state.isAuthenticated,
    isLoading: state.isLoading,
    error: state.error,
    hasHydrated: state.hasHydrated,
    login: actions.login,
    register: actions.register,
    logout: actions.logout,
    checkAuth: actions.checkAuth,
    clearError: actions.clearError,
  };
}

// Hooks específicos para facilitar o uso
export const useUser = () => useAuthState().user;
export const useIsAuthenticated = () => useAuthState().isAuthenticated;
export const useIsLoading = () => useAuthState().isLoading;
export const useAuthError = () => useAuthState().error;

export default useAuth;
