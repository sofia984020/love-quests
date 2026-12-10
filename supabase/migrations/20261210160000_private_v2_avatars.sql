-- Staging migration. Upload the two originals through an administrator session.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('lq-v2-avatars', 'lq-v2-avatars', false, 20000000, array['model/gltf-binary']);

create policy "LoveQuests players can download their v2 avatars"
  on storage.objects for select to authenticated
  using (
    bucket_id = 'lq-v2-avatars'
    and name in ('v2/assets/sofia.glb', 'v2/assets/ismail.glb')
    and (select public.lq_is_game_player())
  );

create policy "Restrict v2 avatar access to approved players"
  on storage.objects as restrictive for select to public
  using (
    bucket_id <> 'lq-v2-avatars'
    or (case when (select auth.role()) = 'authenticated'
        then (select public.lq_is_game_player()) else false end)
  );
