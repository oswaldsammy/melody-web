import { notFound } from 'next/navigation';
import Link from 'next/link';
import { createClient } from '@/lib/supabase/server';
import { formatCurrency } from '@/lib/format';
import { MusicianBookingActions } from './MusicianBookingActions';

const BADGE: Record<string, string> = {
  pending: 'bg-status-warning/20 text-status-warning',
  confirmed: 'bg-status-success/20 text-status-success',
  completed: 'bg-indigo-500/20 text-brand-light',
  cancelled: 'bg-border-default text-text-muted',
  disputed: 'bg-status-error/20 text-status-error',
};

export default async function MusicianBookingDetail({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const supabase = await createClient();
  const { data: booking } = await supabase
    .from('bookings')
    .select(`*, client:profiles(full_name)`)
    .eq('id', id)
    .single();

  if (!booking) notFound();

  return (
    <div className="max-w-2xl mx-auto px-6 py-8">
      <Link href="/musician/bookings" className="text-brand-primary hover:underline text-sm mb-6 inline-block">← Back to Bookings</Link>

      <div className="flex items-start justify-between gap-3 mb-6">
        <div>
          <h1 className="text-3xl font-bold text-text-primary">{booking.event_type}</h1>
          <p className="text-text-muted mt-1">Client: {(booking as any).client?.full_name}</p>
        </div>
        <span className={`text-sm font-medium px-3 py-1.5 rounded-lg capitalize shrink-0 ${BADGE[booking.status] ?? BADGE.cancelled}`}>
          {booking.status}
        </span>
      </div>

      <div className="bg-bg-surface border border-border-default rounded-xl p-5 mb-4 space-y-3">
        <h2 className="text-text-primary font-semibold">Event Details</h2>
        {[
          { label: 'Date', value: new Date(booking.event_date).toLocaleString('en-US', { dateStyle: 'full', timeStyle: 'short' }) },
          { label: 'Duration', value: `${booking.duration_hours} hour${booking.duration_hours !== 1 ? 's' : ''}` },
          { label: 'Location', value: booking.location },
          ...(booking.notes ? [{ label: 'Notes', value: booking.notes }] : []),
        ].map((r) => (
          <div key={r.label} className="flex justify-between gap-4 text-sm">
            <span className="text-text-muted shrink-0">{r.label}</span>
            <span className="text-text-primary text-right">{r.value}</span>
          </div>
        ))}
      </div>

      <div className="bg-bg-surface border border-border-default rounded-xl p-5 mb-6">
        <h2 className="text-text-primary font-semibold mb-3">Your Earnings</h2>
        <div className="flex justify-between text-sm font-semibold">
          <span className="text-text-muted">Your payout</span>
          <span className="text-brand-primary text-base">{formatCurrency(booking.musician_payout)}</span>
        </div>
      </div>

      <MusicianBookingActions bookingId={id} status={booking.status} />
    </div>
  );
}
