# GitHub setup

1. Create an empty GitHub repository.
2. Upload every file and folder from this KULU directory to the repository root.
3. Create a Supabase project.
4. Run `supabase/migrations/001_initial_schema.sql` and then `002_rls.sql`.
5. Deploy `meal-planner` and `account-delete` Edge Functions.
6. In GitHub repository Settings -> Secrets and variables -> Actions, add:
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_PUBLISHABLE_KEY`
7. In Settings -> Pages, select GitHub Actions as the source.
8. Push to `main` or run the `Test and deploy KULU` workflow manually.
9. Add your GitHub Pages URL to Supabase Auth allowed redirect URLs.

For general meal generation, set `OPENAI_API_KEY` only as a Supabase Edge Function secret. Lasagne generation has a deterministic fallback and does not require that key.
