create table public.lq_character_art (
  pack text primary key check (pack in ('faces', 'sofia', 'ismail', 'poses')),
  webp text not null check (length(webp) between 100 and 650000)
);
alter table public.lq_character_art enable row level security;
revoke all on public.lq_character_art from public, anon, authenticated;
grant select on public.lq_character_art to authenticated;
create policy "Approved players can load character art"
  on public.lq_character_art for select to authenticated
  using ((select public.lq_is_game_player()));
