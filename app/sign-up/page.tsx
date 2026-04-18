'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';

type Role = 'client' | 'musician';

export default function SignUp() {
  const router = useRouter();
  const [role, setRole] = useState<Role>('client');
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  async function handleSignUp(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    setLoading(true);
    const supabase = createClient();
    const { data, error } = await supabase.auth.signUp({ email, password });
    if (error || !data.user) { setError(error?.message ?? 'Sign up failed'); setLoading(false); return; }
    const { error: profileError } = await supabase.from('profiles').insert({ id: data.user.id, role, full_name: fullName });
    if (profileError) { setError(profileError.message); setLoading(false); return; }
    router.push(role === 'musician' ? '/musician/dashboard' : '/client/explore');
    router.refresh();
  }

  return (
    <div className="min-h-screen bg-bg-primary flex">
      {/* Left panel */}
      <div className="flex-1 flex flex-col justify-center px-8 py-12 max-w-md mx-auto w-full">
        <Link href="/" className="flex items-center gap-2 mb-12">
          <div className="w-8 h-8 rounded-lg bg-brand flex items-center justify-center text-base shadow-lg shadow-brand/30">♪</div>
          <span className="font-bold text-lg">Melody</span>
        </Link>

        <div className="mb-8">
          <h1 className="text-3xl font-bold text-text-primary mb-2">Create your account</h1>
          <p className="text-text-secondary">Join thousands of musicians and clients on Melody</p>
        </div>

        <form onSubmit={handleSignUp} className="space-y-5">
          {/* Role selector */}
          <div>
            <label className="block text-xs font-semibold text-text-secondary uppercase tracking-widest mb-3">I want to…</label>
            <div className="grid grid-cols-2 gap-3">
              {([
                { r: 'client' as Role, icon: '🎧', label: 'Hire Musicians', sub: 'Book live music' },
                { r: 'musician' as Role, icon: '🎸', label: 'Get Booked', sub: 'Earn performing' },
              ]).map(({ r, icon, label, sub }) => (
                <button key={r} type="button" onClick={() => setRole(r)}
                  className={`relative py-4 px-3 rounded-xl border-2 flex flex-col items-center gap-1.5 transition-all ${
                    role === r
                      ? 'border-brand bg-brand-subtle shadow-lg shadow-brand/10'
                      : 'border-border bg-bg-surface hover:border-border-focus/40'
                  }`}>
                  {role === r && (
                    <div className="absolute top-2 right-2 w-4 h-4 rounded-full bg-brand flex items-center justify-center">
                      <span className="text-white text-xs">✓</span>
                    </div>
                  )}
                  <span className="text-2xl">{icon}</span>
                  <span className={`font-semibold text-sm ${role === r ? 'text-brand-light' : 'text-text-primary'}`}>{label}</span>
                  <span className="text-text-secondary text-xs">{sub}</span>
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-text-secondary uppercase tracking-widest mb-2">Full name</label>
            <input type="text" value={fullName} onChange={(e) => setFullName(e.target.value)} required placeholder="Jane Smith"
              className="w-full bg-bg-surface border border-border rounded-xl px-4 py-3 text-text-primary placeholder:text-text-disabled focus:border-brand-light focus:ring-2 focus:ring-brand/15 transition-all" />
          </div>
          <div>
            <label className="block text-xs font-semibold text-text-secondary uppercase tracking-widest mb-2">Email address</label>
            <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required placeholder="you@example.com"
              className="w-full bg-bg-surface border border-border rounded-xl px-4 py-3 text-text-primary placeholder:text-text-disabled focus:border-brand-light focus:ring-2 focus:ring-brand/15 transition-all" />
          </div>
          <div>
            <label className="block text-xs font-semibold text-text-secondary uppercase tracking-widest mb-2">Password</label>
            <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} required minLength={8} placeholder="Min. 8 characters"
              className="w-full bg-bg-surface border border-border rounded-xl px-4 py-3 text-text-primary placeholder:text-text-disabled focus:border-brand-light focus:ring-2 focus:ring-brand/15 transition-all" />
          </div>

          {error && (
            <div className="flex items-center gap-2 bg-error-subtle border border-error/20 rounded-xl px-4 py-3 text-error text-sm">
              <span>⚠</span> {error}
            </div>
          )}

          <button type="submit" disabled={loading}
            className="w-full bg-brand hover:bg-brand-hover disabled:opacity-50 text-white font-semibold py-3.5 rounded-xl transition-all shadow-lg shadow-brand/20 hover:shadow-brand/30">
            {loading ? (
              <span className="flex items-center justify-center gap-2">
                <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                Creating account…
              </span>
            ) : 'Create Account'}
          </button>

          <p className="text-text-disabled text-xs text-center">By signing up, you agree to our Terms and Privacy Policy.</p>
        </form>

        <p className="text-center text-text-secondary text-sm mt-6">
          Already have an account?{' '}
          <Link href="/sign-in" className="text-brand-light hover:text-brand font-semibold transition-colors">Sign in</Link>
        </p>
      </div>

      {/* Right decorative */}
      <div className="hidden lg:flex flex-1 bg-bg-surface border-l border-border items-center justify-center relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-brand/10 via-transparent to-purple-900/20" />
        <div className="absolute bottom-1/4 left-1/4 w-64 h-64 bg-brand/8 rounded-full blur-3xl" />
        <div className="relative text-center px-12">
          <p className="text-7xl mb-6">🎶</p>
          <p className="text-text-primary text-2xl font-bold mb-3">Your stage awaits</p>
          <p className="text-text-secondary leading-relaxed">Whether you&apos;re hiring or performing — Melody connects you in minutes.</p>
        </div>
      </div>
    </div>
  );
}
