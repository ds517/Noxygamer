-- Noxygamer: spillbutikker (f.eks. PlayNox) og skjuling av feed-adresser.
-- Trygg å kjøre flere ganger.

-- Feed-adresser kan inneholde API-nøkler fra Awin/Adtraction. De skal aldri kunne leses fra nettleseren.
alter table public.merchants add column if not exists kind text not null default 'hardware';
alter table public.merchants add column if not exists currency text not null default 'NOK';
do $$ begin
  alter table public.merchants add constraint merchants_kind_chk check (kind in ('hardware','games'));
exception when duplicate_object then null; end $$;
revoke select on public.merchants from anon, authenticated;
grant select (id, name, network, active, kind, currency) on public.merchants to anon, authenticated;
grant all on public.merchants to service_role;

-- Tilbud på spill (nøkler/digitale koder) fra spillbutikker, koblet til spill i databasen.
create table if not exists public.game_offers (
  merchant_id text not null references public.merchants(id) on delete cascade,
  external_id text not null,
  game_id uuid references public.games(id) on delete set null,
  title text not null,
  platform text,
  edition boolean not null default false, -- true = deluxe/gold/DLC o.l. (vises, men ikke som «fra»-pris)
  price_ore int not null check (price_ore > 0),
  currency text not null default 'NOK',
  url text not null,
  image_url text,
  updated_at timestamptz not null default now(),
  primary key (merchant_id, external_id)
);
create index if not exists game_offers_game on public.game_offers (game_id) where game_id is not null;
alter table public.game_offers enable row level security;
do $$ begin
  create policy "les spilltilbud" on public.game_offers for select using (true);
exception when duplicate_object then null; end $$;
grant select on public.game_offers to anon, authenticated;
grant all on public.game_offers to service_role;
