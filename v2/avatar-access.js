const url = 'https://foucfuntyhdhijsadjgj.supabase.co';
const publishableKey = 'sb_publishable_kSxRAqQXPQHjzogMxY9ylA_6LLj4_sb';
const names = ['sofia', 'ismail'];
const bucket = 'lq-v2-avatars';

async function storageClient(db) {
  if (!db && ['localhost', '127.0.0.1', '[::1]'].includes(location.hostname)) return null;
  if (!db) {
    const { createClient } = await import('https://esm.sh/@supabase/supabase-js@2');
    db = createClient(url, publishableKey);
  }
  const { data, error } = await db.auth.getUser();
  if (error || !data.user) throw new Error('Sign in to LoveQuests to load the private models.');
  return db.storage.from(bucket);
}

const pathFor = name => `v2/assets/${name}.glb`;
const localUrl = name => new URL(`./assets/${name}.glb`, import.meta.url).href;

export async function avatarUrls(db) {
  const storage = await storageClient(db);
  if (!storage) return names.map(localUrl);
  const paths = names.map(pathFor);
  const { data, error } = await storage.createSignedUrls(paths, 180);
  const urls = paths.map(path => data?.find(file => file.path === path)?.signedUrl);
  if (error || urls.some(url => !url)) throw new Error('The private character models are unavailable for this account.');
  return urls;
}

export async function catUrl(db) {
  const storage = await storageClient(db);
  if (!storage) return localUrl('persian_cat');
  const { data, error } = await storage.createSignedUrl(pathFor('persian_cat'), 180);
  if (error || !data?.signedUrl) throw new Error('The private Persian cat model is unavailable.');
  return data.signedUrl;
}
