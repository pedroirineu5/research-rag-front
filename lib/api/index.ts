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
  login: process.env.NEXT_PUBLIC_AUTH_LOGIN_PATH || "/api/v1/auth/login",
  register:
    process.env.NEXT_PUBLIC_AUTH_REGISTER_PATH || "/api/v1/auth/register",
  refresh: process.env.NEXT_PUBLIC_AUTH_REFRESH_PATH || "/api/v1/auth/refresh",
  logout: process.env.NEXT_PUBLIC_AUTH_LOGOUT_PATH || "/api/v1/auth/logout",
  me: process.env.NEXT_PUBLIC_AUTH_ME_PATH || "/api/v1/auth/me",
  forgotPassword:
    process.env.NEXT_PUBLIC_AUTH_FORGOT_PASSWORD_PATH ||
    "/api/v1/auth/forgot-password",
  changePassword:
    process.env.NEXT_PUBLIC_AUTH_CHANGE_PASSWORD_PATH ||
    "/api/v1/auth/change-password",
} as const;

export const api = {
  auth: {
    baseUrl: process.env.NEXT_PUBLIC_AUTH_SERVICE_PATH || "/api/v1/auth",
  },
  users: {
    baseUrl: process.env.NEXT_PUBLIC_USER_SERVICE_PATH || "/api/v1/users",
  },
  gateway: {
    baseUrl: process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000",
    timeout: parseInt(process.env.NEXT_PUBLIC_API_TIMEOUT || "10000", 10),
  },
  env: process.env.NEXT_PUBLIC_ENVIRONMENT || "development",
  debug: process.env.NEXT_PUBLIC_DEBUG_MODE === "true",
};
