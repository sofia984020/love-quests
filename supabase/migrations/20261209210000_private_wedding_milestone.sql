create table public.lq_wedding_milestones (
  player_id uuid primary key references auth.users(id) on delete cascade,
  married_on date not null
);

alter table public.lq_wedding_milestones enable row level security;
revoke all on public.lq_wedding_milestones from public, anon, authenticated;
grant select on public.lq_wedding_milestones to authenticated;

create policy "Players read their own wedding milestone"
  on public.lq_wedding_milestones for select to authenticated
  using ((select auth.uid()) = player_id);
