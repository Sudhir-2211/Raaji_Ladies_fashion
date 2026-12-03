"use client";

import { useActionState } from 'react';
import { signIn } from '@/app/admin/actions/session';
import { Button } from '@/components/ui/Button';

export function AdminLoginForm({ available, notice }: { available: boolean; notice: string }) {
  const [message, action, pending] = useActionState(signIn, notice);
  return (
    <form action={action} className="space-y-4">
      {!available && <p role="alert" className="text-sm text-wine">Administrator sign-in is temporarily unavailable.</p>}
      {message && <p role="alert" className="rounded-md bg-blush p-3 text-sm text-wine">{message}</p>}
      <label className="block space-y-1 text-sm font-medium">
        <span>Email</span>
        <input required name="email" type="email" autoComplete="username" maxLength={254} className="block w-full rounded-md border border-rose-soft p-2.5" />
      </label>
      <label className="block space-y-1 text-sm font-medium">
        <span>Password</span>
        <input required name="password" type="password" autoComplete="current-password" maxLength={256} className="block w-full rounded-md border border-rose-soft p-2.5" />
      </label>
      <Button type="submit" className="w-full" disabled={pending || !available}>{pending ? 'Signing in…' : 'Sign in'}</Button>
    </form>
  );
}
