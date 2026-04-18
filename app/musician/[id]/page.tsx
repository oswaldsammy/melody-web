import { notFound } from 'next/navigation';
import Link from 'next/link';
import { createClient } from '@/lib/supabase/server';
import { formatCurrency } from '@/lib/format';
import { MUSICIAN_TYPES } from '@/lib/musicianTypes';

export default async function MusicianProfile({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const supabase = await createClient();

  const { data: musician } = await supabase
    .from('musician_profiles')
    .select(`*, profile:profiles(full_name, avatar_url, location), media:musician_media(*), reviews(*, reviewer:profiles(full_name))`)
    .eq('id', id)
    .single();

  if (!musician) notFound();

  const typeLabel = MUSICIAN_TYPES.find((t) => t.value === musician.musician_type)?.label ?? musician.musician_type;

  return (
    <div className="min-h-screen bg-bg-primary">
      {/* Hero */}
      <div className="bg-bg-surface border-b border-border-default">
        <div className="max-w-4xl mx-auto px-6 py-12 flex flex-col sm:flex-row items-start gap-8">
          <div className="w-28 h-28 rounded-full bg-indigo-500/20 flex items-center justify-center text-5xl shrink-0 overflow-hidden">
            {musician.profile?.avatar_url
              ? <img src={musician.profile.avatar_url} alt="" className="w-full h-full object-cover" />
              : '🎵'
            }
          </div>
          <div className="flex-1 min-w-0">
            <h1 className="text-3xl font-bold text-text-primary">{musician.profile?.full_name}</h1>
            <p className="text-brand-primary font-medium mt-1">{typeLabel}</p>
            {musician.profile?.location && <p className="text-text-muted mt-0.5">{musician.profile.location}</p>}
            <div className="flex items-center gap-4 mt-3">
              <div className="flex items-center gap-1">
                <span className="text-status-warning">★</span>
                <span className="text-text-primary font-semibold">{musician.avg_rating?.toFixed(1) ?? '—'}</span>
                <span className="text-text-muted text-sm">({musician.review_count ?? 0} reviews)</span>
              </div>
              <span className="text-2xl font-bold text-brand-primary">
                {formatCurrency(musician.hourly_rate)}<span className="text-sm font-normal text-text-muted">/hr</span>
              </span>
            </div>
          </div>
          <Link
            href={`/client/bookings/new?musicianId=${id}`}
            className="bg-brand-primary hover:bg-brand-dark text-text-primary font-semibold px-6 py-3 rounded-xl transition-colors shrink-0"
          >
            Request Booking
          </Link>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-6 py-8 grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-8">
          {/* Genres */}
          {musician.genres?.length > 0 && (
            <div>
              <h2 className="text-text-primary font-semibold mb-3">Genres</h2>
              <div className="flex flex-wrap gap-2">
                {musician.genres.map((g: string) => (
                  <span key={g} className="bg-indigo-500/10 border border-brand-primary/30 text-brand-primary text-sm px-3 py-1 rounded-full">{g}</span>
                ))}
              </div>
            </div>
          )}

          {/* Bio */}
          {musician.bio && (
            <div>
              <h2 className="text-text-primary font-semibold mb-3">About</h2>
              <p className="text-text-muted leading-relaxed">{musician.bio}</p>
            </div>
          )}

          {/* Photos */}
          {musician.media?.filter((m: any) => m.media_type === 'photo').length > 0 && (
            <div>
              <h2 className="text-text-primary font-semibold mb-3">Photos</h2>
              <div className="grid grid-cols-3 gap-2">
                {musician.media.filter((m: any) => m.media_type === 'photo').map((m: any) => (
                  <img key={m.id} src={m.storage_path} alt="" className="w-full aspect-square object-cover rounded-xl" />
                ))}
              </div>
            </div>
          )}

          {/* Reviews */}
          {musician.reviews?.length > 0 && (
            <div>
              <h2 className="text-text-primary font-semibold mb-4">Reviews</h2>
              <div className="space-y-3">
                {musician.reviews.slice(0, 5).map((r: any) => (
                  <div key={r.id} className="bg-bg-surface border border-border-default rounded-xl p-4">
                    <div className="flex items-center gap-2 mb-2">
                      <span className="text-status-warning text-sm">{'★'.repeat(r.rating)}{'☆'.repeat(5 - r.rating)}</span>
                      <span className="text-text-primary text-sm font-medium">{r.reviewer?.full_name}</span>
                    </div>
                    {r.comment && <p className="text-text-muted text-sm leading-relaxed">{r.comment}</p>}
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Sidebar */}
        <div>
          <div className="bg-bg-surface border border-border-default rounded-2xl p-6 sticky top-24">
            <p className="text-text-primary text-2xl font-bold mb-1">{formatCurrency(musician.hourly_rate)}<span className="text-text-muted text-sm font-normal">/hr</span></p>
            <p className="text-text-muted text-sm mb-6">15% platform fee applies</p>
            <Link
              href={`/client/bookings/new?musicianId=${id}`}
              className="block w-full bg-brand-primary hover:bg-brand-dark text-text-primary font-semibold py-3 rounded-xl text-center transition-colors"
            >
              Request Booking
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
