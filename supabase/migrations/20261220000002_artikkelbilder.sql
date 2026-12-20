-- Egne hovedbilder for artikler (pressebilder o.l.). Uten bilde brukes cover/skjermbilde fra spill i saken.
alter table public.articles add column if not exists image_url text;
alter table public.articles add column if not exists image_credit text;
