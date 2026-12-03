'use server';

import { redirect } from 'next/navigation';
import { createClient } from '@/utils/supabase/server';

export async function signIn(_state: string, form: FormData) {
  const email = form.get('email');
  const password = form.get('password');
  if (typeof email !== 'string' || typeof password !== 'string' ||
      !email.trim() || email.length > 254 || password.length < 1 || password.length > 256) {
    return 'Enter a valid email and password.';
  }
  if (!process.env.NEXT_PUBLIC_SUPABASE_URL || !process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY) {
    return 'Administrator sign-in is temporarily unavailable.';
  }
  try {
    const client = await createClient();
    const { error } = await client.auth.signInWithPassword({ email: email.trim(), password });
    if (error) return 'Sign-in failed. Check your email and password.';
    const access = await client.rpc('is_website_admin');
    if (access.error || access.data !== true) {
      await client.auth.signOut({ scope: 'local' });
      return 'This account does not have administrator access.';
    }
  } catch {
    return 'Administrator sign-in is temporarily unavailable.';
  }
  redirect('/admin');
}

export async function signOut() {
  if (process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY) {
    const client = await createClient();
    await client.auth.signOut({ scope: 'local' });
  }
  redirect('/admin/login');
}
