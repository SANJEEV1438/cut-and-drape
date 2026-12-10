-- Cut & Drape Initial Database Schema
-- Run in Supabase SQL Editor or via Supabase CLI

create extension if not exists "pgcrypto";

-- 1. Shop Settings (singleton)
create table if not exists public.shop_settings (
  id int primary key default 1 check (id = 1),
  business_name text not null default 'Cut & Drape',
  phone text not null default '9629600878',
  open_time text not null default '09:00',
  close_time text not null default '17:00',
  address_url text not null default 'https://maps.app.goo.gl/sihBih93fbV3PUJy6',
  updated_at timestamptz not null default now()
);

-- 2. Categories (for both service price sections and embroidery designs)
create table if not exists public.categories (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  name_en text not null,
  name_ta text not null,
  kind text not null check (kind in ('design', 'service')),
  sort_order int not null default 0,
  created_at timestamptz not null default now()
);

-- 3. Price Items
create table if not exists public.price_items (
  id uuid primary key default gen_random_uuid(),
  category_id uuid not null references public.categories(id) on delete cascade,
  name_en text not null,
  name_ta text not null,
  min_price int not null check (min_price >= 0),
  max_price int check (max_price is null or max_price >= min_price),
  open_ended boolean not null default false,
  notes text,
  sort_order int not null default 0,
  is_active boolean not null default true,
  updated_at timestamptz not null default now()
);

