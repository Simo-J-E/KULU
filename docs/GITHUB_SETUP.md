# KULU setup

## 1. Upload to GitHub

Upload the project to the root of your `KULU` repository.

The Vitest setup is already fixed and uses:

```ts
import '@testing-library/jest-dom/vitest'
```

## 2. Connect Supabase to GitHub Actions

In GitHub:

`KULU -> Settings -> Secrets and variables -> Actions`

Create these repository secrets:

- `VITE_SUPABASE_URL`
- `VITE_SUPABASE_PUBLISHABLE_KEY`

Use the Project URL and Publishable key from your Supabase project.

Do not add a service-role key or database password to the frontend.

## 3. Create the database

The easiest method is Supabase SQL Editor.

1. Open your Supabase project.
2. Open `SQL Editor`.
3. Open `supabase/setup.sql` from this repository.
4. Copy the whole file into the SQL Editor.
5. Click `Run` once.

`setup.sql` contains both migrations in the correct order.

If you prefer migrations separately, run:

1. `supabase/migrations/001_initial_schema.sql`
2. `supabase/migrations/002_rls.sql`

## 4. Deploy GitHub Pages

In GitHub:

`Settings -> Pages -> Source -> GitHub Actions`

Then open:

`Actions -> Test and deploy KULU -> Run workflow`

The workflow runs linting, TypeScript checks, tests, builds KULU, and deploys `dist` to GitHub Pages.

## 5. Supabase Auth URL

In Supabase Auth URL settings, add your deployed GitHub Pages URL, for example:

`https://simo-j-e.github.io/KULU/`

## 6. Optional meal AI

The expense tracker does not require an AI key.

If you later deploy the `meal-planner` Edge Function with an AI provider, store `OPENAI_API_KEY` only as a Supabase Edge Function secret. Never put it in GitHub Pages or a `VITE_` variable.
