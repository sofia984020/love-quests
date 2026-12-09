create table if not exists public.lq_sim_state (player_id uuid primary key references auth.users(id) on delete cascade, state jsonb not null default '{}'::jsonb);
alter table public.lq_sim_state enable row level security;
grant select,insert,update on public.lq_sim_state to authenticated;
create policy "simulation own state" on public.lq_sim_state for all to authenticated using (player_id=auth.uid()) with check (player_id=auth.uid());
