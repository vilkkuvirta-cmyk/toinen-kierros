-- Toinen Kierros – käytettyjen golfpallojen verkkokauppa
-- Skeema, RLS, varauslogiikka ja kuvien tallennus

create schema if not exists private;

-- ───────────── Avaimet & roolit ─────────────
create table private.server_keys (
  key_hash text primary key,
  created_at timestamptz not null default now()
);

create table public.admins (
  user_id uuid primary key references auth.users(id) on delete cascade,
  created_at timestamptz not null default now()
);

-- Palvelinkutsut tunnistetaan x-shop-key -otsakkeesta (vain Next-palvelin tietää avaimen)
create or replace function private.is_server()
returns boolean language sql stable security definer set search_path = '' as $$
  select exists (
    select 1 from private.server_keys k
    where k.key_hash = encode(sha256(convert_to(coalesce(
      nullif(current_setting('request.headers', true), '')::json->>'x-shop-key', ''), 'utf8')), 'hex')
  );
$$;

create or replace function private.is_admin()
returns boolean language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.admins a where a.user_id = (select auth.uid()));
$$;

create or replace function private.can_manage()
returns boolean language sql stable security definer set search_path = '' as $$
  select private.is_server() or private.is_admin();
$$;

grant usage on schema private to anon, authenticated;
grant execute on function private.is_server(), private.is_admin(), private.can_manage() to anon, authenticated;

-- ───────────── Tuotteet ─────────────
create table public.products (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  name text not null,
  brand text not null,
  model text not null,
  grade text not null check (grade in ('mint','near_mint','good','practice')),
  short_description text not null default '',
  description text not null default '',
  condition_notes text not null default '',
  cover_material text,
  construction_pieces int,
  compression int,
  spin text check (spin in ('matala','keskitaso','korkea')),
  launch text check (launch in ('matala','keskitaso','korkea')),
  feel text check (feel in ('pehmeä','keskitaso','kova')),
  color text not null default 'valkoinen',
  model_year int,
  dimples int,
  swing_speed text,
  player_level text,
  new_price_per_ball_cents int,
  features text[] not null default '{}',
  images text[] not null default '{}',
  is_published boolean not null default true,
  featured boolean not null default false,
  sort_order int not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.variants (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references public.products(id) on delete cascade,
  label text not null,
  pack_size int not null check (pack_size > 0),
  price_cents int not null check (price_cents >= 0),
  compare_at_cents int,
  stock int not null default 0 check (stock >= 0),
  sku text,
  sort_order int not null default 0,
  created_at timestamptz not null default now()
);
create index on public.variants(product_id);

-- ───────────── Tilaukset ─────────────
create table public.orders (
  id uuid primary key default gen_random_uuid(),
  order_number bigint generated always as identity (start with 10001) unique,
  status text not null default 'pending' check (status in ('pending','paid','shipped','cancelled','refunded')),
  email text not null,
  phone text,
  first_name text not null,
  last_name text not null,
  address text not null,
  postal_code text not null,
  city text not null,
  shipping_method text not null,
  shipping_cents int not null default 0,
  subtotal_cents int not null,
  total_cents int not null,
  stamp text not null unique,
  paytrail_transaction_id text,
  payment_provider text,
  paid_at timestamptz,
  shipped_at timestamptz,
  tracking_code text,
  admin_note text,
  needs_attention boolean not null default false,
  created_at timestamptz not null default now()
);

create table public.order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders(id) on delete cascade,
  product_id uuid references public.products(id) on delete set null,
  variant_id uuid references public.variants(id) on delete set null,
  name text not null,
  variant_label text not null,
  unit_price_cents int not null,
  quantity int not null check (quantity > 0)
);
create index on public.order_items(order_id);
create index on public.order_items(product_id);
create index on public.order_items(variant_id);

-- ───────────── Saatavuusilmoitukset ─────────────
create table public.restock_subscriptions (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references public.products(id) on delete cascade,
  variant_id uuid not null references public.variants(id) on delete cascade,
  email text not null,
  created_at timestamptz not null default now(),
  notified_at timestamptz
);
create unique index restock_unique_open on public.restock_subscriptions(variant_id, lower(email)) where notified_at is null;
create index on public.restock_subscriptions(product_id);

