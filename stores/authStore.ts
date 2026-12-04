/**
 * Store Zustand para gerenciar estado de autenticação JWT Bearer via FastAPI
 */

import axios from "axios";
import { create } from "zustand";
import { devtools, persist } from "zustand/middleware";

import { AUTH_ENDPOINTS } from "@/lib/api/index";

export interface LoginCredentials {
  email: string;
  password: string;
}

export interface RegisterData {
  name: string;
  email: string;
  password: string;
}

export interface User {
  id: string | number;
  email: string;
  name?: string;
  firstName?: string;
  lastName?: string;
  isActive?: boolean;
  avatar?: string;
}

interface AuthState {
  user: User | null;
  accessToken: string | null;
  refreshToken: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  error: string | null;
  hasHydrated: boolean;

  login: (
    credentials: LoginCredentials,
  ) => Promise<{ success: boolean; message: string; user?: User }>;
  register: (
    data: RegisterData,
  ) => Promise<{ success: boolean; message: string }>;
  logout: () => Promise<void>;
  checkAuth: () => Promise<void>;
  refreshTokens: () => Promise<string | null>;
  clearError: () => void;
  setUser: (user: User | null) => void;
  setLoading: (loading: boolean) => void;
  setError: (error: string | null) => void;
  setHasHydrated: (hydrated: boolean) => void;
}

const getApiUrl = () =>
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";

export function extractApiErrorMessage(
  error: unknown,
  fallback: string,
): string {
  if (!axios.isAxiosError(error)) {
    return error instanceof Error && error.message ? error.message : fallback;
  }

  const data = error.response?.data as
    | {
        detail?: string | Array<{ msg?: string; message?: string }>;
        message?: string;
      }
    | string
    | undefined;

  if (typeof data === "string" && data.trim()) {
    return data;
  }

  if (data && typeof data === "object") {
    if (typeof data.detail === "string" && data.detail.trim()) {
      return data.detail;
    }

    if (Array.isArray(data.detail) && data.detail.length > 0) {
      const messages = data.detail
        .map((item) => item?.msg || item?.message)
        .filter((msg): msg is string => Boolean(msg));

      if (messages.length > 0) {
        return messages.join(" ");
      }
    }

    if (typeof data.message === "string" && data.message.trim()) {
      return data.message;
    }
  }

  return error.message || fallback;
}

function mapUserFromApi(userData: any): User {
  const fullName =
    userData?.name ||
    [userData?.first_name, userData?.last_name].filter(Boolean).join(" ") ||
    "";

  return {
    id: userData?.id ?? "",
    email: userData?.email ?? "",
    name: fullName,
    firstName: userData?.first_name || userData?.name || "",
    lastName: userData?.last_name || "",
    isActive: userData?.is_active ?? true,
    avatar: userData?.avatar ?? undefined,
  };
}

