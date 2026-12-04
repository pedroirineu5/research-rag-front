/**
 * Utilitários para requisições HTTP com funcionalidades específicas
 * Baseado no cliente HTTP centralizado com interceptadores
 */

import { AxiosRequestConfig, AxiosResponse } from "axios";

import apiClient, { ApiResponse, ApiError } from "./client";

// Tipos para opções das requisições
interface RequestOptions extends Omit<AxiosRequestConfig, "url" | "method"> {
  /** Se deve mostrar indicador de loading (usado pelo frontend) */
  showLoader?: boolean;
  /** Se deve fazer retry automático em caso de erro */
  autoRetry?: boolean;
  /** Número máximo de tentativas (default: 3) */
  maxRetries?: number;
  /** Headers customizados adicionais */
  customHeaders?: Record<string, string>;
}

// Utilitário para fazer retry de requisições
const withRetry = async function <T>(
  requestFn: () => Promise<AxiosResponse<T>>,
  maxRetries: number = 3,
): Promise<AxiosResponse<T>> {
  let lastError: any;

  for (let attempt = 1; attempt <= maxRetries; attempt++) {
    try {
      return await requestFn();
    } catch (error: any) {
      lastError = error;

      // Não fazer retry para erros 4xx (exceto 408, 429)
      if (
        error.status >= 400 &&
        error.status < 500 &&
        error.status !== 408 &&
        error.status !== 429
      ) {
        throw error;
      }

      // Se não é a última tentativa, aguardar um tempo antes do retry
      if (attempt < maxRetries) {
        const delay = Math.min(1000 * Math.pow(2, attempt - 1), 5000); // Exponential backoff

        await new Promise((resolve) => setTimeout(resolve, delay));

        if (process.env.NEXT_PUBLIC_DEBUG_MODE === "true") {
          console.log(`[API] Retry ${attempt}/${maxRetries} em ${delay}ms`);
        }
      }
    }
  }

  throw lastError;
};

// Função genérica para requisições
const makeRequest = async <T = any>(
  method: "GET" | "POST" | "PUT" | "PATCH" | "DELETE",
  url: string,
  data?: any,
  options: RequestOptions = {},
): Promise<ApiResponse<T>> => {
  const {
    autoRetry = false,
    maxRetries = 3,
    customHeaders,
    ...config
  } = options;

  const requestConfig: AxiosRequestConfig = {
    method,
    url,
    data,
    headers: {
      ...config.headers,
      ...customHeaders,
    },
    ...config,
  };

  const makeRequestFn = () => apiClient.request<T>(requestConfig);

  try {
    const response = autoRetry
      ? await withRetry(makeRequestFn, maxRetries)
      : await makeRequestFn();

    return {
      data: response.data,
      success: true,
      status: response.status,
      message: response.statusText,
    };
  } catch (error: any) {
    // Transformar erro em formato padronizado
    const apiError: ApiError =
      error instanceof Error
        ? {
            message: error.message,
            status: (error as any).status || 500,
            code: (error as any).code,
            details: (error as any).details,
          }
        : error;

    throw apiError;
  }
};

// ====== MÉTODOS HTTP PRINCIPAIS ======

/**
 * Requisição GET
 */
export const get = async <T = any>(
  url: string,
  options: RequestOptions = {},
): Promise<ApiResponse<T>> => {
  return makeRequest<T>("GET", url, undefined, {
    autoRetry: true,
    maxRetries: 2,
    ...options,
  });
};

/**
 * Requisição POST
 */
export const post = async <T = any>(
  url: string,
  data?: any,
  options: RequestOptions = {},
): Promise<ApiResponse<T>> => {
  return makeRequest<T>("POST", url, data, options);
};

/**
 * Requisição PUT
 */
export const put = async <T = any>(
  url: string,
  data?: any,
  options: RequestOptions = {},
): Promise<ApiResponse<T>> => {
  return makeRequest<T>("PUT", url, data, options);
};

/**
 * Requisição PATCH
 */
export const patch = async <T = any>(
  url: string,
  data?: any,
  options: RequestOptions = {},
): Promise<ApiResponse<T>> => {
  return makeRequest<T>("PATCH", url, data, options);
};

/**
 * Requisição DELETE
 */
export const del = async <T = any>(
  url: string,
  options: RequestOptions = {},
): Promise<ApiResponse<T>> => {
  return makeRequest<T>("DELETE", url, undefined, options);
};

// ====== MÉTODOS ESPECÍFICOS ======

/**
 * Upload de arquivo
 */
