-- Defense in depth for private 3D avatar models.
-- The existing "Approved Love Quests accounts only" storage.objects ALL policy
-- permits broad writes to buckets other than love-private. These restrictive
-- policies ensure browser clients cannot insert, replace, or delete avatars
-- in lq-v2-avatars. Privileged dashboard/service administrators bypass RLS.
create policy "Block client avatar inserts"
  on storage.objects as restrictive for insert to public
  with check (bucket_id <> 'lq-v2-avatars');

create policy "Block client avatar updates"
  on storage.objects as restrictive for update to public
  using (bucket_id <> 'lq-v2-avatars')
  with check (bucket_id <> 'lq-v2-avatars');

create policy "Block client avatar deletes"
  on storage.objects as restrictive for delete to public
  using (bucket_id <> 'lq-v2-avatars');
