import { createClient } from '@aws-amplifygen3/backend-client-js';

const backend = __BACKEND_URL__ && __BACKEND_KEY__ ? createClient(__BACKEND_URL__, __BACKEND_KEY__) : null;

export const enabled = Boolean(backend);

export async function currentUser() {
  if (!backend) return null;
  const { data } = await backend.auth.getSession();
  return data?.session?.user ?? null;
}

export async function signIn(mode, email, password) {
  const call = mode === 'signup' ? backend.auth.signUp.email : backend.auth.signIn.email;
  const { error } = await call({ email, password });
  if (error) throw new Error(error.message || "Can't reach the server.");
}

export const signOut = () => backend.auth.signOut();

export async function pull() {
  const { data, error } = await backend.from('progress').select('data').maybeSingle();
  if (error) throw new Error(error.message);
  return data?.data ?? {};
}

export async function push(progress) {
  const user = await currentUser();
  if (!user) return;
  const { error } = await backend.from('progress')
    .upsert({ owner_id: user.id, data: progress, updated_at: new Date().toISOString() }, { onConflict: 'owner_id' });
  if (error) console.warn('Progress not synced:', error.message);
}
