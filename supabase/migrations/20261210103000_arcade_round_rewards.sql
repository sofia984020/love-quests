create table public.lq_arcade_rewards (
  player_id uuid not null references auth.users(id) on delete cascade,
  round_id uuid not null,
  earned_on date not null,
  coins integer not null check (coins in (0, 10)),
  primary key (player_id, round_id)
);
create index lq_arcade_rewards_daily
  on public.lq_arcade_rewards (player_id, earned_on);
alter table public.lq_arcade_rewards enable row level security;
revoke all on public.lq_arcade_rewards from public, anon, authenticated;

create function public.lq_finish_arcade_round(
  game_name text,
  round_score integer,
  round_key uuid,
  partner_address text
)
returns integer
language plpgsql
security definer
set search_path = ''
as $$
declare
  player uuid := auth.uid();
  recipient text := lower(trim(partner_address));
  today date := (now() at time zone 'Africa/Casablanca')::date;
  award integer;
begin
  if player is null or not exists (
    select 1 from public.lq_game_players where player_id = player
  ) then
    raise exception 'This game is reserved for approved players';
  end if;
  if not exists (
    select 1 from auth.users u join public.lq_game_players g on g.player_id = u.id
    where u.id <> player and lower(u.email) = recipient
  ) then
    raise exception 'Link your partner to save arcade rewards';
  end if;
  if game_name is null or game_name not in (
    'Kiss Attack', 'Tic-Tac-Love', 'Know Your Partner', 'Mind Reader',
    'Love Rush', 'Who’s More Likely To?', 'Penalty Showdown', 'The Doll vs The Don'
  ) or round_score is null or round_score not between 0 and 1000000 or round_key is null then
    raise exception 'Invalid arcade result';
  end if;

  -- Serialize rewards for this player so retries and simultaneous rounds cannot overpay.
  perform pg_advisory_xact_lock(hashtextextended(player::text, 119));

  select coins into award from public.lq_arcade_rewards
  where player_id = player and round_id = round_key;
  if found then return award; end if;

  select case when coalesce(sum(coins), 0) < 100 then 10 else 0 end into award
  from public.lq_arcade_rewards where player_id = player and earned_on = today;

  insert into public.arcade_scores (player_id, partner_email, game, score)
  values (player, recipient, game_name, round_score);
  insert into public.lq_arcade_rewards (player_id, round_id, earned_on, coins)
  values (player, round_key, today, award);

  if award > 0 then
    insert into public.lq_inventory as inventory (player_id, partner_email, state)
    values (player, recipient, jsonb_build_object('coins', 250 + award))
    on conflict (player_id, partner_email) do update
    set state = jsonb_set(inventory.state, '{coins}',
      to_jsonb(case when inventory.state->>'coins' ~ '^[0-9]{1,15}$'
        then (inventory.state->>'coins')::bigint + award else 250 + award end));
  end if;
  return award;
end;
$$;
revoke all on function public.lq_finish_arcade_round(text,integer,uuid,text) from public, anon;
grant execute on function public.lq_finish_arcade_round(text,integer,uuid,text) to authenticated;
