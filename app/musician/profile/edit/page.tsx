'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { createClient } from '@/lib/supabase/client';
import { GENRES } from '@/lib/genres';
import { MUSICIAN_TYPES } from '@/lib/musicianTypes';

export default function EditProfile() {
  const router = useRouter();
  const [bio, setBio] = useState('');
  const [genres, setGenres] = useState<string[]>([]);
  const [hourlyRate, setHourlyRate] = useState('');
  const [musicianType, setMusicianType] = useState('solo');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    const supabase = createClient();
    supabase.auth.getUser().then(({ data: { user } }) => {
      if (!user) return;
      supabase.from('musician_profiles').select('*').eq('id', user.id).single().then(({ data }) => {
        if (!data) return;
        setBio(data.bio ?? '');
        setGenres(data.genres ?? []);
        setHourlyRate((data.hourly_rate / 100).toString());
        setMusicianType(data.musician_type);
      });
    });
  }, []);

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    setLoading(true);
    const supabase = createClient();
    const { data: { user } } = await supabase.auth.getUser();
    const { error } = await supabase.from('musician_profiles').update({
      bio, genres, musician_type: musicianType,
      hourly_rate: Math.round(parseFloat(hourlyRate) * 100),
    }).eq('id', user!.id);
    setLoading(false);
    if (error) { setError(error.message); return; }
    router.push('/musician/profile');
  }

  return (
    <div className="max-w-2xl mx-auto px-6 py-8">
      <Link href="/musician/profile" className="text-brand-primary hover:underline text-sm mb-6 inline-block">← Back</Link>
      <h1 className="text-3xl font-bold text-text-primary mb-8">Edit Profile</h1>

      <form onSubmit={handleSave} className="space-y-6">
        {/* Type */}
        <div>
          <label className="block text-text-muted text-xs font-medium uppercase tracking-widest mb-3">Type</label>
          <div className="flex flex-wrap gap-2">
            {MUSICIAN_TYPES.map((t) => (
              <button key={t.value} type="button" onClick={() => setMusicianType(t.value)}
                className={`px-4 py-2 rounded-full border-2 text-sm font-medium transition-colors ${
                  musicianType === t.value
                    ? 'border-brand-primary bg-indigo-500/10 text-brand-primary'
                    : 'border-border-default bg-bg-surface text-text-muted hover:border-brand-primary/50'
                }`}>{t.label}</button>
            ))}
          </div>
        </div>

        {/* Bio */}
        <div>
          <label className="block text-text-muted text-xs font-medium uppercase tracking-widest mb-2">Bio</label>
          <textarea value={bio} onChange={(e) => setBio(e.target.value)} rows={4}
            placeholder="Tell clients about yourself…"
            className="w-full bg-bg-surface border border-border-default rounded-lg px-4 py-3 text-text-primary placeholder:text-text-muted focus:border-brand-primary transition-colors resize-none" />
        </div>

        {/* Genres */}
        <div>
          <label className="block text-text-muted text-xs font-medium uppercase tracking-widest mb-3">Genres</label>
          <div className="flex flex-wrap gap-2">
            {GENRES.map((g) => (
              <button key={g} type="button"
                onClick={() => setGenres(prev => prev.includes(g) ? prev.filter(x => x !== g) : [...prev, g])}
                className={`px-3 py-1.5 rounded-full border text-sm font-medium transition-colors ${
                  genres.includes(g)
                    ? 'border-brand-primary bg-indigo-500/10 text-brand-primary'
                    : 'border-border-default bg-bg-surface text-text-muted hover:border-brand-primary/50'
                }`}>{g}</button>
            ))}
          </div>
        </div>

        {/* Rate */}
        <div>
          <label className="block text-text-muted text-xs font-medium uppercase tracking-widest mb-2">Hourly Rate (USD)</label>
          <input type="number" min="1" step="1" value={hourlyRate} onChange={(e) => setHourlyRate(e.target.value)}
            className="w-full max-w-xs bg-bg-surface border border-border-default rounded-lg px-4 py-3 text-text-primary focus:border-brand-primary transition-colors" />
        </div>

        {error && <p className="text-status-error text-sm">{error}</p>}

        <button type="submit" disabled={loading}
          className="w-full bg-brand-primary hover:bg-brand-dark disabled:opacity-50 text-text-primary font-semibold py-3 rounded-xl transition-colors">
          {loading ? 'Saving…' : 'Save Changes'}
        </button>
      </form>
    </div>
  );
}
