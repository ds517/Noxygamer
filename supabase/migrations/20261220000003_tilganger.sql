-- Tilganger for Supabase Data API. Nyere prosjekter gir ikke tabelltilgang automatisk.
-- Radnivåsikkerhet (RLS) bestemmer fortsatt hvilke rader hver rolle ser.
-- Inkluderer også artikkelbilder (trygt å kjøre flere ganger).

alter table public.articles add column if not exists image_url text;
alter table public.articles add column if not exists image_credit text;

grant usage on schema public to anon, authenticated, service_role;

-- Offentlig lesing av katalogen
grant select on public.categories, public.products, public.merchants, public.offers, public.price_history,
  public.games, public.articles, public.quizzes, public.polls, public.product_list, public.poll_results
  to anon, authenticated;

-- Innloggede brukeres egne data (fase 4)
grant select, insert, update, delete on public.favorites, public.price_alerts to authenticated;
grant select, insert, delete on public.reviews to authenticated;

-- Serveren (synkjobber og admin)
grant all on all tables in schema public to service_role;
grant usage, select on all sequences in schema public to service_role;
grant execute on function public.vote(text, int, text) to service_role;
grant execute on function public.record_price_history() to service_role;
