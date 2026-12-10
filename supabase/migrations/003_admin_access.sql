-- Admin access tables & strict is_admin() RLS policies

create table if not exists public.admin_users (
  user_id uuid primary key references auth.users(id) on delete cascade,
  role text not null default 'admin' check (role in ('owner', 'admin')),
  created_at timestamptz not null default now()
);

create table if not exists public.admin_login_log (
  id bigint generated always as identity primary key,
  user_id uuid references auth.users(id) on delete set null,
  logged_in_at timestamptz not null default now(),
  user_agent text
);

create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.admin_users where user_id = auth.uid()
  );
$$;

alter table public.admin_users enable row level security;
alter table public.admin_login_log enable row level security;

-- Only is_admin() can read admin_users / admin_login_log (no client insert/update/delete on admin_users)
create policy "Admin read admin_users" on public.admin_users
  for select to authenticated using (public.is_admin());

create policy "Admin read admin_login_log" on public.admin_login_log
  for select to authenticated using (public.is_admin());

create policy "Admin insert admin_login_log" on public.admin_login_log
  for insert to authenticated with check (public.is_admin());

-- Tighten business table policies from authenticated -> is_admin()
drop policy if exists "Admin all shop_settings" on public.shop_settings;
drop policy if exists "Admin all categories" on public.categories;
drop policy if exists "Admin all price_items" on public.price_items;
drop policy if exists "Admin all designs" on public.designs;
drop policy if exists "Admin all design_images" on public.design_images;
drop policy if exists "Admin all testimonials" on public.testimonials;
drop policy if exists "Admin all about_content" on public.about_content;
drop policy if exists "Admin all enquiries" on public.enquiries;
drop policy if exists "Admin all customers" on public.customers;
drop policy if exists "Admin all bill_number_sequence" on public.bill_number_sequence;
drop policy if exists "Admin all bills" on public.bills;
drop policy if exists "Admin all bill_items" on public.bill_items;
drop policy if exists "Admin all bill_change_log" on public.bill_change_log;
drop policy if exists "Admin all points_ledger" on public.points_ledger;

create policy "Admin all shop_settings" on public.shop_settings for all to authenticated using (public.is_admin()) with check (public.is_admin());
create policy "Admin all categories" on public.categories for all to authenticated using (public.is_admin()) with check (public.is_admin());
create policy "Admin all price_items" on public.price_items for all to authenticated using (public.is_admin()) with check (public.is_admin());
create policy "Admin all designs" on public.designs for all to authenticated using (public.is_admin()) with check (public.is_admin());
create policy "Admin all design_images" on public.design_images for all to authenticated using (public.is_admin()) with check (public.is_admin());
create policy "Admin all testimonials" on public.testimonials for all to authenticated using (public.is_admin()) with check (public.is_admin());
create policy "Admin all about_content" on public.about_content for all to authenticated using (public.is_admin()) with check (public.is_admin());
create policy "Admin all enquiries" on public.enquiries for all to authenticated using (public.is_admin()) with check (public.is_admin());
create policy "Admin all customers" on public.customers for all to authenticated using (public.is_admin()) with check (public.is_admin());
create policy "Admin all bill_number_sequence" on public.bill_number_sequence for all to authenticated using (public.is_admin()) with check (public.is_admin());
create policy "Admin all bills" on public.bills for all to authenticated using (public.is_admin()) with check (public.is_admin());
create policy "Admin all bill_items" on public.bill_items for all to authenticated using (public.is_admin()) with check (public.is_admin());
create policy "Admin all bill_change_log" on public.bill_change_log for all to authenticated using (public.is_admin()) with check (public.is_admin());
create policy "Admin all points_ledger" on public.points_ledger for all to authenticated using (public.is_admin()) with check (public.is_admin());