-- ───────────── updated_at ─────────────
create or replace function private.touch_updated_at() returns trigger language plpgsql set search_path = '' as $$
begin new.updated_at = now(); return new; end $$;
create trigger products_touch before update on public.products for each row execute function private.touch_updated_at();

-- ───────────── RLS ─────────────
alter table public.products enable row level security;
alter table public.variants enable row level security;
alter table public.orders enable row level security;
alter table public.order_items enable row level security;
alter table public.restock_subscriptions enable row level security;
alter table public.admins enable row level security;

create policy "read products" on public.products for select to anon, authenticated
  using (is_published or (select private.can_manage()));
create policy "insert products" on public.products for insert to anon, authenticated with check ((select private.can_manage()));
create policy "update products" on public.products for update to anon, authenticated using ((select private.can_manage())) with check ((select private.can_manage()));
create policy "delete products" on public.products for delete to anon, authenticated using ((select private.can_manage()));

create policy "read variants" on public.variants for select to anon, authenticated
  using (exists (select 1 from public.products p where p.id = product_id and (p.is_published or (select private.can_manage()))));
create policy "insert variants" on public.variants for insert to anon, authenticated with check ((select private.can_manage()));
create policy "update variants" on public.variants for update to anon, authenticated using ((select private.can_manage())) with check ((select private.can_manage()));
create policy "delete variants" on public.variants for delete to anon, authenticated using ((select private.can_manage()));

create policy "manage orders" on public.orders for all to anon, authenticated
  using ((select private.can_manage())) with check ((select private.can_manage()));
create policy "manage order items" on public.order_items for all to anon, authenticated
  using ((select private.can_manage())) with check ((select private.can_manage()));
create policy "manage restock" on public.restock_subscriptions for all to anon, authenticated
  using ((select private.can_manage())) with check ((select private.can_manage()));
create policy "read admins" on public.admins for select to anon, authenticated
  using (user_id = (select auth.uid()) or (select private.is_server()));
create policy "server inserts admins" on public.admins for insert to anon, authenticated with check ((select private.is_server()));
create policy "server deletes admins" on public.admins for delete to anon, authenticated using ((select private.is_server()));

-- ───────────── Varaston varaus / vapautus / maksu ─────────────
-- Luo tilauksen ja varaa saldon atomisesti. Hinnat luetaan aina tietokannasta.
create or replace function public.create_order(p_customer jsonb, p_items jsonb, p_shipping_method text, p_shipping_cents int, p_stamp text)
returns public.orders language plpgsql security definer set search_path = '' as $$
declare
  v_order public.orders;
  v_item jsonb;
  v_variant record;
  v_subtotal int := 0;
  v_qty int;
begin
  if not private.is_server() then raise exception 'forbidden'; end if;
  if jsonb_array_length(p_items) = 0 then raise exception 'empty_cart'; end if;

  insert into public.orders (email, phone, first_name, last_name, address, postal_code, city,
    shipping_method, shipping_cents, subtotal_cents, total_cents, stamp)
  values (p_customer->>'email', nullif(p_customer->>'phone',''), p_customer->>'first_name', p_customer->>'last_name',
    p_customer->>'address', p_customer->>'postal_code', p_customer->>'city',
    p_shipping_method, p_shipping_cents, 0, 0, p_stamp)
  returning * into v_order;

  for v_item in select * from jsonb_array_elements(p_items) loop
    v_qty := (v_item->>'quantity')::int;
    if v_qty is null or v_qty < 1 or v_qty > 50 then raise exception 'bad_quantity'; end if;

    update public.variants v set stock = v.stock - v_qty
      where v.id = (v_item->>'variant_id')::uuid and v.stock >= v_qty
      returning v.id, v.label, v.price_cents, v.product_id into v_variant;
    if not found then raise exception 'out_of_stock:%', v_item->>'variant_id'; end if;

    insert into public.order_items (order_id, product_id, variant_id, name, variant_label, unit_price_cents, quantity)
    select v_order.id, p.id, v_variant.id, p.name, v_variant.label, v_variant.price_cents, v_qty
      from public.products p where p.id = v_variant.product_id and p.is_published;
    if not found then raise exception 'unpublished'; end if;

    v_subtotal := v_subtotal + v_variant.price_cents * v_qty;
  end loop;

  update public.orders set subtotal_cents = v_subtotal, total_cents = v_subtotal + p_shipping_cents
    where id = v_order.id returning * into v_order;
  return v_order;
