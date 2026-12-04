# Primeiros Passos — Research RAG

Guia rápido para subir o frontend e conectá-lo ao backend FastAPI.

---

## Pré-requisitos

- Node.js 18+ (LTS recomendado)
- npm
- Backend FastAPI acessível na URL configurada

---

## 1. Instalar dependências

```bash
npm install
```

---

## 2. Variáveis de ambiente (develop e prod)

- **Develop (`.env.development`)**: carregado automaticamente em `npm run dev`.
- **Produção (`.env.production`)**: carregado em `npm run build` e `npm run start`.
- **Local (`.env.local`)**: opcional para sobrescrever variáveis na sua máquina (ignorado pelo git).

Principais variáveis:

```env
NEXT_PUBLIC_API_URL=http://localhost:8000
NEXT_PUBLIC_API_TIMEOUT=10000
NEXT_PUBLIC_ENVIRONMENT=development
NEXT_PUBLIC_DEBUG_MODE=true
```

Caso seu backend FastAPI use caminhos diferentes para autenticação, você pode sobrescrevê-los sem alterar código (veja `.env.example`):

- `NEXT_PUBLIC_AUTH_LOGIN_PATH` (padrão: `/api/v1/auth/login`)
- `NEXT_PUBLIC_AUTH_REGISTER_PATH` (padrão: `/api/v1/auth/register`)
- `NEXT_PUBLIC_AUTH_REFRESH_PATH` (padrão: `/api/v1/auth/refresh`)
- `NEXT_PUBLIC_AUTH_LOGOUT_PATH` (padrão: `/api/v1/auth/logout`)
- `NEXT_PUBLIC_AUTH_ME_PATH` (padrão: `/api/v1/auth/me`)
- `NEXT_PUBLIC_AUTH_FORGOT_PASSWORD_PATH` (padrão: `/api/v1/auth/forgot-password`)
- `NEXT_PUBLIC_AUTH_CHANGE_PASSWORD_PATH` (padrão: `/api/v1/auth/change-password`)

---

## 3. Contrato esperado de autenticação (FastAPI)

O cliente HTTP (`lib/api/client.ts`) e o store (`stores/authStore.ts`) utilizam **JWT Bearer** no header `Authorization: Bearer <access_token>`:

- **`POST /api/v1/auth/login`**: recebe `{ email, password }` e retorna `{ access_token, refresh_token?, user? }`. Se `user` não vier no payload do login, o frontend busca automaticamente em `GET /api/v1/auth/me`.
- **`POST /api/v1/auth/register`**: recebe `{ name, email, password }`.
- **`GET /api/v1/auth/me`**: retorna os dados do usuário autenticado (`id`, `email`, `name` ou `first_name`/`last_name`, `is_active`, `avatar`).
- **`POST /api/v1/auth/refresh`**: recebe `{ refresh_token }` e retorna `{ access_token, refresh_token? }`.
- **`POST /api/v1/auth/logout`**: endpoint opcional para revogação de token no servidor.

---

## 4. Subir o servidor de desenvolvimento

```bash
npm run dev
```

Acesse [http://localhost:3000](http://localhost:3000). A rota raiz redireciona para `/auth/login` e, após autenticação, para `/sistema/dashboard`.

---

## 5. Verificações antes de abrir PR

```bash
npm run type-check
npm run lint:check
npm run build
```
