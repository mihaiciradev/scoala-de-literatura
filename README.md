# Școala de Literatură

Literary-press platform (scoala-de-literatura.ro). The whole UI is in Romanian.

Stack: Next.js 16.5 (App Router, Cache Components), Prisma 7 + PostgreSQL, Tailwind 4, Cloudflare R2 for images.

## Roles and workflow

| Role | Romanian | Can do |
| --- | --- | --- |
| `WRITER` | Scriitor | Default for every new account. Writes documents and sends them to correction. |
| `CORRECTOR` | Corector | Claims a submitted document, corrects it, then sends it to layout or back to the author (with a required message). |
| `TYPESETTER` | Tehnoredactor | Claims a corrected document, adjusts title/description/category/images, publishes it (or sends it back to correction). Can unpublish. |
| `ADMIN` | Administrator | Sees everything, can do any action on any document, changes roles, sets new passwords, manages categories. |

Document states: `DRAFT` (Ciornă) → `IN_REVIEW` (La corectură) → `IN_LAYOUT` (La tehnoredactare) → `PUBLISHED` (Publicat), plus `RETURNED` (Returnat autorului).
Every transition is logged in `DocumentEvent` (shown as "Istoricul documentului").

Content is a list of blocks (`paragraph` / `title` / `subtitle`), max 3 images per document; the first image is the thumbnail.

There is no email sending, so "forgot password" is handled by the admin: **Utilizatori → Setează o parolă nouă** shows a temporary password to pass on.

## Local setup

Requires **Node 22.12+** (Prisma 7). This machine uses fnm: `fnm use 24` (see `.node-version`).

```bash
npm install
npm run db:up          # starts Postgres in Docker (container: scoala-de-literatura, port 5432)
npx prisma migrate dev # applies migrations
npm run db:seed        # categories + admin account (SEED_ADMIN_EMAIL / SEED_ADMIN_PASSWORD from .env)
npm run db:seed:demo   # optional: also demo accounts + sample texts (local only!)
npm run dev            # http://localhost:1011
```

Demo accounts created by `db:seed:demo` (all with the password set in `prisma/seed.ts`):
`scriitor@test.ro`, `corector@test.ro`, `tehnoredactor@test.ro`.

Without R2 variables, uploaded images are stored in `./storage/uploads` and served from `/api/fisiere/...` (dev only).

## Environment variables

See `.env.example`.

- `DATABASE_URL` — Postgres (Docker locally, Neon in production).
- `R2_ACCOUNT_ID`, `R2_ACCESS_KEY_ID`, `R2_SECRET_ACCESS_KEY`, `R2_BUCKET`, `R2_PUBLIC_URL` — Cloudflare R2. **Required on Vercel** (the filesystem there is read-only). `R2_PUBLIC_URL` is the bucket's public URL (r2.dev or custom domain), no trailing slash.
- `SEED_ADMIN_EMAIL`, `SEED_ADMIN_PASSWORD` — used only by the seed script.

## Deploying (Vercel + Neon + R2)

1. Create a Neon database and set `DATABASE_URL` in Vercel (use the pooled connection string).
2. Create an R2 bucket with public access enabled and set the `R2_*` variables.
3. Vercel runs `npm run vercel-build` = `prisma generate && prisma migrate deploy && next build`, so migrations are applied on every deploy.
4. Seed production once from your machine: `DATABASE_URL=<neon url> SEED_ADMIN_PASSWORD=<strong password> npm run db:seed` (never `db:seed:demo`).

Only two environments exist: local and production.

## Useful scripts

- `npm run typecheck`, `npm run lint`
- `npm run db:studio` — Prisma Studio
- `npm run db:migrate` — create/apply a migration after changing `prisma/schema.prisma`
