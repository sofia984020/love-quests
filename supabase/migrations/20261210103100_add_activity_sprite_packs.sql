alter table public.lq_outfit_art
  drop constraint lq_outfit_art_pack_check;
alter table public.lq_outfit_art
  add constraint lq_outfit_art_pack_check
  check (pack in ('signature', 'sofia-pair', 'ismail-pair', 'sofia-motion', 'ismail-motion'));
