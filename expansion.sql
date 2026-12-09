-- Run after upgrade.sql and live.sql. No existing data is deleted.
create table if not exists public.lq_inventory(player_id uuid references auth.users(id) on delete cascade, partner_email text not null, state jsonb not null default '{}'::jsonb, primary key(player_id,partner_email));
alter table public.lq_inventory enable row level security;
grant select,insert,update on public.lq_inventory to authenticated;
create policy lq_inventory_read on public.lq_inventory for select to authenticated using(player_id=auth.uid() or partner_email=lower(auth.jwt()->>'email'));
create policy lq_inventory_insert on public.lq_inventory for insert to authenticated with check(player_id=auth.uid());
create policy lq_inventory_update on public.lq_inventory for update to authenticated using(player_id=auth.uid()) with check(player_id=auth.uid());
create table if not exists public.lq_custom_cards(id uuid primary key default gen_random_uuid(), creator uuid not null references auth.users(id), recipient text not null, body text not null check(length(body) between 1 and 300));
alter table public.lq_custom_cards enable row level security;
grant select,insert on public.lq_custom_cards to authenticated;
create policy lq_cards_read on public.lq_custom_cards for select to authenticated using(creator=auth.uid() or recipient=lower(auth.jwt()->>'email'));
create policy lq_cards_insert on public.lq_custom_cards for insert to authenticated with check(creator=auth.uid());