export const upload = async <T = any>(
  url: string,
  file: File | FormData,
  options: RequestOptions = {},
): Promise<ApiResponse<T>> => {
  const formData = file instanceof FormData ? file : new FormData();

  if (file instanceof File) {
    formData.append("file", file);
  }

  return makeRequest<T>("POST", url, formData, {
    ...options,
    headers: {
      "Content-Type": "multipart/form-data",
      ...options.headers,
    },
  });
};

/**
 * Download de arquivo
 */
export const download = async (
  url: string,
  filename?: string,
  options: RequestOptions = {},
): Promise<void> => {
  try {
    const response = await apiClient.get(url, {
      ...options,
      responseType: "blob",
    });

    // Criar link para download
    const blob = new Blob([response.data]);
    const downloadUrl = window.URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = downloadUrl;
    link.download = filename || "download";
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    window.URL.revokeObjectURL(downloadUrl);
  } catch (error: any) {
    if (process.env.NODE_ENV !== "production") {
      console.error("[API] Erro no download:", error);
    }
    throw error;
  }
};

/**
 * Requisição com timeout personalizado
 */
export const withTimeout = async <T = any>(
  method: "GET" | "POST" | "PUT" | "PATCH" | "DELETE",
  url: string,
  data?: any,
  timeoutMs: number = 5000,
  options: RequestOptions = {},
): Promise<ApiResponse<T>> => {
  return makeRequest<T>(method, url, data, {
    ...options,
    timeout: timeoutMs,
  });
};

// ====== UTILITÁRIOS PARA PAGINAÇÃO ======

interface PaginationParams {
  page?: number;
  limit?: number;
  sort?: string;
  order?: "asc" | "desc";
  search?: string;
  filters?: Record<string, any>;
}

interface PaginatedResponse<T> {
  data: T[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
    hasNext: boolean;
    hasPrev: boolean;
  };
}

/**
 * Requisição paginada
 */
export const getPaginated = async <T = any>(
  url: string,
  params: PaginationParams = {},
  options: RequestOptions = {},
): Promise<ApiResponse<PaginatedResponse<T>>> => {
  const searchParams = new URLSearchParams();

  // Adicionar parâmetros de paginação
  if (params.page) searchParams.append("page", params.page.toString());
  if (params.limit) searchParams.append("limit", params.limit.toString());
  if (params.sort) searchParams.append("sort", params.sort);
  if (params.order) searchParams.append("order", params.order);
  if (params.search) searchParams.append("search", params.search);

  // Adicionar filtros
  if (params.filters) {
    Object.entries(params.filters).forEach(([key, value]) => {
      if (value !== undefined && value !== null && value !== "") {
        searchParams.append(`filter[${key}]`, value.toString());
      }
    });
  }

  const fullUrl = `${url}?${searchParams.toString()}`;

  return get<PaginatedResponse<T>>(fullUrl, {
    autoRetry: true,
    ...options,
  });
};

// ====== MÉTODOS PARA CACHE ======

const cache = new Map<string, { data: any; timestamp: number; ttl: number }>();

/**
 * Requisição GET com cache
 */
export const getCached = async <T = any>(
  url: string,
  ttlMs: number = 300000, // 5 minutos
  options: RequestOptions = {},
): Promise<ApiResponse<T>> => {
  const cacheKey = `${url}_${JSON.stringify(options)}`;
  const cached = cache.get(cacheKey);

  // Verificar se há cache válido
  if (cached && Date.now() - cached.timestamp < cached.ttl) {
    if (process.env.NEXT_PUBLIC_DEBUG_MODE === "true") {
      console.log(`[API] Cache hit para ${url}`);
    }

    return {
      data: cached.data,
      success: true,
      status: 200,
      message: "Cached response",
    };
  }

  // Fazer requisição e salvar no cache
  try {
    const response = await get<T>(url, options);

    cache.set(cacheKey, {
      data: response.data,
      timestamp: Date.now(),
      ttl: ttlMs,
    });

    return response;
  } catch (error) {
    // Se há cache expirado, retornar ele em caso de erro
    if (cached) {
      if (process.env.NODE_ENV !== "production") {
        console.warn("[API] Usando cache expirado devido a erro na requisição");
      }

      return {
        data: cached.data,
        success: true,
        status: 200,
        message: "Stale cached response",
      };
    }

    throw error;
  }
};

/**
 * Limpar cache
 */
export const clearCache = (urlPattern?: string): void => {
  if (urlPattern) {
    const regex = new RegExp(urlPattern);
    const keysToDelete: string[] = [];

    cache.forEach((_, key) => {
      if (regex.test(key)) {
        keysToDelete.push(key);
      }
    });

    keysToDelete.forEach((key) => cache.delete(key));
  } else {
    cache.clear();
  }
};

// Export do cliente base para casos específicos
export { apiClient };
