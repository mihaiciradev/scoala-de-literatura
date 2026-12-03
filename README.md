# Școala de Literatură

Literary-press platform (scoala-de-literatura.ro). The whole UI is in Romanian.

Stack: Next.js 16.5 (App Router, Cache Components), Prisma 7 + PostgreSQL, Tailwind 4, Vercel Blob for images.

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

Failed logins are limited (`src/lib/login-limit.ts`, table `LoginAttempt`): after 5 wrong passwords for one account, or 20 from one IP address, within 15 minutes, login is blocked for 15 minutes, even with the correct password. When the admin sets a new password for a user, that user's block is lifted.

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

Without Blob credentials, uploaded images are stored in `./storage/uploads` and served from `/api/fisiere/...` (dev only).

## Environment variables

See `.env.example`.

- `DATABASE_URL`: direct Postgres connection (Docker locally; Prisma Postgres on Vercel). Used by migrations and the seed.
- `DATABASE_URL_POOLED`: optional pooled connection (set by the Vercel Prisma Postgres integration); preferred by the app at runtime.
- `BLOB_READ_WRITE_TOKEN` / `BLOB_STORE_ID`: Vercel Blob, set automatically when a Blob store is connected. **Required on Vercel** (the filesystem there is read-only).
- `SEED_ADMIN_EMAIL`, `SEED_ADMIN_PASSWORD`: used only by the seed script.

## Deploying (Vercel + Prisma Postgres + Vercel Blob)

1. Connect a Prisma Postgres database to the Vercel project (Storage / Integrations). It adds `DATABASE_URL` and the other connection variables.
2. Create a **public** Vercel Blob store and connect it to the project. It adds `BLOB_READ_WRITE_TOKEN`.
3. Add `SEED_ADMIN_EMAIL` and `SEED_ADMIN_PASSWORD` in Vercel (Production). The login field also accepts a plain username, e.g. `admin`.
4. Vercel runs `npm run vercel-build` = `prisma generate && prisma migrate deploy && tsx prisma/seed.ts && next build`: migrations (including the 12 default categories) are applied and the admin account is created if it does not exist yet. An existing admin is never overwritten, so changing `SEED_ADMIN_PASSWORD` later has no effect; change the password from **Contul meu** instead.

Only two environments exist: local and production.

## Useful scripts

- `npm run typecheck`, `npm run lint`
- `npm run db:studio`: Prisma Studio
- `npm run db:migrate`: create/apply a migration after changing `prisma/schema.prisma`

## Fotografii folosite pe site

Fotografiile din `src/assets/` sunt de pe Pixabay (licența Pixabay: utilizare gratuită, fără atribuire obligatorie):

- `biblioteca.webp`: prima pagină, https://pixabay.com/photos/books-library-reading-education-2606859/
- `pana-si-carte.webp`: secțiunea „Pentru autori”, https://pixabay.com/photos/calligraphy-story-ink-feather-7188024/
- `carti-vechi.webp`: pagina „Intră în cont”, https://pixabay.com/photos/books-read-knowledge-literature-4305459/
- `caiet-si-stilou.webp`: pagina „Creează cont”, https://pixabay.com/photos/notebook-notes-pen-writing-diary-1840276/
