/**
 * Ponto de entrada principal para a API centralizada (FastAPI)
 */

export { default as apiClient } from "./client";
export type { ApiResponse, ApiError } from "./client";

export {
  get,
  post,
  put,
  patch,
  del,
  upload,
  download,
  withTimeout,
  getPaginated,
  getCached,
  clearCache,
} from "./utils";

export type { AxiosRequestConfig, AxiosResponse, AxiosError } from "axios";

export const AUTH_ENDPOINTS = {
  login: process.env.NEXT_PUBLIC_AUTH_LOGIN_PATH || "/accounts/login",
  register: process.env.NEXT_PUBLIC_AUTH_REGISTER_PATH || "/accounts/register",
  refresh: process.env.NEXT_PUBLIC_AUTH_REFRESH_PATH || "/accounts/refresh",
  me: process.env.NEXT_PUBLIC_AUTH_ME_PATH || "/accounts/me",
} as const;

export const CHAT_ENDPOINTS = {
  systems: "/systems",
  conversations: "/conversations",
  conversationDetail: (id: number | string) => `/conversations/${id}`,
  conversationMessages: (id: number | string) =>
    `/conversations/${id}/messages`,
} as const;

export const api = {
  auth: {
    baseUrl: process.env.NEXT_PUBLIC_AUTH_SERVICE_PATH || "/accounts",
  },
  gateway: {
    baseUrl: process.env.NEXT_PUBLIC_API_URL || "http://localhost:8002",
    timeout: parseInt(process.env.NEXT_PUBLIC_API_TIMEOUT || "65000", 10),
  },
  env: process.env.NEXT_PUBLIC_ENVIRONMENT || "development",
  debug: process.env.NEXT_PUBLIC_DEBUG_MODE === "true",
};
