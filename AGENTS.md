# Project Guidelines

## Overview

Turborepo monorepo with two React SPAs, one Hono Node.js API, and shared packages.

```
apps/
  web/      React TODO app          http://localhost:5173
  admin/    React admin panel       http://localhost:5174
  api/      Hono REST API           http://localhost:3001
packages/
  ui/                 Shared Mantine components
  types/              Shared TypeScript interfaces
  typescript-config/  Shared tsconfig presets
```

All packages are scoped `@repo/*` (e.g. `@repo/api`, `@repo/ui`, `@repo/types`).

## Build & Dev

```bash
pnpm install          # install all dependencies
pnpm dev              # start all apps concurrently (Turborepo)
pnpm build            # build all apps in dependency order
pnpm typecheck        # tsc --noEmit across all packages
pnpm lint             # Biome lint (root-level, covers entire repo)
pnpm format           # Biome format-write (root-level, covers entire repo)
```

Run any script scoped to one package with `--filter`:

```bash
pnpm --filter @repo/api dev
pnpm --filter @repo/web build
```

## Architecture

### API (`apps/api`)

- Hono on `@hono/node-server`, port 3001
- **Node.js 24** — use all modern built-ins freely: native TypeScript type-stripping (`node --watch`), `Array.fromAsync`, `Promise.withResolvers`, `Object.groupBy`, `node:fs/promises` glob, `crypto.randomUUID`, etc.
- `--experimental-strip-types` is **never** needed — Node.js 24 strips TypeScript natively without any flags
- Run directly with `node --watch` — no build tool needed
- Pino logger via `hono-pino` middleware — use `c.get('logger')` inside route handlers
- DynamoDB via AWS SDK v3 (`@aws-sdk/client-dynamodb` + `@aws-sdk/lib-dynamodb`)
- Connection and table bootstrap logic lives in `src/connect.ts`; import `db` and `TABLE_NAME` from there
- For local development, run `docker compose up -d` to start DynamoDB Local on port 8000, then set `DYNAMODB_ENDPOINT=http://localhost:8000` in your environment

### SPAs (`apps/web`, `apps/admin`)

- Vite + React 19 + Mantine 9
- Both proxy `/api/*` → `http://localhost:3001` (prefix stripped) — fetch routes as `/api/todos`, never hardcode `localhost:3001`
- `MantineProvider` is mounted in `main.tsx`; import `@mantine/core/styles.css` only there

### Shared packages

- Packages export raw TypeScript source directly — no compilation step
- `@repo/types` — `Todo`, `CreateTodoInput`, `UpdateTodoInput` interfaces; extend here for new domain types
- `@repo/ui` — Mantine-based components; `react` and `@mantine/core` are peer dependencies

## Conventions

### File naming

- Do **not** use `index.ts` as an entry point
- Use `main.ts` for barrel/re-export files
- Use a descriptive verb for files that do something: `serve.ts` (starts server), `connect.ts` (opens DB), etc.

### TypeScript

- All packages extend `@repo/typescript-config` presets: `base.json`, `react-library.json`, or `node.json`
- `strict`, `exactOptionalPropertyTypes`, and `noUncheckedIndexedAccess` are all on — do not disable them
- Prefer `import type` for type-only imports

### Linting & formatting

- **Biome only** — no ESLint, no Prettier
- Single quotes, 2-space indent, 100-char line width, trailing commas, semicolons
- Root `biome.json` is the source of truth; nested packages must **not** add a separate `biome.json` unless overriding a specific rule

### Adding a new package

1. Create `packages/<name>/` with `package.json` (`name: "@repo/<name>"`), `tsconfig.json` extending the appropriate preset, and `src/main.ts`
2. Export source directly: `"exports": { ".": { "types": "./src/main.ts", "default": "./src/main.ts" } }`
3. Add `"@repo/<name>": "workspace:*"` to consumers' `package.json`
4. No build script is needed for internal packages

### Adding a new app

1. Copy the structure of `apps/web`; assign a unique `server.port` in `vite.config.ts`
2. Follow the same proxy pattern for `/api`
3. Always wrap the app root with `MantineProvider` in `main.tsx`
