create extension if not exists pgcrypto;

create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  display_name text,
  currency text not null default 'EUR',
  locale text not null default 'en-FI',
  theme text not null default 'system' check (theme in ('system','light','dark')),
  week_starts_on integer not null default 1 check (week_starts_on between 0 and 6),
  onboarding_completed boolean not null default false,
  available_money_cents bigint not null default 0,
  monthly_income_cents bigint not null default 0 check (monthly_income_cents >= 0),
  savings_goal_cents bigint not null default 0 check (savings_goal_cents >= 0),
  created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
create table public.categories (
  id uuid primary key default gen_random_uuid(), user_id uuid not null references auth.users(id) on delete cascade,
  name text not null, color text not null default '#55755F', is_default boolean not null default false, archived boolean not null default false,
  created_at timestamptz not null default now(), updated_at timestamptz not null default now(), unique(user_id,name), unique(id,user_id)
);
create table public.transactions (
  id uuid primary key default gen_random_uuid(), user_id uuid not null references auth.users(id) on delete cascade,
  amount_cents bigint not null check (amount_cents > 0), description text not null check (char_length(description) between 1 and 120),
  category_id uuid not null, transaction_date date not null, note text,
  recurring_expense_id uuid, generated_period text,
  created_at timestamptz not null default now(), updated_at timestamptz not null default now(),
  foreign key(category_id,user_id) references public.categories(id,user_id) on delete restrict
);
create table public.monthly_budgets (
  id uuid primary key default gen_random_uuid(), user_id uuid not null references auth.users(id) on delete cascade,
  year integer not null check (year between 2000 and 2200), month integer not null check (month between 1 and 12), amount_cents bigint not null check(amount_cents>=0),
  created_at timestamptz not null default now(), updated_at timestamptz not null default now(), unique(user_id,year,month)
);
create table public.category_budgets (
  id uuid primary key default gen_random_uuid(), user_id uuid not null references auth.users(id) on delete cascade, category_id uuid not null,
  year integer not null, month integer not null check(month between 1 and 12), amount_cents bigint not null check(amount_cents>=0),
  created_at timestamptz not null default now(), updated_at timestamptz not null default now(), unique(user_id,category_id,year,month),
  foreign key(category_id,user_id) references public.categories(id,user_id) on delete cascade
);
create table public.recurring_expenses (
  id uuid primary key default gen_random_uuid(), user_id uuid not null references auth.users(id) on delete cascade,
  description text not null, amount_cents bigint not null check(amount_cents>0), category_id uuid not null,
  day_of_month integer not null check(day_of_month between 1 and 31), active boolean not null default true,
  created_at timestamptz not null default now(), updated_at timestamptz not null default now(), unique(id,user_id),
  foreign key(category_id,user_id) references public.categories(id,user_id) on delete restrict
);
alter table public.transactions add constraint transactions_recurring_fk foreign key(recurring_expense_id,user_id) references public.recurring_expenses(id,user_id) on delete set null (recurring_expense_id);
alter table public.transactions add constraint transactions_recurring_period_unique unique(user_id,recurring_expense_id,generated_period);
create table public.shopping_lists (
  id uuid primary key default gen_random_uuid(), user_id uuid not null references auth.users(id) on delete cascade, name text not null, status text not null default 'active' check(status in ('active','completed')),
  created_at timestamptz not null default now(), updated_at timestamptz not null default now(), archived_at timestamptz, unique(id,user_id)
);
create table public.shopping_items (
  id uuid primary key default gen_random_uuid(), user_id uuid not null references auth.users(id) on delete cascade, shopping_list_id uuid not null,
  name text not null, quantity numeric, unit text, category text, estimated_price_cents bigint, checked boolean not null default false, sort_order integer not null default 0, note text,
  created_at timestamptz not null default now(), updated_at timestamptz not null default now(),
  foreign key(shopping_list_id,user_id) references public.shopping_lists(id,user_id) on delete cascade
);
create table public.pantry_items (
  id uuid primary key default gen_random_uuid(), user_id uuid not null references auth.users(id) on delete cascade, name text not null, quantity numeric, unit text, category text,
  created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
create table public.meal_plans (
  id uuid primary key default gen_random_uuid(), user_id uuid not null references auth.users(id) on delete cascade, title text not null, servings integer not null, estimated_min_cents bigint, estimated_max_cents bigint,
  created_at timestamptz not null default now(), updated_at timestamptz not null default now(), unique(id,user_id)
);
create table public.meal_plan_items (
  id uuid primary key default gen_random_uuid(), user_id uuid not null references auth.users(id) on delete cascade, meal_plan_id uuid not null,
  name text not null, quantity numeric not null, unit text not null, category text not null, optional boolean not null default false, created_at timestamptz not null default now(),
  foreign key(meal_plan_id,user_id) references public.meal_plans(id,user_id) on delete cascade
);
create table public.ai_usage (
  id bigint generated by default as identity primary key, user_id uuid not null references auth.users(id) on delete cascade, operation text not null, created_at timestamptz not null default now()
);
create index transactions_user_date_idx on public.transactions(user_id,transaction_date desc);
create index shopping_items_list_idx on public.shopping_items(shopping_list_id,sort_order);
create index ai_usage_user_time_idx on public.ai_usage(user_id,created_at desc);

create or replace function public.sync_available_money_from_transaction() returns trigger
language plpgsql security definer set search_path=public as $$
begin
  if tg_op = 'INSERT' then
    update public.profiles
      set available_money_cents = available_money_cents - new.amount_cents, updated_at = now()
      where id = new.user_id;
    return new;
  elsif tg_op = 'DELETE' then
    update public.profiles
      set available_money_cents = available_money_cents + old.amount_cents, updated_at = now()
      where id = old.user_id;
    return old;
  end if;

  if old.user_id = new.user_id then
    update public.profiles
      set available_money_cents = available_money_cents + old.amount_cents - new.amount_cents, updated_at = now()
      where id = new.user_id;
  else
    update public.profiles
      set available_money_cents = available_money_cents + old.amount_cents, updated_at = now()
      where id = old.user_id;
    update public.profiles
      set available_money_cents = available_money_cents - new.amount_cents, updated_at = now()
      where id = new.user_id;
  end if;
  return new;
end; $$;
create trigger transactions_sync_available_money
after insert or update or delete on public.transactions
for each row execute procedure public.sync_available_money_from_transaction();

create or replace function public.handle_new_user() returns trigger language plpgsql security definer set search_path=public as $$
begin
  insert into public.profiles(id) values(new.id);
  insert into public.categories(user_id,name,color,is_default) values
  (new.id,'Groceries','#55755F',true),(new.id,'Housing','#7B6B55',true),(new.id,'Transport','#5F7180',true),(new.id,'Eating out','#A16E50',true),
  (new.id,'Shopping','#7B6D7D',true),(new.id,'Entertainment','#7A785A',true),(new.id,'Subscriptions','#6B7588',true),(new.id,'Health','#777D62',true),
  (new.id,'Education','#657A73',true),(new.id,'Travel','#746F8A',true),(new.id,'Bills','#836D62',true),(new.id,'Household','#716A57',true),(new.id,'Other','#6D6B64',true);
  return new;
end; $$;
create trigger on_auth_user_created after insert on auth.users for each row execute procedure public.handle_new_user();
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
