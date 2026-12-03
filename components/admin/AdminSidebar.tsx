"use client";

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { signOut } from '@/app/admin/actions/session';
import { adminLinks } from './admin-navigation';

export function AdminSidebar() {
  const path = usePathname();
  return (
    <aside className="hidden w-64 shrink-0 flex-col border-r border-rose-soft bg-white lg:flex">
      <div className="border-b border-rose-soft p-6 font-serif font-bold text-wine">Raaji Ladies Fashion</div>
      <nav aria-label="Admin" className="flex-1 space-y-1 overflow-y-auto p-4">
        {adminLinks.map(({ href, label }) => (
          <Link key={href} href={href} aria-current={path === href ? 'page' : undefined}
            className="block rounded-md px-3 py-2 text-sm hover:bg-cream aria-[current=page]:bg-blush aria-[current=page]:text-wine">{label}</Link>
        ))}
      </nav>
      <form action={signOut} className="border-t border-rose-soft p-4">
        <button type="submit" className="rounded-md px-3 py-2 text-sm text-wine hover:bg-cream">Sign out</button>
      </form>
    </aside>
  );
}
