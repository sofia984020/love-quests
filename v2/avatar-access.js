const url = 'https://foucfuntyhdhijsadjgj.supabase.co';
const publishableKey = 'sb_publishable_kSxRAqQXPQHjzogMxY9ylA_6LLj4_sb';
const characters = ['sofia', 'ismail'];

export async function avatarUrls() {
  // Local development uses the supplied GLBs outside source control.
  if (['localhost', '127.0.0.1', '[::1]'].includes(location.hostname)) {
    return characters.map(name => new URL(`./assets/${name}.glb`, import.meta.url).href);
  }

  const { createClient } = await import('https://esm.sh/@supabase/supabase-js@2');
  const db = createClient(url, publishableKey);
  const { data, error } = await db.auth.getUser();
  if (error || !data.user) throw new Error('Sign in to LoveQuests before opening the 3D home.');

  const paths = characters.map(name => `v2/assets/${name}.glb`);
  const { data: files, error: storageError } = await db.storage
    .from('lq-v2-avatars').createSignedUrls(paths, 120);
  if (storageError || files?.length !== paths.length || files.some(file => !file.signedUrl)) {
    throw new Error('The private character models are unavailable for this account.');
  }
  return paths.map(path => files.find(file => file.path === path).signedUrl);
}

export async function catUrl(){if(['localhost','127.0.0.1','[::1]'].includes(location.hostname))return new URL('./assets/persian_cat.glb', import.meta.url).href;const {createClient}=await import('https://esm.sh/@supabase/supabase-js@2');const db=createClient(url,publishableKey);const {data,error}=await db.storage.from('lq-v2-avatars').createSignedUrl('v2/assets/persian_cat.glb',120);if(error)throw error;return data.signedUrl;}
