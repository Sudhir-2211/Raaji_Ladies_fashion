import { AdminLoginForm } from './AdminLoginForm';

export default async function AdminLoginPage({ searchParams }: { searchParams: Promise<{ denied?: string; unavailable?: string }> }) {
  const params = await searchParams;
  const available = Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY);
  return (
    <main className="flex min-h-dvh items-center justify-center px-4">
      <div className="w-full max-w-sm rounded-2xl bg-white p-8 shadow-card">
        <div className="mb-7 text-center">
          <h1 className="font-serif text-2xl font-bold">Admin Login</h1>
          <p className="mt-2 text-sm text-wine">Raaji Ladies Fashion</p>
        </div>
        <AdminLoginForm available={available} notice={params.denied ? 'Administrator access is required.' : ''} />
      </div>
    </main>
  );
}
