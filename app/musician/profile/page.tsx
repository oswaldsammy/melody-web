import Link from 'next/link';
import { createClient } from '@/lib/supabase/server';
import { SignOutButton } from '@/components/SignOutButton';
import { formatCurrency } from '@/lib/format';
import { MUSICIAN_TYPES } from '@/lib/musicianTypes';

export default async function MusicianProfile() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  const [{ data: profile }, { data: mp }] = await Promise.all([
    supabase.from('profiles').select('*').eq('id', user!.id).single(),
    supabase.from('musician_profiles').select('*').eq('id', user!.id).single(),
  ]);

  const typeLabel = MUSICIAN_TYPES.find((t) => t.value === mp?.musician_type)?.label;

  return (
    <div className="max-w-2xl mx-auto px-6 py-8">
      <h1 className="text-3xl font-bold text-text-primary mb-6">My Profile</h1>

      {/* Header card */}
      <div className="bg-bg-surface border border-border-default rounded-2xl p-6 mb-4 flex items-center gap-5">
        <div className="w-16 h-16 rounded-full bg-indigo-500/20 flex items-center justify-center text-3xl shrink-0">🎸</div>
        <div className="flex-1 min-w-0">
          <p className="text-text-primary text-xl font-semibold">{profile?.full_name}</p>
          {typeLabel && <p className="text-brand-primary text-sm">{typeLabel}</p>}
          {profile?.location && <p className="text-text-muted text-sm">{profile.location}</p>}
        </div>
        {mp && (
          <p className="text-brand-primary font-bold text-xl shrink-0">{formatCurrency(mp.hourly_rate)}<span className="text-text-muted font-normal text-xs">/hr</span></p>
        )}
      </div>

      {/* Genres */}
      {mp?.genres?.length > 0 && (
        <div className="bg-bg-surface border border-border-default rounded-xl p-5 mb-4">
          <p className="text-text-muted text-xs font-medium uppercase tracking-widest mb-3">Genres</p>
          <div className="flex flex-wrap gap-2">
            {mp.genres.map((g: string) => (
              <span key={g} className="bg-indigo-500/10 border border-brand-primary/30 text-brand-primary text-xs px-3 py-1 rounded-full">{g}</span>
            ))}
          </div>
        </div>
      )}

      {/* Bio */}
      {mp?.bio && (
        <div className="bg-bg-surface border border-border-default rounded-xl p-5 mb-4">
          <p className="text-text-muted text-xs font-medium uppercase tracking-widest mb-2">Bio</p>
          <p className="text-text-muted text-sm leading-relaxed">{mp.bio}</p>
        </div>
      )}

      {/* Actions */}
      <div className="space-y-2 mb-6">
        <Link href="/musician/profile/edit"
          className="flex items-center justify-between bg-bg-surface border border-border-default rounded-xl p-4 hover:border-brand-primary/50 transition-colors">
          <div className="flex items-center gap-3">
            <span className="text-xl">✏️</span>
            <span className="text-text-primary font-medium">Edit Profile</span>
          </div>
          <span className="text-text-muted">›</span>
        </Link>
        <Link href="/musician/profile/media"
          className="flex items-center justify-between bg-bg-surface border border-border-default rounded-xl p-4 hover:border-brand-primary/50 transition-colors">
          <div className="flex items-center gap-3">
            <span className="text-xl">🖼️</span>
            <span className="text-text-primary font-medium">Photos & Media</span>
          </div>
          <span className="text-text-muted">›</span>
        </Link>
      </div>

      <SignOutButton />
    </div>
  );
}
