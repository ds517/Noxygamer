-- Noxygamer: katalog, priser, spill, redaksjonelt innhold og brukerdata.
-- Beløp lagres som heltall i øre. Alle tabeller har radnivåsikkerhet (RLS).
-- Skriving til katalogen skjer bare fra serveren med service_role-nøkkelen (synkjobber og admin).

create extension if not exists pg_trgm;

-- Kategorier ---------------------------------------------------------------
create table public.categories (
  id text primary key,                      -- slug, f.eks. 'skjermkort'
  name text not null,
  grp text not null check (grp in ('PC','Konsoll','Tilbehør')),
  icon text not null,
  description text not null default '',
  specs jsonb not null default '[]',        -- [[nøkkel, etikett, enhet, retning], ...]
  sort int not null default 0
);

-- Produkter ----------------------------------------------------------------
create table public.products (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  name text not null,
  brand text not null,
  category_id text not null references public.categories(id),
  specs jsonb not null default '{}',
  pros text[] not null default '{}',
  cons text[] not null default '{}',
  image_url text,
  ean text,                                 -- strekkode, brukes til å matche feed-varer
  mpn text,                                 -- produsentens varenummer
  active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create unique index products_ean_key on public.products (ean) where ean is not null;
create index products_category_idx on public.products (category_id);
create index products_name_trgm on public.products using gin (name gin_trgm_ops);

-- Butikker og tilbud ---------------------------------------------------------
create table public.merchants (
  id text primary key,                      -- f.eks. 'komplett'
  name text not null,
  network text not null check (network in ('adtraction','awin','direct')),
  feed_url text,                            -- settes i admin; inneholder ingen hemmeligheter i klartekst
  active boolean not null default true
);

-- Rå varer fra feedene. Matches mot produkter via EAN/MPN, eller manuelt i admin.
create table public.feed_items (
  merchant_id text not null references public.merchants(id) on delete cascade,
  external_id text not null,
  name text not null,
  brand text,
  ean text,
  mpn text,
  category_text text,
  price_ore int not null check (price_ore > 0),
  url text not null,
  image_url text,
  stock text,
  product_id uuid references public.products(id) on delete set null,
  seen_at timestamptz not null default now(),
  primary key (merchant_id, external_id)
);
create index feed_items_ean_idx on public.feed_items (ean);
create index feed_items_unmatched_idx on public.feed_items (merchant_id) where product_id is null;

create table public.offers (
  product_id uuid not null references public.products(id) on delete cascade,
  merchant_id text not null references public.merchants(id) on delete cascade,
  price_ore int not null check (price_ore > 0),
  url text not null,
  stock text,
  updated_at timestamptz not null default now(),
  primary key (product_id, merchant_id)
);

-- Laveste pris per dag. Grunnlaget for prisutvikling og ekte tilbud.
create table public.price_history (
  product_id uuid not null references public.products(id) on delete cascade,
  day date not null,
  min_price_ore int not null,
  primary key (product_id, day)
);

-- Produkter med laveste pris nå og for ca. 30 dager siden.
create view public.product_list with (security_invoker = true) as
select p.*,
  (select min(o.price_ore) from public.offers o where o.product_id = p.id and o.updated_at > now() - interval '3 days') as min_price_ore,
  (select h.min_price_ore from public.price_history h where h.product_id = p.id and h.day <= current_date - 28 order by h.day desc limit 1) as prev_price_ore
from public.products p;

-- Spill ----------------------------------------------------------------------
create table public.games (
  id uuid primary key default gen_random_uuid(),
  igdb_id int unique,
  slug text not null unique,
  name text not null,
  developer text,
  publisher text,
  release_date date,
  year int,
  platforms text[] not null default '{}',
  genres text[] not null default '{}',
  multiplayer boolean not null default false,
  free_to_play boolean not null default false,
  pegi text,
  price_ore int,
  description text,
  cover_url text,
  screenshots text[] not null default '{}',
  updated_at timestamptz not null default now()
);
create index games_release_idx on public.games (release_date);
create index games_name_trgm on public.games using gin (name gin_trgm_ops);

-- Redaksjonelt ---------------------------------------------------------------
create table public.articles (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  category text not null,
  title text not null,
  lead text not null,
  body jsonb not null default '[]',         -- [[mellomtittel, tekst], ...]
  hue text not null default 'navy' check (hue in ('red','navy','blue')),
  reading_min int not null default 3,
  status text not null default 'draft' check (status in ('draft','review','scheduled','published')),
  publish_at timestamptz,
  related_products uuid[] not null default '{}',
  related_games uuid[] not null default '{}',
  sources jsonb not null default '[]',      -- [{"title": ..., "url": ...}] – påkrevd før publisering
  seo_title text,
  seo_description text,
  author text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint published_needs_sources check (status <> 'published' or jsonb_array_length(sources) > 0 or category = 'Guide')
);

create table public.quizzes (
  id text primary key,
  title text not null,
  description text not null,
  kind text not null check (kind in ('match','score')),
  definition jsonb not null,                -- {"q": [...], "res": {...}}
  active boolean not null default true
);

-- Avstemninger ---------------------------------------------------------------
create table public.polls (
  id text primary key,
  category text not null,
  question text not null,
  options text[] not null,
  ends_at date not null,
  active boolean not null default true
);
create table public.poll_votes (
  poll_id text not null references public.polls(id) on delete cascade,
  voter text not null,                      -- bruker-id eller hash av anonym nøkkel (aldri IP i klartekst)
  option int not null,
  created_at timestamptz not null default now(),
  primary key (poll_id, voter)
);
create view public.poll_results with (security_invoker = false) as
select p.id, p.category, p.question, p.options, p.ends_at, p.active,
  array(select coalesce((select count(*) from public.poll_votes v where v.poll_id = p.id and v.option = i - 1), 0)::int
        from generate_subscripts(p.options, 1) as i order by i) as votes
from public.polls p;

-- Brukerdata (fase 4: innlogging) --------------------------------------------
create table public.favorites (
  user_id uuid not null references auth.users(id) on delete cascade,
  kind text not null check (kind in ('product','game','article')),
  item_id text not null,
  created_at timestamptz not null default now(),
  primary key (user_id, kind, item_id)
);
create table public.price_alerts (
  user_id uuid not null references auth.users(id) on delete cascade,
  product_id uuid not null references public.products(id) on delete cascade,
  target_ore int not null check (target_ore > 0),
  notified_at timestamptz,
  created_at timestamptz not null default now(),
  primary key (user_id, product_id)
);
create table public.reviews (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  item_kind text not null check (item_kind in ('product','game')),
  item_id text not null,
  perf int not null check (perf between 1 and 10),
  build int not null check (build between 1 and 10),
  value int not null check (value between 1 and 10),
  feat int not null check (feat between 1 and 10),
  ux int not null check (ux between 1 and 10),
  pros text, cons text,
  status text not null default 'pending' check (status in ('pending','approved','rejected')),
  created_at timestamptz not null default now(),
  unique (user_id, item_kind, item_id)
);

-- Sikkerhet ------------------------------------------------------------------
alter table public.categories enable row level security;
alter table public.products enable row level security;
alter table public.merchants enable row level security;
alter table public.feed_items enable row level security;
alter table public.offers enable row level security;
alter table public.price_history enable row level security;
alter table public.games enable row level security;
alter table public.articles enable row level security;
alter table public.quizzes enable row level security;
alter table public.polls enable row level security;
alter table public.poll_votes enable row level security;
alter table public.favorites enable row level security;
alter table public.price_alerts enable row level security;
alter table public.reviews enable row level security;

-- Offentlig lesing av katalogen.
create policy "les kategorier" on public.categories for select using (true);
create policy "les aktive produkter" on public.products for select using (active);
create policy "les butikker" on public.merchants for select using (active);
create policy "les tilbud" on public.offers for select using (true);
create policy "les prishistorikk" on public.price_history for select using (true);
create policy "les spill" on public.games for select using (true);
create policy "les publiserte artikler" on public.articles for select using (status = 'published' and publish_at <= now());
create policy "les aktive quizer" on public.quizzes for select using (active);
create policy "les avstemninger" on public.polls for select using (true);
-- feed_items og poll_votes har ingen offentlig policy: bare serveren leser og skriver.

-- Egen data for innloggede brukere.
create policy "egne favoritter" on public.favorites for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "egne prisvarsler" on public.price_alerts for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "les godkjente vurderinger" on public.reviews for select using (status = 'approved' or auth.uid() = user_id);
create policy "skriv egne vurderinger" on public.reviews for insert with check (auth.uid() = user_id and status = 'pending');
create policy "slett egne vurderinger" on public.reviews for delete using (auth.uid() = user_id);

-- Stemmegivning via funksjon: én stemme per velger og avstemning, bare mens den er åpen.
create function public.vote(p_poll text, p_option int, p_voter text) returns void
language plpgsql security definer set search_path = public as $$
begin
  if not exists (select 1 from polls where id = p_poll and active and ends_at >= current_date and p_option between 0 and array_length(options, 1) - 1) then
    raise exception 'Avstemningen er stengt eller valget er ugyldig';
  end if;
  insert into poll_votes (poll_id, voter, option) values (p_poll, p_voter, p_option)
  on conflict (poll_id, voter) do update set option = excluded.option, created_at = now();
end $$;
revoke all on function public.vote(text, int, text) from public, anon, authenticated;
-- Kalles fra serveren (API-rute med spam-vern) med service_role.

-- Oppdater laveste pris per dag etter at tilbud er synkronisert.
create function public.record_price_history() returns int
language sql security definer set search_path = public as $$
  with m as (
    select product_id, min(price_ore) as p from offers where updated_at > now() - interval '3 days' group by product_id
  ), ins as (
    insert into price_history (product_id, day, min_price_ore)
    select product_id, current_date, p from m
    on conflict (product_id, day) do update set min_price_ore = least(price_history.min_price_ore, excluded.min_price_ore)
    returning 1
  ) select count(*)::int from ins;
$$;
revoke all on function public.record_price_history() from public, anon, authenticated;
