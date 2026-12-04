# Medidas de Segurança — Research RAG

## Visão Geral

A autenticação do frontend utiliza **JWT Bearer** emitido por um backend **FastAPI**, gerenciada pelo store Zustand (`stores/authStore.ts`) e pelo cliente HTTP (`lib/api/client.ts`).

---

## 1. Autenticação JWT Bearer (FastAPI)

- Login via `POST /api/v1/auth/login` (configurável em `lib/api/index.ts` via `AUTH_ENDPOINTS`).
- O `accessToken` é enviado automaticamente no header `Authorization: Bearer <token>` pelo interceptor de requisição do `apiClient`.
- Ao receber `HTTP 401`, o interceptor de resposta tenta renovar o token via `refreshTokens()` (`POST /api/v1/auth/refresh`) e enfileira requisições concorrentes até a conclusão do refresh.
- Se não houver `refreshToken` ou a renovação falhar, o usuário é desconectado e redirecionado para `/auth/login`.
- O método `checkAuth()` revalida a sessão consultando `GET /api/v1/auth/me`.

---

## 2. Armazenamento de Tokens (estado atual)

- Os tokens (`accessToken`, `refreshToken`) e os dados básicos do usuário (`user`, `isAuthenticated`) são persistidos no `localStorage` sob a chave `auth-storage` via middleware `persist` do Zustand.
- **Importante:** como não há cookies httpOnly no momento, a proteção das rotas `/sistema/*` é feita no cliente pelo hook `useProtectedRoute` (`hooks/useAuthGuard.ts`).
- Ao adotar cookies `httpOnly` no futuro, a validação no middleware (`proxy.ts`) pode ser reativada sem mudar os componentes de página.

---

## 3. Validação de Entrada

- Formulários de autenticação usam `react-hook-form` com `zodResolver` e schemas centralizados em `lib/validators/userValidator.ts`:
  - `loginSchema` (`/auth/login`)
  - `registerSchema` (`/auth/registro`)
  - `passwordSchema` (`/auth/mudar-senha`)
- Erros de validação Pydantic (`422`) retornados pelo FastAPI em `detail` são extraídos e formatados por `extractApiErrorMessage`.

---

## 4. Headers de Segurança e CSP

Configurados em `proxy.ts` e `next.config.js`:

| Header | Valor |
|--------|-------|
| `Content-Security-Policy` | `default-src 'self'`; restringe scripts, estilos, imagens e conexões (em dev libera a origem de `NEXT_PUBLIC_API_URL`) |
| `X-Frame-Options` | `DENY` |
| `X-Content-Type-Options` | `nosniff` |
| `Referrer-Policy` | `strict-origin-when-cross-origin` |
| `Permissions-Policy` | `camera=(), microphone=(), geolocation=()` |
| `Cache-Control` | `private, no-cache, no-store, must-revalidate` |
| `Pragma` | `no-cache` |
| `Expires` | `0` |
