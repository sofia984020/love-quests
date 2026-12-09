create table public.lq_game_players (
  player_id uuid primary key references auth.users(id) on delete cascade
);

do $$
begin
  if (select count(*) from public.lq_wedding_milestones) <> 2
     or (select count(*) from auth.users) <> 2 then
    raise exception 'The two existing Love Quests accounts could not be verified';
  end if;

  insert into public.lq_game_players (player_id)
  select player_id from public.lq_wedding_milestones;
end;
$$;

alter table public.lq_game_players enable row level security;
revoke all on public.lq_game_players from public, anon, authenticated;
grant select on public.lq_game_players to authenticated;

create policy "Approved players can check their membership"
  on public.lq_game_players for select to authenticated
  using ((select auth.uid()) = player_id);

create function public.lq_is_game_player()
returns boolean
language sql
stable
set search_path = ''
as $$
  select exists (
    select 1 from public.lq_game_players where player_id = (select auth.uid())
  );
$$;
revoke all on function public.lq_is_game_player() from public, anon;
grant execute on function public.lq_is_game_player() to authenticated;

do $$
declare
  name text;
begin
  foreach name in array array[
    'missions', 'push_subscriptions', 'love_actions', 'love_coupons',
    'love_photos', 'lq_sim_state', 'arcade_scores', 'secret_desires',
    'world_events', 'lq_inventory', 'lq_custom_cards', 'lq_wedding_milestones'
  ] loop
    execute format(
      'create policy "Approved Love Quests accounts only" on public.%I as restrictive for all to authenticated using ((select public.lq_is_game_player())) with check ((select public.lq_is_game_player()))',
      name
    );
  end loop;
end;
$$;

create policy "Approved Love Quests accounts only"
  on storage.objects as restrictive for all to authenticated
  using (bucket_id <> 'love-private' or (select public.lq_is_game_player()))
  with check (bucket_id <> 'love-private' or (select public.lq_is_game_player()));
