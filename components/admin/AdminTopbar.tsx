"use client";

import { useRef } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { signOut } from '@/app/admin/actions/session';
import { adminLinks } from './admin-navigation';

export function AdminTopbar() {
  const menu = useRef<HTMLDetailsElement>(null);
  const path = usePathname();
  return (
    <details ref={menu} className="relative z-10 shrink-0 border-b border-rose-soft bg-white px-4 py-3 lg:hidden">
      <summary className="cursor-pointer font-semibold text-wine">Admin menu</summary>
      <div className="absolute inset-x-0 top-full max-h-[75dvh] overflow-auto border-b border-rose-soft bg-white p-4 shadow-card">
        <nav aria-label="Admin mobile" className="space-y-1">
          {adminLinks.map(({ href, label }) => <Link key={href} href={href} aria-current={path === href ? 'page' : undefined}
            onClick={() => { if (menu.current) menu.current.open = false; }}
            className="block rounded-md p-2 text-sm hover:bg-cream aria-[current=page]:bg-blush">{label}</Link>)}
        </nav>
        <form action={signOut}><button type="submit" className="p-2 text-sm text-wine">Sign out</button></form>
      </div>
    </details>
  );
}
