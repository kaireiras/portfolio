'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState } from 'react';

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });

      const payload = (await res.json()) as { message?: string };
      if (!res.ok) {
        setError(payload.message || 'Login gagal.');
        return;
      }

      router.push('/admin');
      router.refresh();
    } catch {
      setError('Terjadi kesalahan jaringan.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="bg-[#FAFAFA] text-black font-sans min-h-screen flex flex-col items-center justify-center p-4">
      <div className="w-full max-w-sm bg-white border border-neutral-200 rounded-xl p-7 shadow-xs">
        <div className="flex items-center gap-3 mb-6">
          <div className="w-9 h-9 rounded-full bg-black text-white font-mono text-sm flex items-center justify-center font-bold select-none">
            r
          </div>
          <div>
            <h1 className="text-sm font-semibold tracking-tight text-black">
              Portfolio CMS / Login
            </h1>
            <p className="text-[11px] font-mono text-neutral-500">
              route: /login &rarr; /admin
            </p>
          </div>
        </div>

        {error && (
          <div className="mb-4 px-3.5 py-2.5 rounded-lg bg-red-50 border border-red-200 text-red-700 text-xs">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label htmlFor="email" className="block text-xs font-medium text-neutral-700 mb-1.5">
              Email Admin
            </label>
            <input
              id="email"
              type="email"
              required
              autoFocus
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="admin@rakai.dev"
              className="w-full px-3.5 py-2 rounded-lg border border-neutral-300 text-sm font-mono focus:outline-none focus:border-black"
            />
          </div>

          <div>
            <label htmlFor="password" className="block text-xs font-medium text-neutral-700 mb-1.5">
              Password
            </label>
            <input
              id="password"
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full px-3.5 py-2 rounded-lg border border-neutral-300 text-sm focus:outline-none focus:border-black"
            />
          </div>

          <div className="flex items-center justify-between pt-1">
            <span className="font-mono text-[10px] text-neutral-400">Next.js Middleware Auth</span>
            <Link
              href="/"
              className="font-mono text-[11px] text-neutral-500 hover:text-black underline underline-offset-2"
            >
              &larr; Portfolio
            </Link>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-2.5 rounded-lg bg-black text-white text-xs font-medium hover:bg-neutral-800 disabled:opacity-50 transition-colors cursor-pointer"
          >
            {loading ? 'Memeriksa...' : 'Masuk ke Admin CMS'}
          </button>
        </form>
      </div>
    </div>
  );
}