export const useAuthStore = create<AuthState>()(
  devtools(
    persist(
      (set, get) => ({
        user: null,
        accessToken: null,
        refreshToken: null,
        isAuthenticated: false,
        isLoading: false,
        error: null,
        hasHydrated: false,

        setHasHydrated: (hydrated: boolean) => set({ hasHydrated: hydrated }),

        login: async (credentials: LoginCredentials) => {
          set({ isLoading: true, error: null });

          try {
            const apiUrl = getApiUrl();
            const response = await axios.post(
              `${apiUrl}${AUTH_ENDPOINTS.login}`,
              {
                email: credentials.email,
                password: credentials.password,
              },
              {
                headers: { "Content-Type": "application/json" },
              },
            );

            const data = response.data ?? {};
            const accessToken: string | null =
              data.access_token ?? data.access ?? data.token ?? null;
            const refreshToken: string | null =
              data.refresh_token ?? data.refresh ?? null;

            if (!accessToken) {
              throw new Error("Token de acesso não retornado pelo servidor.");
            }

            if (data.user) {
              const user = mapUserFromApi(data.user);

              set({
                user,
                accessToken,
                refreshToken,
                isAuthenticated: true,
                isLoading: false,
                error: null,
              });

              return {
                success: true,
                message: "Login realizado com sucesso",
                user,
              };
            }

            set({
              accessToken,
              refreshToken,
              isAuthenticated: true,
              error: null,
            });

            await get().checkAuth();

            const currentUser = get().user ?? {
              id: "",
              email: credentials.email,
              name: credentials.email.split("@")[0],
            };

            if (!get().user && get().isAuthenticated) {
              set({ user: currentUser, isLoading: false });
            }

            return {
              success: true,
              message: "Login realizado com sucesso",
              user: currentUser,
            };
          } catch (error) {
            const errorMessage = extractApiErrorMessage(
              error,
              "Erro ao fazer login",
            );

            set({
              isLoading: false,
              error: errorMessage,
              isAuthenticated: false,
              user: null,
              accessToken: null,
              refreshToken: null,
            });

            return { success: false, message: errorMessage };
          }
        },

        register: async (data: RegisterData) => {
          set({ isLoading: true, error: null });

          try {
            const apiUrl = getApiUrl();

            await axios.post(
              `${apiUrl}${AUTH_ENDPOINTS.register}`,
              {
                name: data.name,
                email: data.email,
                password: data.password,
              },
              {
                headers: { "Content-Type": "application/json" },
              },
            );

            set({ isLoading: false, error: null });

            return {
              success: true,
              message: "Conta criada com sucesso!",
            };
          } catch (error) {
            const errorMessage = extractApiErrorMessage(
              error,
              "Erro ao registrar usuário",
            );

            set({ isLoading: false, error: errorMessage });

            return { success: false, message: errorMessage };
          }
        },

        logout: async () => {
          const apiUrl = getApiUrl();
          const token = get().accessToken;

          if (token) {
            try {
              await axios.post(
                `${apiUrl}${AUTH_ENDPOINTS.logout}`,
                {},
                {
                  headers: { Authorization: `Bearer ${token}` },
                },
              );
            } catch {
              // Limpeza local ocorre mesmo se o endpoint falhar ou não existir.
            }
          }

          set({
            user: null,
            accessToken: null,
            refreshToken: null,
            isAuthenticated: false,
            isLoading: false,
            error: null,
          });
        },

        checkAuth: async () => {
          const currentToken = get().accessToken;

          if (!currentToken) {
            set({
              user: null,
              isAuthenticated: false,
              isLoading: false,
              error: null,
            });

            return;
          }

          const hasIdentity = get().isAuthenticated && get().user !== null;

          set({ isLoading: !hasIdentity, error: null });

          const apiUrl = getApiUrl();
          const fetchMe = (token: string) =>
            axios.get(`${apiUrl}${AUTH_ENDPOINTS.me}`, {
              headers: { Authorization: `Bearer ${token}` },
            });

          try {
            const response = await fetchMe(currentToken);

            set({
              user: mapUserFromApi(response.data),
              isAuthenticated: true,
              isLoading: false,
              error: null,
            });
          } catch (error) {
            if (axios.isAxiosError(error) && error.response?.status === 401) {
              const newToken = await get().refreshTokens();

              if (newToken) {
                try {
                  const retry = await fetchMe(newToken);

                  set({
                    user: mapUserFromApi(retry.data),
                    isAuthenticated: true,
                    isLoading: false,
                    error: null,
                  });

                  return;
                } catch {
                  // Cai na limpeza abaixo
                }
              }
            }

            set({
              user: null,
              accessToken: null,
              refreshToken: null,
              isAuthenticated: false,
              isLoading: false,
              error: null,
            });
          }
        },

        refreshTokens: async () => {
          const refreshToken = get().refreshToken;

          if (!refreshToken) {
            await get().logout();

            return null;
          }

          try {
            const apiUrl = getApiUrl();
            const response = await axios.post(
              `${apiUrl}${AUTH_ENDPOINTS.refresh}`,
              { refresh_token: refreshToken },
              {
                headers: { "Content-Type": "application/json" },
              },
            );

            const data = response.data ?? {};
            const newAccessToken: string | null =
              data.access_token ?? data.access ?? data.token ?? null;
            const newRefreshToken: string =
              data.refresh_token ?? data.refresh ?? refreshToken;

            if (!newAccessToken) {
              await get().logout();

              return null;
            }

            set({
              accessToken: newAccessToken,
              refreshToken: newRefreshToken,
            });

            return newAccessToken;
          } catch {
            await get().logout();

            return null;
          }
        },

        clearError: () => set({ error: null }),
        setUser: (user: User | null) => set({ user }),
        setLoading: (isLoading: boolean) => set({ isLoading }),
        setError: (error: string | null) => set({ error }),
      }),
      {
        name: "auth-storage",
        partialize: (state) => ({
          user: state.user,
          accessToken: state.accessToken,
          refreshToken: state.refreshToken,
          isAuthenticated: state.isAuthenticated,
        }),
        onRehydrateStorage: () => (state) => {
          if (state) {
            state.setHasHydrated(true);

            return;
          }

          queueMicrotask(() => useAuthStore.setState({ hasHydrated: true }));
        },
      },
    ),
    { name: "AuthStore" },
  ),
);

const selectUser = (state: AuthState) => state.user;
const selectAccessToken = (state: AuthState) => state.accessToken;
const selectIsAuthenticated = (state: AuthState) => state.isAuthenticated;
const selectIsLoading = (state: AuthState) => state.isLoading;
const selectError = (state: AuthState) => state.error;
const selectHasHydrated = (state: AuthState) => state.hasHydrated;

export const useAuth = () => ({
  user: useAuthStore(selectUser),
  accessToken: useAuthStore(selectAccessToken),
  isAuthenticated: useAuthStore(selectIsAuthenticated),
  isLoading: useAuthStore(selectIsLoading),
  error: useAuthStore(selectError),
  hasHydrated: useAuthStore(selectHasHydrated),
});

const selectLogin = (state: AuthState) => state.login;
const selectRegister = (state: AuthState) => state.register;
const selectLogout = (state: AuthState) => state.logout;
const selectCheckAuth = (state: AuthState) => state.checkAuth;
const selectClearError = (state: AuthState) => state.clearError;

export const useAuthActions = () => ({
  login: useAuthStore(selectLogin),
  register: useAuthStore(selectRegister),
  logout: useAuthStore(selectLogout),
  checkAuth: useAuthStore(selectCheckAuth),
  clearError: useAuthStore(selectClearError),
});
