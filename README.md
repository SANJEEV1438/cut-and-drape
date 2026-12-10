# Cut & Drape

Bespoke tailoring and hand-embroidery boutique website and admin panel built with Next.js App Router, TypeScript, Tailwind CSS, Framer Motion, Lenis, `next-intl` (English & Tamil), Supabase, `sharp`, and `pdf-lib`.

## Environment Variables

Copy `.env.example` to `.env.local` and configure:

- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_ANON_KEY`
- `SUPABASE_SERVICE_ROLE_KEY`
- `CRON_SECRET`
- `NEXT_PUBLIC_SITE_URL`

## Database Setup & Seeding

1. Run `supabase/migrations/001_initial_schema.sql` in the Supabase SQL Editor.
2. Run `supabase/migrations/002_seed_defaults.sql` to seed default settings, categories, and about content.
3. Seed the price list from `../price_list.xlsx`:

```bash
node --env-file=.env.local supabase/seed-price-list.ts
```

## Development & Tests

```bash
npm run dev
npm run build
node --test tests/**/*.test.ts
```
