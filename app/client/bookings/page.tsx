import Link from 'next/link';
import { createClient } from '@/lib/supabase/server';

const BADGE: Record<string, string> = {
  pending: 'bg-status-warning/20 text-status-warning',
  confirmed: 'bg-status-success/20 text-status-success',
  completed: 'bg-indigo-500/20 text-brand-light',
  cancelled: 'bg-border-default text-text-muted',
  disputed: 'bg-status-error/20 text-status-error',
  in_progress: 'bg-indigo-600/20 text-brand-primary',
};

export default async function ClientBookings() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  const { data: bookings } = await supabase
    .from('bookings')
    .select(`*, musician:musician_profiles(profile:profiles(full_name))`)
    .eq('client_id', user!.id)
    .order('event_date', { ascending: false });

  return (
    <div className="max-w-3xl mx-auto px-6 py-8">
      <h1 className="text-3xl font-bold text-text-primary mb-6">My Bookings</h1>

      {!bookings?.length ? (
        <div className="text-center py-20">
          <p className="text-5xl mb-4">📅</p>
          <p className="text-text-muted text-lg">No bookings yet</p>
          <Link href="/client/explore" className="text-brand-primary hover:underline text-sm mt-2 inline-block">Find a musician →</Link>
        </div>
      ) : (
        <div className="space-y-3">
          {bookings.map((b) => (
            <Link
              key={b.id}
              href={`/client/bookings/${b.id}`}
              className="block bg-bg-surface border border-border-default rounded-2xl p-5 hover:border-brand-primary/50 transition-colors"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="text-text-primary font-semibold">{(b as any).musician?.profile?.full_name ?? 'Musician'}</p>
                  <p className="text-text-muted text-sm mt-0.5">{b.event_type}</p>
                  <p className="text-text-muted text-xs mt-0.5">
                    {new Date(b.event_date).toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' })}
                  </p>
                </div>
                <span className={`text-xs font-medium px-2 py-1 rounded-md capitalize shrink-0 ${BADGE[b.status] ?? BADGE.cancelled}`}>
                  {b.status}
                </span>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
