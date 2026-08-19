alter table public.profiles enable row level security; alter table public.categories enable row level security; alter table public.transactions enable row level security; alter table public.monthly_budgets enable row level security; alter table public.category_budgets enable row level security; alter table public.recurring_expenses enable row level security; alter table public.shopping_lists enable row level security; alter table public.shopping_items enable row level security; alter table public.pantry_items enable row level security; alter table public.meal_plans enable row level security; alter table public.meal_plan_items enable row level security; alter table public.ai_usage enable row level security;

create policy profiles_own on public.profiles for all using (auth.uid()=id) with check(auth.uid()=id);
create policy categories_own on public.categories for all using (auth.uid()=user_id) with check(auth.uid()=user_id);
create policy transactions_own on public.transactions for all using (auth.uid()=user_id) with check(auth.uid()=user_id);
create policy monthly_budgets_own on public.monthly_budgets for all using (auth.uid()=user_id) with check(auth.uid()=user_id);
create policy category_budgets_own on public.category_budgets for all using (auth.uid()=user_id) with check(auth.uid()=user_id);
create policy recurring_own on public.recurring_expenses for all using (auth.uid()=user_id) with check(auth.uid()=user_id);
create policy shopping_lists_own on public.shopping_lists for all using (auth.uid()=user_id) with check(auth.uid()=user_id);
create policy shopping_items_own on public.shopping_items for all using (auth.uid()=user_id) with check(auth.uid()=user_id);
create policy pantry_own on public.pantry_items for all using (auth.uid()=user_id) with check(auth.uid()=user_id);
create policy meal_plans_own on public.meal_plans for all using (auth.uid()=user_id) with check(auth.uid()=user_id);
create policy meal_plan_items_own on public.meal_plan_items for all using (auth.uid()=user_id) with check(auth.uid()=user_id);
create policy ai_usage_own on public.ai_usage for select using (auth.uid()=user_id);
create policy ai_usage_insert_own on public.ai_usage for insert with check(auth.uid()=user_id);