end $$;

-- Vapauttaa keskeneräisen tilauksen saldon. Palauttaa varianttien id:t.
create or replace function public.release_order(p_order_id uuid)
returns setof uuid language plpgsql security definer set search_path = '' as $$
begin
  if not private.can_manage() then raise exception 'forbidden'; end if;
  update public.orders set status = 'cancelled' where id = p_order_id and status = 'pending';
  if not found then return; end if;
  return query
    update public.variants v set stock = v.stock + oi.quantity
    from public.order_items oi where oi.order_id = p_order_id and oi.variant_id = v.id
    returning v.id;
end $$;

-- Vapauttaa yli 45 min vanhat maksamattomat tilaukset.
create or replace function public.release_stale_orders()
returns setof uuid language plpgsql security definer set search_path = '' as $$
declare r record;
begin
  if not private.can_manage() then raise exception 'forbidden'; end if;
  for r in select id from public.orders where status = 'pending' and created_at < now() - interval '45 minutes' loop
    return query select * from public.release_order(r.id);
  end loop;
end $$;

-- Merkitsee tilauksen maksetuksi (idempotentti). Jos tilaus oli jo vapautettu, varataan saldo uudelleen.
create or replace function public.mark_order_paid(p_stamp text, p_transaction_id text, p_provider text)
returns public.orders language plpgsql security definer set search_path = '' as $$
declare v_order public.orders; v_short boolean := false;
begin
  if not private.is_server() then raise exception 'forbidden'; end if;
  select * into v_order from public.orders where stamp = p_stamp for update;
  if not found then raise exception 'not_found'; end if;
  if v_order.status in ('paid','shipped','refunded') then return v_order; end if;

  if v_order.status = 'cancelled' then
    select exists (select 1 from public.order_items oi join public.variants v on v.id = oi.variant_id
                   where oi.order_id = v_order.id and v.stock < oi.quantity) into v_short;
    update public.variants v set stock = greatest(v.stock - oi.quantity, 0)
      from public.order_items oi where oi.order_id = v_order.id and oi.variant_id = v.id;
  end if;

  update public.orders set status = 'paid', paid_at = now(), paytrail_transaction_id = p_transaction_id,
    payment_provider = p_provider, needs_attention = v_short
    where id = v_order.id returning * into v_order;
  return v_order;
end $$;

revoke execute on function public.create_order(jsonb, jsonb, text, int, text) from public;
revoke execute on function public.release_order(uuid) from public;
revoke execute on function public.release_stale_orders() from public;
revoke execute on function public.mark_order_paid(text, text, text) from public;
grant execute on function public.create_order(jsonb, jsonb, text, int, text) to anon, authenticated;
grant execute on function public.release_order(uuid) to anon, authenticated;
grant execute on function public.release_stale_orders() to anon, authenticated;
grant execute on function public.mark_order_paid(text, text, text) to anon, authenticated;

-- ───────────── Kuvat ─────────────
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('product-images', 'product-images', true, 8388608, array['image/jpeg','image/png','image/webp','image/avif'])
on conflict (id) do nothing;

create policy "admins upload images" on storage.objects for insert to authenticated
  with check (bucket_id = 'product-images' and (select private.is_admin()));
create policy "admins update images" on storage.objects for update to authenticated
  using (bucket_id = 'product-images' and (select private.is_admin()));
create policy "admins delete images" on storage.objects for delete to authenticated
  using (bucket_id = 'product-images' and (select private.is_admin()));
