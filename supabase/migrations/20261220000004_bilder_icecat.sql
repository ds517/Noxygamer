-- Noxygamer: bildelagring for admin-opplasting og felt for Icecat (offisielle produktbilder og spesifikasjoner).
-- Trygg å kjøre flere ganger.

alter table public.products add column if not exists gallery text[] not null default '{}';
alter table public.products add column if not exists summary text;
alter table public.products add column if not exists icecat_id int;
alter table public.products add column if not exists icecat_checked_at timestamptz;
alter table public.products add column if not exists image_source text;
do $$ begin
  alter table public.products add constraint products_image_source_chk check (image_source in ('feed','icecat','manual'));
exception when duplicate_object then null; end $$;
create index if not exists products_icecat_todo on public.products (created_at) where icecat_checked_at is null;

-- Visningen må lages på nytt for å få med de nye kolonnene.
drop view if exists public.product_list;
create view public.product_list with (security_invoker = true) as
select p.*,
  (select min(o.price_ore) from public.offers o where o.product_id = p.id and o.updated_at > now() - interval '3 days') as min_price_ore,
  (select h.min_price_ore from public.price_history h where h.product_id = p.id and h.day <= current_date - 28 order by h.day desc limit 1) as prev_price_ore
from public.products p;
grant select on public.product_list to anon, authenticated;
grant all on public.product_list to service_role;

-- Offentlig bøtte for bilder lastet opp i admin. Bare serveren (service_role) kan skrive.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('bilder', 'bilder', true, 5242880, array['image/jpeg','image/png','image/webp','image/gif'])
on conflict (id) do update set public = true, file_size_limit = excluded.file_size_limit, allowed_mime_types = excluded.allowed_mime_types;