-- 4. Embroidery Designs
create table if not exists public.designs (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  title text not null,
  category_id uuid references public.categories(id) on delete set null,
  fabric text,
  thread_details text,
  time_taken text,
  completion_date date,
  price int check (price is null or price >= 0),
  customer_name text,
  show_in_gallery boolean not null default true,
  is_featured boolean not null default false,
  featured_order int not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 5. Design Images
create table if not exists public.design_images (
  id uuid primary key default gen_random_uuid(),
  design_id uuid not null references public.designs(id) on delete cascade,
  storage_path text not null,
  original_path text,
  bg_removed boolean not null default false,
  sort_order int not null default 0,
  created_at timestamptz not null default now()
);

-- 6. Testimonials
create table if not exists public.testimonials (
  id uuid primary key default gen_random_uuid(),
  customer_name text not null,
  quote text not null,
  photo_path text,
  is_visible boolean not null default true,
  sort_order int not null default 0,
  created_at timestamptz not null default now()
);

-- 7. About Content (singleton)
create table if not exists public.about_content (
  id int primary key default 1 check (id = 1),
  story_en text not null default '',
  story_ta text not null default '',
  portrait_path text,
  workshop_photos jsonb not null default '[]'::jsonb,
  updated_at timestamptz not null default now()
);

-- 8. Enquiries (Custom Design Requests)
create table if not exists public.enquiries (
  id uuid primary key default gen_random_uuid(),
  customer_name text not null,
  phone text not null,
  description text not null,
  reference_photo_path text,
  preferred_date date,
  status text not null default 'new' check (status in ('new', 'contacted', 'done')),
  created_at timestamptz not null default now()
);

-- 9. Customers
create table if not exists public.customers (
  id uuid primary key default gen_random_uuid(),
  phone text not null unique,
  name text not null,
  created_at timestamptz not null default now()
);

-- 10. Bill Number Sequence (per year)
create table if not exists public.bill_number_sequence (
  year int primary key,
  last_number int not null default 0
);

create or replace function public.next_bill_number(p_year int)
returns text
language plpgsql
security definer
as $$
declare
  v_next int;
begin
  insert into public.bill_number_sequence(year, last_number)
  values (p_year, 1)
  on conflict (year)
  do update set last_number = public.bill_number_sequence.last_number + 1
  returning last_number into v_next;

  return 'INV-' || p_year::text || '-' || lpad(v_next::text, 4, '0');
end;
$$;

-- 11. Bills
create table if not exists public.bills (
  id uuid primary key default gen_random_uuid(),
  bill_number text not null unique,
  customer_id uuid not null references public.customers(id) on delete restrict,
  status text not null default 'active' check (status in ('active', 'cancelled')),
  subtotal int not null check (subtotal >= 0),
  points_redeemed int not null default 0 check (points_redeemed >= 0),
  loyalty_discount int not null default 0 check (loyalty_discount >= 0),
  total int not null check (total >= 0),
  points_earned int not null default 0 check (points_earned >= 0),
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 12. Bill Items
create table if not exists public.bill_items (
  id uuid primary key default gen_random_uuid(),
  bill_id uuid not null references public.bills(id) on delete cascade,
  price_item_id uuid references public.price_items(id) on delete set null,
  item_name_en text not null,
  quantity int not null default 1 check (quantity > 0),
  description text,
  unit_price int not null check (unit_price >= 0),
  line_total int not null check (line_total >= 0),
  addons jsonb not null default '[]'::jsonb,
  price_out_of_range boolean not null default false,
  sort_order int not null default 0
);

-- 13. Bill Change Log
create table if not exists public.bill_change_log (
  id uuid primary key default gen_random_uuid(),
  bill_id uuid not null references public.bills(id) on delete cascade,
  changed_by uuid,
  summary text not null,
  diff jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

-- 14. Loyalty Points Ledger
create table if not exists public.points_ledger (
  id uuid primary key default gen_random_uuid(),
  customer_id uuid not null references public.customers(id) on delete cascade,
  bill_id uuid references public.bills(id) on delete set null,
  type text not null check (type in ('earn', 'redeem', 'expiry', 'reversal')),
  points int not null,
  remaining_points int not null default 0,
  expires_at timestamptz,
  note text,
  created_at timestamptz not null default now()
);

-- Indexes
create index if not exists idx_designs_gallery on public.designs(show_in_gallery, is_featured, featured_order);
create index if not exists idx_price_items_category on public.price_items(category_id, sort_order);
create index if not exists idx_bills_customer on public.bills(customer_id, created_at desc);
create index if not exists idx_bills_created on public.bills(created_at desc);
create index if not exists idx_points_ledger_customer on public.points_ledger(customer_id, created_at asc);
create index if not exists idx_points_ledger_expiry on public.points_ledger(type, expires_at) where remaining_points > 0;
create index if not exists idx_enquiries_status on public.enquiries(status, created_at desc);

-- Row Level Security
alter table public.shop_settings enable row level security;
alter table public.categories enable row level security;
alter table public.price_items enable row level security;
alter table public.designs enable row level security;
alter table public.design_images enable row level security;
alter table public.testimonials enable row level security;
alter table public.about_content enable row level security;
alter table public.enquiries enable row level security;
alter table public.customers enable row level security;
alter table public.bill_number_sequence enable row level security;
alter table public.bills enable row level security;
alter table public.bill_items enable row level security;
alter table public.bill_change_log enable row level security;
alter table public.points_ledger enable row level security;

-- Public read policies for storefront content
create policy "Public read shop_settings" on public.shop_settings for select using (true);
create policy "Public read categories" on public.categories for select using (true);
create policy "Public read active price_items" on public.price_items for select using (is_active = true);
create policy "Public read visible designs" on public.designs for select using (show_in_gallery = true);
create policy "Public read design_images" on public.design_images for select using (
  exists (select 1 from public.designs d where d.id = design_id and d.show_in_gallery = true)
);
create policy "Public read visible testimonials" on public.testimonials for select using (is_visible = true);
create policy "Public read about_content" on public.about_content for select using (true);

-- Public insert policy for custom design requests (enquiries)
create policy "Public insert enquiries" on public.enquiries for insert with check (true);

-- Authenticated admin full-access policies
create policy "Admin all shop_settings" on public.shop_settings for all to authenticated using (true) with check (true);
create policy "Admin all categories" on public.categories for all to authenticated using (true) with check (true);
create policy "Admin all price_items" on public.price_items for all to authenticated using (true) with check (true);
create policy "Admin all designs" on public.designs for all to authenticated using (true) with check (true);
create policy "Admin all design_images" on public.design_images for all to authenticated using (true) with check (true);
create policy "Admin all testimonials" on public.testimonials for all to authenticated using (true) with check (true);
create policy "Admin all about_content" on public.about_content for all to authenticated using (true) with check (true);
create policy "Admin all enquiries" on public.enquiries for all to authenticated using (true) with check (true);
create policy "Admin all customers" on public.customers for all to authenticated using (true) with check (true);
create policy "Admin all bill_number_sequence" on public.bill_number_sequence for all to authenticated using (true) with check (true);
create policy "Admin all bills" on public.bills for all to authenticated using (true) with check (true);
create policy "Admin all bill_items" on public.bill_items for all to authenticated using (true) with check (true);
create policy "Admin all bill_change_log" on public.bill_change_log for all to authenticated using (true) with check (true);
create policy "Admin all points_ledger" on public.points_ledger for all to authenticated using (true) with check (true);

-- Storage buckets (run if not created via dashboard)
insert into storage.buckets (id, name, public)
values ('designs', 'designs', true), ('enquiries', 'enquiries', true), ('content', 'content', true)
on conflict (id) do nothing;
