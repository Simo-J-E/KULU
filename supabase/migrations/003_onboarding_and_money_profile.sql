alter table public.profiles
  add column if not exists onboarding_completed boolean not null default false,
  add column if not exists available_money_cents bigint not null default 0,
  add column if not exists monthly_income_cents bigint not null default 0,
  add column if not exists savings_goal_cents bigint not null default 0;

alter table public.profiles
  drop constraint if exists profiles_monthly_income_cents_check,
  add constraint profiles_monthly_income_cents_check check (monthly_income_cents >= 0),
  drop constraint if exists profiles_savings_goal_cents_check,
  add constraint profiles_savings_goal_cents_check check (savings_goal_cents >= 0);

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

drop trigger if exists transactions_sync_available_money on public.transactions;
create trigger transactions_sync_available_money
after insert or update or delete on public.transactions
for each row execute procedure public.sync_available_money_from_transaction();
