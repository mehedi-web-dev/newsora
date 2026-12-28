# Project: newsora

Next.js (App Router) application bootstrapped with `create-next-app`.

## Tech Stack

- **Framework:** Next.js `16.5.3` (App Router, Turbopack)
- **UI:** React `19.3.1`, Tailwind CSS `4.3.3` (`@tailwindcss/turbopack`)
- **Language:** TypeScript `^5` (`strict: true`)
- **Linting:** ESLint `^10` with `eslint-config-next/core-web-vitals` and `eslint-config-next/typescript`

## Commands

- `npm run dev` — Start the development server (`next dev`)
- `npm run build` — Create a production build (`next build`)
- `npm run start` — Start the production server (`next start`)
- `npm run lint` — Run ESLint (`eslint`)

## Structure & Conventions

- `src/app/` — App Router pages, layouts (`layout.tsx`), and global styles (`globals.css`).
- `public/` — Static assets served from `/`.
- Path alias `@/*` maps to `./src/*` (configured in `tsconfig.json`).
- Tailwind CSS v4 is configured via `@tailwindcss/turbopack` in `next.config.ts` and `@import "tailwindcss";` / `@theme inline` in `src/app/globals.css` (no `tailwind.config.*`).
- Uses `next/font/google` (`Geist` and `Geist_Mono`) exposed as CSS variables `--font-geist-sans` and `--font-geist-mono`.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
