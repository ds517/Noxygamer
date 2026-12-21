-- Prishistorikk for spillkoder, så vi kan vise ekte prisfall (ikke butikkenes egne «før»-priser).
create table if not exists public.game_offer_prices (
  merchant_id text not null,
  external_id text not null,
  day date not null default current_date,
  price_ore int not null check (price_ore > 0),
  primary key (merchant_id, external_id, day),
  foreign key (merchant_id, external_id) references public.game_offers(merchant_id, external_id) on delete cascade
);
alter table public.game_offer_prices enable row level security;
do $$ begin
  create policy "les spillpriser" on public.game_offer_prices for select using (true);
exception when duplicate_object then null; end $$;
grant select on public.game_offer_prices to anon, authenticated;
grant all on public.game_offer_prices to service_role;

-- Spilltilbud: dagens pris er minst 8 % under høyeste pris vi har målt siste 30 dager.
create or replace view public.game_deals with (security_invoker = false) as
select o.merchant_id, o.external_id, o.game_id, o.title, o.platform, o.edition, o.price_ore, o.currency, o.url, o.image_url, h.max_ore,
       round(100.0 * (o.price_ore - h.max_ore) / h.max_ore)::int as pct
from public.game_offers o
join (select merchant_id, external_id, max(price_ore) as max_ore
      from public.game_offer_prices where day >= current_date - 30 group by merchant_id, external_id) h
  using (merchant_id, external_id)
where o.price_ore <= h.max_ore * 0.92;
grant select on public.game_deals to anon, authenticated;
