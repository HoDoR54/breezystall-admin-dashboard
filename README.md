# BreezyStall Platform Admin Dashboard

Admin dashboard for the BreezyStall platform's **platform-side** APIs (auth, RBAC, tenants, audit) — the master-DB control plane, not the tenant-facing app. Frontend for `../breezystall-backend` (Spring Boot 3.5 / Java 21).

## Stack

React 19 · TypeScript · Vite 8 · Tailwind CSS v4 · shadcn (base-nova, `@base-ui/react`) · react-router 7 · TanStack Query · zustand · axios · react-hook-form + zod · sonner

## Getting started

```bash
npm install
cp .env.example .env   # set VITE_API_BASE_URL (default http://localhost:8080)
npm run dev
```

Backend must be running (`../breezystall-backend`, `make run`) — platform auth endpoints live under `/api/v1/platform/...`.

## Commands

| Command | Purpose |
|---|---|
| `npm run dev` | Dev server with HMR |
| `npm run build` | `tsc -b && vite build` — typecheck + bundle |
| `npm run lint` | ESLint |
| `npm run preview` | Preview production build |
| `npx shadcn@latest add <name>` | Add UI primitive (base-nova registry) |

## Documentation

- `AGENTS.md` — architecture, auth/API conventions, commands, known gaps (read first)
- `docs/design-system.md` — UI standards: tokens, components, patterns
- `BACKEND_API.md` — backend API contract (currently scoped to the platform tenant module)
- `docs/agent-log/` — history of agent-assisted work
