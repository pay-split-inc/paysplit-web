# paysplit-web
PaySplit helps salaried users automatically distribute confirmed salary payments into purpose-based Wallets and external Beneficiaries using rules they configure. Each eligible user receives a dedicated salary collection account.

**Live:** https://paysplit-snowy.vercel.app · **API code and the project report:** [paysplit-api](https://github.com/pay-split-inc/paysplit-api) ([report](https://github.com/pay-split-inc/paysplit-api/blob/main/docs/report/README.md))

## Approach, in short
- **React 19**, TypeScript, Vite, TanStack Query and Router, Tailwind.
- Organised by business area (`src/modules/<area>/`), the same areas as the API, each with `domain/`, `application/` (hooks), `infrastructure/` (API calls) and `ui/`. dependency-cruiser enforces the boundaries.
- **API types are generated from the API's OpenAPI file**, never written by hand: `pnpm api:sync` copies it and regenerates `src/shared/infrastructure/schema.gen.ts`; `pnpm lint` fails if they're out of date.
- In production, Vercel rewrites `/api/*` to the API ([`vercel.json`](vercel.json)), so the browser sees one site and the login cookie stays `SameSite=Strict`.

## Run it
```sh
pnpm install
pnpm dev          # http://localhost:5173, /api proxied to the API on :8090
pnpm lint         # oxlint, module rules, API types up to date
pnpm typecheck
pnpm test
```
The API must be running for `pnpm dev`: see the [API's README](https://github.com/pay-split-inc/paysplit-api#run-it).
