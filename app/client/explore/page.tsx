'use client';

import { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
import { createClient } from '@/lib/supabase/client';
import { MUSICIAN_TYPES } from '@/lib/musicianTypes';
import { formatCurrency } from '@/lib/format';

export default function Explore() {
  const [search, setSearch] = useState('');
  const [selectedType, setSelectedType] = useState<string | undefined>();
  const [musicians, setMusicians] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchMusicians = useCallback(async () => {
    setLoading(true);
    const supabase = createClient();
    const { data } = await supabase.rpc('search_musicians', {
      p_musician_type: selectedType ?? null,
      p_location: search || null,
      p_genre: null,
      p_min_rate: null,
      p_max_rate: null,
    });
    setMusicians(data ?? []);
    setLoading(false);
  }, [search, selectedType]);

  useEffect(() => {
    const t = setTimeout(fetchMusicians, 300);
    return () => clearTimeout(t);
  }, [fetchMusicians]);

  return (
    <div className="max-w-6xl mx-auto px-6 py-8">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-text-primary mb-1">Find Musicians</h1>
        <p className="text-text-secondary">Discover talented artists for your next event</p>
      </div>

      {/* Search + filters */}
      <div className="bg-bg-surface border border-border rounded-2xl p-4 mb-8 space-y-4">
        <div className="relative">
          <span className="absolute left-4 top-1/2 -translate-y-1/2 text-text-disabled text-sm">🔍</span>
          <input
            type="text" placeholder="Search by location or name…" value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full bg-bg-elevated border border-border rounded-xl pl-10 pr-4 py-3 text-text-primary placeholder:text-text-disabled focus:border-brand-light focus:ring-2 focus:ring-brand/15 transition-all"
          />
        </div>
        <div className="flex flex-wrap gap-2">
          {[{ value: undefined, label: 'All Types' }, ...MUSICIAN_TYPES].map((t) => (
            <button key={t.label} onClick={() => setSelectedType(t.value)}
              className={`px-4 py-2 rounded-full text-sm font-medium border transition-all ${
                selectedType === t.value
                  ? 'bg-brand border-brand text-white shadow-md shadow-brand/20'
                  : 'border-border bg-bg-elevated text-text-secondary hover:border-border-focus/50 hover:text-text-primary'
              }`}>
              {t.label}
            </button>
          ))}
        </div>
      </div>

      {/* Results */}
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="bg-bg-surface border border-border rounded-2xl p-5 animate-pulse">
              <div className="flex items-center gap-4 mb-4">
                <div className="w-14 h-14 rounded-full bg-bg-elevated shrink-0" />
                <div className="flex-1 space-y-2">
                  <div className="h-4 bg-bg-elevated rounded w-3/4" />
                  <div className="h-3 bg-bg-elevated rounded w-1/2" />
                </div>
              </div>
              <div className="h-3 bg-bg-elevated rounded w-full mb-2" />
              <div className="h-8 bg-bg-elevated rounded w-full mt-4" />
            </div>
          ))}
        </div>
      ) : musicians.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-24 text-center">
          <div className="w-16 h-16 rounded-2xl bg-bg-surface border border-border flex items-center justify-center text-3xl mb-5">🎵</div>
          <h3 className="text-text-primary font-semibold text-lg mb-2">No musicians found</h3>
          <p className="text-text-secondary text-sm">Try a different search or remove filters</p>
        </div>
      ) : (
        <>
          <p className="text-text-secondary text-sm mb-4">{musicians.length} musician{musicians.length !== 1 ? 's' : ''} found</p>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {musicians.map((m) => (
              <Link key={m.id} href={`/musician/${m.id}`}
                className="group bg-bg-surface border border-border rounded-2xl p-5 hover:border-brand/40 hover:shadow-xl hover:shadow-brand/5 transition-all hover:-translate-y-0.5">
                <div className="flex items-center gap-4 mb-4">
                  <div className="w-14 h-14 rounded-full bg-brand-subtle border border-brand/20 flex items-center justify-center text-2xl shrink-0 overflow-hidden">
                    {m.avatar_url
                      ? <img src={m.avatar_url} alt="" className="w-full h-full object-cover" />
                      : '🎵'
                    }
                  </div>
                  <div className="min-w-0 flex-1">
                    <h3 className="text-text-primary font-semibold truncate group-hover:text-brand-light transition-colors">{m.full_name}</h3>
                    <p className="text-text-secondary text-sm capitalize">{m.musician_type?.replace('_', ' ')}</p>
                    {m.location && <p className="text-text-disabled text-xs flex items-center gap-1 mt-0.5">📍 {m.location}</p>}
                  </div>
                </div>

                {m.genres?.length > 0 && (
                  <div className="flex flex-wrap gap-1 mb-4">
                    {m.genres.slice(0, 3).map((g: string) => (
                      <span key={g} className="text-xs px-2 py-0.5 rounded-full bg-bg-elevated border border-border text-text-secondary">{g}</span>
                    ))}
                    {m.genres.length > 3 && <span className="text-xs text-text-disabled">+{m.genres.length - 3}</span>}
                  </div>
                )}

                <div className="flex items-center justify-between pt-3 border-t border-border-subtle">
                  <div className="flex items-center gap-1.5">
                    <span className="text-warning text-sm">★</span>
                    <span className="text-text-primary text-sm font-medium">{m.avg_rating?.toFixed(1) ?? '—'}</span>
                    <span className="text-text-disabled text-xs">({m.review_count ?? 0})</span>
                  </div>
                  <span className="text-brand-light font-bold text-sm">{formatCurrency(m.hourly_rate)}<span className="text-text-disabled font-normal text-xs">/hr</span></span>
                </div>
              </Link>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
