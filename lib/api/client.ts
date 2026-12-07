/**
 * Cliente HTTP centralizado para comunicação com o backend FastAPI
 * Inclui interceptadores para autenticação JWT Bearer e tratamento de erros
 */

import axios, {
  AxiosError,
  AxiosInstance,
  AxiosRequestConfig,
  AxiosResponse,
} from "axios";

import { extractApiErrorMessage, useAuthStore } from "@/stores/authStore";

export interface ApiResponse<T = any> {
  data: T;
  message?: string;
  success: boolean;
  status: number;
}

export interface ApiError {
  message: string;
  status: number;
  code?: string;
  details?: any;
}

const createApiClient = (): AxiosInstance => {
  const baseURL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8002";
  const timeout = parseInt(process.env.NEXT_PUBLIC_API_TIMEOUT || "65000", 10);

  return axios.create({
    baseURL,
    timeout,
    headers: {
      "Content-Type": "application/json",
      Accept: "application/json",
    },
  });
};

export const apiClient = createApiClient();

apiClient.interceptors.request.use(
  (config) => {
    const accessToken = useAuthStore.getState().accessToken;

    if (accessToken) {
      config.headers.Authorization = `Bearer ${accessToken}`;
    }

    if (process.env.NEXT_PUBLIC_ENVIRONMENT === "development") {
      config.headers["X-Debug-Mode"] = "true";
    }

    if (process.env.NEXT_PUBLIC_DEBUG_MODE === "true") {
      console.log(
        `[API] ${config.method?.toUpperCase()} ${config.baseURL}${config.url}`,
      );
    }

    return config;
  },
  (error: AxiosError) => Promise.reject(error),
);

type QueueItem = {
  resolve: (token: string) => void;
  reject: (err: unknown) => void;
};

let isRefreshing = false;
let failedQueue: QueueItem[] = [];

const processQueue = (error: unknown, token: string | null) => {
  failedQueue.forEach((item) => {
    if (token) {
      item.resolve(token);
    } else {
      item.reject(error);
    }
  });
  failedQueue = [];
};

const redirectToLogin = () => {
  if (typeof window === "undefined") return;
  const currentPath = window.location.pathname + window.location.search;
  const loginUrl = new URL("/auth/login", window.location.origin);

  if (currentPath !== "/" && !currentPath.includes("/auth/")) {
    loginUrl.searchParams.set("redirect", currentPath);
  }
  window.location.href = loginUrl.toString();
};

apiClient.interceptors.response.use(
  (response: AxiosResponse) => {
    if (process.env.NEXT_PUBLIC_DEBUG_MODE === "true") {
      console.log(`[API] Response ${response.status}:`, response.data);
    }

    return response;
  },
  async (error: AxiosError) => {
    const originalRequest = error.config as AxiosRequestConfig & {
      _retry?: boolean;
    };

    const isPublicAuthRequest =
      originalRequest?.url?.includes("/accounts/login") ||
      originalRequest?.url?.includes("/accounts/register") ||
      originalRequest?.url?.includes("/accounts/refresh");

    if (
      error.response?.status === 401 &&
      originalRequest &&
      !originalRequest._retry &&
      !isPublicAuthRequest
    ) {
      originalRequest._retry = true;

      if (isRefreshing) {
        return new Promise<string>((resolve, reject) => {
          failedQueue.push({ resolve, reject });
        }).then((newToken) => {
          originalRequest.headers = {
            ...originalRequest.headers,
            Authorization: `Bearer ${newToken}`,
          };

          return apiClient(originalRequest);
        });
      }

      isRefreshing = true;

      try {
        const newToken = await useAuthStore.getState().refreshTokens();

        if (!newToken) {
          processQueue(new Error("Refresh falhou"), null);
          redirectToLogin();

          return Promise.reject(new Error("Sessão expirada"));
        }

        processQueue(null, newToken);

        originalRequest.headers = {
          ...originalRequest.headers,
          Authorization: `Bearer ${newToken}`,
        };

        return apiClient(originalRequest);
      } catch (refreshError) {
        processQueue(refreshError, null);
        redirectToLogin();

        return Promise.reject(refreshError);
      } finally {
        isRefreshing = false;
      }
    }

    const fallbackMessages: Record<number, string> = {
      400: "Dados inválidos na requisição",
      403: "Acesso negado - permissões insuficientes",
      404: "Recurso não encontrado",
      409: "Conflito - recurso já existe",
      422: "Dados de entrada inválidos",
      429: "Muitas requisições - tente novamente em alguns instantes",
      500: "Erro interno do servidor",
      502: "Serviço temporariamente indisponível",
      503: "Serviço em manutenção",
    };

    const status = error.response?.status || 500;
    let defaultMessage = fallbackMessages[status] || "Erro interno do servidor";

    if (!error.response) {
      if (error.message?.includes("timeout")) {
        defaultMessage = "Tempo limite da requisição excedido";
      } else if (error.message?.includes("Network Error")) {
        defaultMessage = "Erro de conexão - verifique sua internet";
      }
    }

    const apiError: ApiError = {
      message: extractApiErrorMessage(error, defaultMessage),
      status,
      code: error.code,
      details: error.response?.data,
    };

    if (process.env.NEXT_PUBLIC_DEBUG_MODE === "true") {
      console.error("[API] Erro na requisição:", {
        status: error.response?.status || "N/A",
        url: error.config?.url || "N/A",
        method: error.config?.method?.toUpperCase() || "N/A",
        details: error.response?.data,
      });
    }

    return Promise.reject(apiError);
  },
);

export default apiClient;
