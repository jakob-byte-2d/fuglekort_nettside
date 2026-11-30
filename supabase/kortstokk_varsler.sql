-- Varsellista på fuglekort.no: «Gi meg beskjed når kortstokken kommer».
-- Kjøres i Supabase: SQL Editor → lim inn hele fila → Run. Trygg å kjøre på nytt.
--
-- Nettsiden (publishable key, rollen anon) kan bare legge inn påmeldinger. E-postadressene kan ikke
-- leses fra nettsiden. Du ser dem i Table Editor → kortstokk_varsler, eller i visningen varsler_per_kortstokk.
--
-- Når en kortstokk kommer: send én e-post til alle som venter på den, sett «sendt» til tidspunktet,
-- og slett radene etterpå (personvernerklæringen lover det). Slett også påmeldinger som er eldre enn
-- 24 måneder for kortstokker som ikke er kommet.

create table if not exists public.kortstokk_varsler (
  id         uuid primary key default gen_random_uuid(),
  opprettet  timestamptz not null default now(),
  epost      text not null check (char_length(epost) <= 254 and epost ~* '^[^@\s]+@[^@\s]+\.[^@\s]+$'),
  kortstokk  text not null check (kortstokk ~ '^[a-z0-9-]{2,40}$'),   -- slug fra kortstokker.json, f.eks. sjofugler
  samtykke   boolean not null check (samtykke),
  sendt      timestamptz                                             -- når e-posten om kortstokken ble sendt
);

comment on table public.kortstokk_varsler is
  'Varsellista på fuglekort.no. Én e-post når kortstokken kommer, så slettes raden. Slett rader eldre enn 24 måneder.';

-- Én påmelding per e-post og kortstokk
create unique index if not exists kortstokk_varsler_unik
  on public.kortstokk_varsler (lower(epost), kortstokk);

-- Tilgang: nettsiden får bare legge inn de tre feltene skjemaet sender
alter table public.kortstokk_varsler enable row level security;
revoke all on public.kortstokk_varsler from anon, authenticated;
grant insert (epost, kortstokk, samtykke) on public.kortstokk_varsler to anon, authenticated;

drop policy if exists "Alle kan be om varsel" on public.kortstokk_varsler;
create policy "Alle kan be om varsel" on public.kortstokk_varsler
  for insert to anon, authenticated
  with check (sendt is null);

-- Små bokstaver i e-post, og en sperre mot at noen fyller lista med søppel
create or replace function public.kortstokk_varsel_inn()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  new.epost := lower(btrim(new.epost));
  if (select count(*) from public.kortstokk_varsler where opprettet > now() - interval '10 minutes') >= 60 then
    raise exception 'For mange påmeldinger akkurat nå. Prøv igjen litt senere.' using errcode = 'P0001';
  end if;
  return new;
end;
$$;

drop trigger if exists kortstokk_varsel_inn on public.kortstokk_varsler;
create trigger kortstokk_varsel_inn
  before insert on public.kortstokk_varsler
  for each row execute function public.kortstokk_varsel_inn();

revoke all on function public.kortstokk_varsel_inn() from public, anon, authenticated;

-- Oversikt til deg selv: hvor mange som venter på hver kortstokk. Kan ikke leses fra nettsiden.
drop view if exists public.varsler_per_kortstokk;
create view public.varsler_per_kortstokk
with (security_invoker = true)
as
select kortstokk, count(*) filter (where sendt is null) as venter, min(opprettet) as forste, max(opprettet) as siste
from public.kortstokk_varsler
group by kortstokk
order by venter desc;

revoke all on public.varsler_per_kortstokk from anon, authenticated;
