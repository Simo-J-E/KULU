# KULU

KULU is a personal expense tracker and practical shopping planner. The frontend is React + TypeScript + Vite and is designed for GitHub Pages. Supabase provides authentication, PostgreSQL storage, Row Level Security and Edge Functions.

## What works

- Email/password signup, sign-in, sign-out and password reset
- Persistent expenses with add, edit, delete, search and category filters
- Monthly budgets, category budgets, remaining money, daily available amount and budget pace
- Default and custom categories
- Month switching and old-month data
- Recurring expenses with duplicate-safe monthly generation
- Analytics for cumulative spending and category totals
- CSV export
- Manual shopping lists with mobile-friendly checking
- Pantry items
- Meal-to-shopping-list generation through a Supabase Edge Function
- Built-in Lasagne fallback when no AI provider is configured
- Optional OpenAI structured-output integration entirely inside the Edge Function
- Shopping total to real Groceries expense
- Account deletion Edge Function
- Row Level Security on user tables
- GitHub Actions test/build/deploy pipeline

## 1. Create Supabase project

Create a Supabase project.

Run the SQL files in this order using Supabase SQL Editor or the Supabase CLI:

```text
supabase/migrations/001_initial_schema.sql
supabase/migrations/002_rls.sql
```

The migration creates a user profile and default categories when a new auth user is created.

## 2. Deploy Edge Functions

With the Supabase CLI installed and linked to the project:

```bash
supabase functions deploy meal-planner
supabase functions deploy account-delete
```

The account deletion function needs the normal Supabase-provided `SUPABASE_SERVICE_ROLE_KEY` server secret. Never put this key in GitHub Pages or Vite variables.

Meal planning works for Lasagne without an external provider. To enable general meal requests, set an OpenAI key only in Supabase Edge Function secrets:

```bash
supabase secrets set OPENAI_API_KEY=your_key
supabase secrets set OPENAI_MODEL=gpt-5.6
```

Do not place the OpenAI key in GitHub repository secrets prefixed with `VITE_`.

## 3. Test locally

Copy `.env.example` to `.env.local`:

```env
VITE_SUPABASE_URL=https://YOUR_PROJECT.supabase.co
VITE_SUPABASE_PUBLISHABLE_KEY=YOUR_PUBLISHABLE_OR_ANON_KEY
```

Install and run:

```bash
npm install
npm run dev
```

Quality commands:

```bash
npm run lint
npm run typecheck
npm test
npm run build
```

## 4. Put it on GitHub

Create a new GitHub repository and upload the contents of this folder to the repository root.

In **Settings → Secrets and variables → Actions**, create:

```text
VITE_SUPABASE_URL
VITE_SUPABASE_PUBLISHABLE_KEY
```

Use your Supabase project URL and browser-safe publishable/anon key.

Then open **Settings → Pages** and set **Source** to **GitHub Actions**.

Push to `main`. The workflow in `.github/workflows/deploy.yml` tests, builds and deploys the site.

The app uses hash routing, so refreshing pages on GitHub Pages does not require a custom server rewrite.

## Auth URL settings

In Supabase Auth URL Configuration, add your deployed GitHub Pages URL as an allowed redirect URL. Example:

```text
https://YOUR_GITHUB_USERNAME.github.io/YOUR_REPOSITORY/
```

If email confirmation is enabled, users must confirm before signing in.

## Security model

Every user-owned table has RLS enabled. Policies require `auth.uid()` to match the row owner. AI/provider keys remain in Edge Function secrets. Financial data is never stored in localStorage.

## Repository notes

`node_modules` and `dist` are intentionally ignored. Run `npm install` once to generate a `package-lock.json`, then commit that lock file for fully repeatable installs.
