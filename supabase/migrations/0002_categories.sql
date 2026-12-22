-- Kategoriat, tuotteiden järjestys, laatuluokat 5A/4A · 3A · 2A/1A ja tuotekohtaiset saatavuusilmoitukset

-- ───────────── Laatuluokat ─────────────
-- mint = 5A/4A, good = 3A, practice = 2A/1A
update public.products set grade = 'mint' where grade = 'near_mint';
alter table public.products drop constraint products_grade_check;
alter table public.products add constraint products_grade_check check (grade in ('mint','good','practice'));

-- ───────────── Kategoriat ─────────────
create table public.categories (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  name text not null,
  is_all boolean not null default false,       -- "Kaikki golfpallot": sisältää aina kaikki tuotteet
  is_visible boolean not null default true,
  sort_mode text not null default 'auto' check (sort_mode in ('auto','manual')),
  sort_order int not null default 0,
  created_at timestamptz not null default now()
);
create unique index categories_one_all on public.categories (is_all) where is_all;

create table public.product_categories (
  product_id uuid not null references public.products(id) on delete cascade,
  category_id uuid not null references public.categories(id) on delete cascade,
  position int,                                -- käsin raahattu paikka; null = ei asetettu
  primary key (category_id, product_id)
);
create index on public.product_categories (product_id);

alter table public.categories enable row level security;
alter table public.product_categories enable row level security;

create policy "read categories" on public.categories for select to anon, authenticated
  using (is_visible or (select private.can_manage()));
create policy "insert categories" on public.categories for insert to anon, authenticated with check ((select private.can_manage()));
create policy "update categories" on public.categories for update to anon, authenticated using ((select private.can_manage())) with check ((select private.can_manage()));
create policy "delete categories" on public.categories for delete to anon, authenticated using ((select private.can_manage()) and not is_all);

create policy "read product categories" on public.product_categories for select to anon, authenticated using (true);
create policy "insert product categories" on public.product_categories for insert to anon, authenticated with check ((select private.can_manage()));
create policy "update product categories" on public.product_categories for update to anon, authenticated using ((select private.can_manage())) with check ((select private.can_manage()));
create policy "delete product categories" on public.product_categories for delete to anon, authenticated using ((select private.can_manage()));

grant select, insert, update, delete on public.categories, public.product_categories to anon, authenticated;

-- Tallentaa raahatun järjestyksen yhdellä kertaa ja vaihtaa kategorian käsin järjestetyksi.
create or replace function public.set_category_order(p_category uuid, p_products uuid[])
returns void language plpgsql security invoker set search_path = '' as $$
begin
  if not private.can_manage() then raise exception 'forbidden'; end if;
  update public.product_categories set position = null where category_id = p_category;
  insert into public.product_categories (category_id, product_id, position)
    select p_category, u.id, u.ord::int from unnest(p_products) with ordinality as u(id, ord)
    on conflict (category_id, product_id) do update set position = excluded.position;
  update public.categories set sort_mode = 'manual' where id = p_category;
end $$;

create or replace function public.set_categories_order(p_categories uuid[])
returns void language plpgsql security invoker set search_path = '' as $$
begin
  if not private.can_manage() then raise exception 'forbidden'; end if;
  update public.categories c set sort_order = u.ord::int
    from unnest(p_categories) with ordinality as u(id, ord) where c.id = u.id;
end $$;

-- ───────────── Myydyimmät ─────────────
-- Myydyt pallot tuotteittain (maksetut ja lähetetyt tilaukset). Vain palvelimelle ja ylläpidolle.
create or replace function public.product_sales()
returns table (product_id uuid, balls bigint) language plpgsql stable security definer set search_path = '' as $$
begin
  if not private.can_manage() then raise exception 'forbidden'; end if;
  return query
    select oi.product_id, sum(oi.quantity * coalesce(v.pack_size, substring(oi.variant_label from '\d+')::int, 1))::bigint
    from public.order_items oi
    join public.orders o on o.id = oi.order_id and o.status in ('paid','shipped')
    left join public.variants v on v.id = oi.variant_id
    where oi.product_id is not null
    group by oi.product_id;
end $$;

revoke execute on function public.set_category_order(uuid, uuid[]) from public;
revoke execute on function public.set_categories_order(uuid[]) from public;
revoke execute on function public.product_sales() from public;
grant execute on function public.set_category_order(uuid, uuid[]) to authenticated;
grant execute on function public.set_categories_order(uuid[]) to authenticated;
grant execute on function public.product_sales() to anon, authenticated;

-- ───────────── Saatavuusilmoitukset ─────────────
-- variant_id null = asiakas haluaa tiedon, kun mitä tahansa kokoa on saatavilla.
alter table public.restock_subscriptions alter column variant_id drop not null;
create unique index restock_unique_open_any on public.restock_subscriptions (product_id, lower(email))
  where notified_at is null and variant_id is null;

-- ───────────── Hinnoittelematonta ei voi ostaa ─────────────
create or replace function private.require_price() returns trigger language plpgsql set search_path = '' as $$
begin
  if new.unit_price_cents <= 0 then raise exception 'unpriced'; end if;
  return new;
end $$;
create trigger order_items_require_price before insert on public.order_items
  for each row execute function private.require_price();
