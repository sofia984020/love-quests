alter table public.lq_inventory
  add column revision integer not null default 0;

create function public.lq_advance_inventory_revision()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if tg_op = 'INSERT' then
    new.revision := 0;
  else
    new.revision := old.revision + 1;
  end if;
  return new;
end;
$$;

create trigger lq_inventory_revision
before insert or update on public.lq_inventory
for each row execute function public.lq_advance_inventory_revision();
