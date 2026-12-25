create extension if not exists pgcrypto;

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  plan text not null default 'free' check (plan in ('free','pro')),
  subscription_status text not null default 'inactive',
  stripe_customer_id text unique,
  created_at timestamptz not null default now()
);

create table if not exists public.flips (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  product text not null,
  buy_price numeric(12,2) not null default 0,
  sell_price numeric(12,2) not null default 0,
  fees numeric(12,2) not null default 0,
  created_at timestamptz not null default now()
);

alter table public.profiles enable row level security;
alter table public.flips enable row level security;

create policy "Users can read own profile"
on public.profiles for select using (auth.uid() = id);

create policy "Users can update own profile"
on public.profiles for update using (auth.uid() = id);

create policy "Users can insert own profile"
on public.profiles for insert with check (auth.uid() = id);

create policy "Users can read own flips"
on public.flips for select using (auth.uid() = user_id);

create policy "Users can insert own flips"
on public.flips for insert with check (auth.uid() = user_id);

create policy "Users can delete own flips"
on public.flips for delete using (auth.uid() = user_id);

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id)
  values (new.id)
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;

create trigger on_auth_user_created
after insert on auth.users
for each row execute procedure public.handle_new_user();
