# Copilot Instructions for `browsertools.dev`

## Build, lint, and test commands

Run from repository root:

```bash
pnpm dev
pnpm lint
pnpm typecheck
pnpm build
pnpm start
```

Single test (TypeScript test file):

```bash
node --test src/tools/uuid/logic.test.ts
```

Run all current tests:

```bash
pnpm test
```

---

## High-level architecture

- This is a **Next.js App Router** app with **no backend processing for tools**. Tool inputs must stay client-side.
- Internationalized routing is configured with `next-intl`:
  - Locales: `en` (default) and `es`
  - `localePrefix: "as-needed"` (`/` for EN, `/es` for ES)
  - Routing + navigation are centralized in `src/i18n/routing.ts` and `src/i18n/navigation.ts`.
- Messages are split by namespace (`messages/{locale}/*.json`) and composed in `src/i18n/request.ts`.
- Tool pages are statically generated for all locale+slug combinations in `src/app/[locale]/[slug]/page.tsx` using the registry from `src/tools/registry.ts`.
- SEO metadata comes from each tool’s `meta.ts` and is wired into page metadata + JSON-LD in `src/app/[locale]/[slug]/page.tsx`.
- Global security/caching headers are set in `next.config.ts`; deployment target is `output: "standalone"` and start command uses `.next/standalone/server.js`.

---

## Key repository conventions

- **Internal links/navigation:** always import from `@/i18n/navigation` (not `next/link` / `next/navigation`) to preserve locale behavior.
- **Per-locale static pages:** localized routes should call `setRequestLocale(locale)` and expose `generateStaticParams()` for locale coverage.
- **Tool composition contract:** each tool lives in `src/tools/<slug>/` with:
  - `meta.ts` (localized metadata, keywords, lazy loader)
  - `logic.ts` (pure logic)
  - `<Name>Tool.tsx` (client UI)
- **Tool registration:** add new tool metas to `src/tools/metas.ts`; `src/tools/registry.ts` consumes that list.
- **Tool shell placement:** keep `ToolShell` in `src/app/[locale]/[slug]/layout.tsx`. Do not wrap it again in `[slug]/page.tsx` (causes duplicated header/sidebar).
- **SEO copy pattern:** tool detail pages use a “What this tool does” section (not “Common use cases”).
- **JSON-LD safety:** when embedding JSON-LD, escape `<` in serialized output before injecting into `dangerouslySetInnerHTML`.
- **Shared browser helpers:** prefer shared utilities in `src/tools/shared/` (for example clipboard/persistence) over duplicating per-tool implementations.
