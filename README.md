# Research RAG — Frontend

Aplicação web base do projeto **Research RAG**, construída com Next.js (App Router), TypeScript e HeroUI, preparada para integração com backend **FastAPI** via autenticação **JWT Bearer**.

## Tecnologias

- **Next.js 16** (App Router + Turbopack)
- **React 18** + **TypeScript**
- **Tailwind CSS v4** + **HeroUI v2**
- **TanStack React Query**
- **Zustand**
- **React Hook Form** + **Zod**
- **React Markdown** (`react-markdown`, `remark-gfm`, `rehype-slug`)

## Estrutura resumida

- `/app` — rotas, layouts e páginas (`auth/*` e `sistema/*`)
- `/components` — átomos, moléculas, organismos, templates e layout da sidebar
- `/config` — metadados globais (`site.ts`, `fonts.ts`)
- `/features` — módulos de domínio da aplicação
- `/hooks` — hooks compartilhados (`useAuth`, `useAuthGuard`, tabelas)
- `/lib` — cliente HTTP (`apiClient`), endpoints de auth e validadores Zod
- `/stores` — stores Zustand (`authStore`, `accessibilityStore`)
- `/styles` — estilos globais e tokens CSS (`globals.css`)

## Pré-requisitos

- Node.js 18+ (LTS recomendado)
- npm
- Backend FastAPI rodando

## Variáveis de ambiente

O projeto possui arquivos base para desenvolvimento e produção:

- `.env.development` — usado em `npm run dev`
- `.env.production` — usado em `npm run build` / `npm run start`
- `.env.example` — referência completa (incluindo overrides opcionais dos paths de auth)

Para sobrescrever localmente sem alterar os arquivos versionados, crie `.env.local`:

```env
NEXT_PUBLIC_API_URL=http://localhost:8000
NEXT_PUBLIC_API_TIMEOUT=10000
NEXT_PUBLIC_ENVIRONMENT=development
NEXT_PUBLIC_DEBUG_MODE=true
```

## Setup local

```bash
npm install
npm run dev
```

Acesse [http://localhost:3000](http://localhost:3000).

## Scripts úteis

- `npm run dev` — servidor de desenvolvimento (Next + Turbopack)
- `npm run dev:debug` — servidor de desenvolvimento com inspect
- `npm run build` — build de produção
- `npm run start` — serve a build de produção
- `npm run lint` — executa `eslint --fix`
- `npm run lint:check` — checagem ESLint sem alterar arquivos
- `npm run type-check` — verificação de tipos TypeScript (`tsc --noEmit`)
- `npm run clean` — remove `.next`, `.turbo`, `dist`

## Documentação adicional

- [docs/GETTING_STARTED.md](./docs/GETTING_STARTED.md) — guia de setup, endpoints esperados no FastAPI e padrões do projeto
- [docs/SECURITY.md](./docs/SECURITY.md) — detalhes de autenticação JWT Bearer, headers de segurança e CSP
