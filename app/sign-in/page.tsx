'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';

export default function SignIn() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  async function handleSignIn(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    setLoading(true);
    const supabase = createClient();
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) { setError(error.message); setLoading(false); return; }
    const { data: { user } } = await supabase.auth.getUser();
    const { data: profile } = await supabase.from('profiles').select('role').eq('id', user!.id).single();
    router.push(profile?.role === 'musician' ? '/musician/dashboard' : '/client/explore');
    router.refresh();
  }

  return (
    <div className="min-h-screen bg-bg-primary flex">
      {/* Left panel — form */}
      <div className="flex-1 flex flex-col justify-center px-8 py-12 max-w-md mx-auto w-full">
        <Link href="/" className="flex items-center gap-2 mb-12">
          <div className="w-8 h-8 rounded-lg bg-brand flex items-center justify-center text-base shadow-lg shadow-brand/30">♪</div>
          <span className="font-bold text-lg">Melody</span>
        </Link>

        <div className="mb-8">
          <h1 className="text-3xl font-bold text-text-primary mb-2">Welcome back</h1>
          <p className="text-text-secondary">Sign in to your account to continue</p>
        </div>

        <form onSubmit={handleSignIn} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-text-secondary uppercase tracking-widest mb-2">Email address</label>
            <input
              type="email" value={email} onChange={(e) => setEmail(e.target.value)} required
              placeholder="you@example.com" autoComplete="email"
              className="w-full bg-bg-surface border border-border rounded-xl px-4 py-3 text-text-primary placeholder:text-text-disabled focus:border-brand-light focus:ring-2 focus:ring-brand/15 transition-all"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-text-secondary uppercase tracking-widest mb-2">Password</label>
            <input
              type="password" value={password} onChange={(e) => setPassword(e.target.value)} required
              placeholder="••••••••" autoComplete="current-password"
              className="w-full bg-bg-surface border border-border rounded-xl px-4 py-3 text-text-primary placeholder:text-text-disabled focus:border-brand-light focus:ring-2 focus:ring-brand/15 transition-all"
            />
          </div>

          {error && (
            <div className="flex items-center gap-2 bg-error-subtle border border-error/20 rounded-xl px-4 py-3 text-error text-sm">
              <span>⚠</span> {error}
            </div>
          )}

          <button type="submit" disabled={loading}
            className="w-full bg-brand hover:bg-brand-hover disabled:opacity-50 text-white font-semibold py-3.5 rounded-xl transition-all shadow-lg shadow-brand/20 hover:shadow-brand/30 mt-2">
            {loading ? (
              <span className="flex items-center justify-center gap-2">
                <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                Signing in…
              </span>
            ) : 'Sign In'}
          </button>
        </form>

        <p className="text-center text-text-secondary text-sm mt-8">
          Don&apos;t have an account?{' '}
          <Link href="/sign-up" className="text-brand-light hover:text-brand font-semibold transition-colors">Create one free</Link>
        </p>
      </div>

      {/* Right panel — decorative */}
      <div className="hidden lg:flex flex-1 bg-bg-surface border-l border-border items-center justify-center relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-brand/10 via-transparent to-purple-900/20" />
        <div className="absolute top-1/4 right-1/4 w-64 h-64 bg-brand/10 rounded-full blur-3xl" />
        <div className="relative text-center px-12">
          <p className="text-7xl mb-6">🎵</p>
          <p className="text-text-primary text-2xl font-bold mb-3">Music for every moment</p>
          <p className="text-text-secondary leading-relaxed">From intimate weddings to corporate events — find the perfect sound.</p>
        </div>
      </div>
    </div>
  );
}
