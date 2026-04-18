'use client';

import { useState, useEffect } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { createClient } from '@/lib/supabase/client';
import { formatCurrency } from '@/lib/format';
import { calculateFees } from '@/lib/commission';
import { Suspense } from 'react';

const EVENT_TYPES = ['Wedding', 'Corporate Event', 'Birthday Party', 'Concert', 'Private Party', 'Restaurant', 'Bar / Venue', 'Lesson', 'Recording Session', 'Other'];

function NewBookingForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const musicianId = searchParams.get('musicianId') ?? '';
  const [musician, setMusician] = useState<any>(null);
  const [eventType, setEventType] = useState('');
  const [eventDate, setEventDate] = useState('');
  const [durationHours, setDurationHours] = useState('2');
  const [location, setLocation] = useState('');
  const [notes, setNotes] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!musicianId) return;
    const supabase = createClient();
    supabase.from('musician_profiles').select('hourly_rate, profile:profiles(full_name)').eq('id', musicianId).single()
      .then(({ data }) => setMusician(data));
  }, [musicianId]);

  const quotedAmount = musician ? Math.round(musician.hourly_rate * parseFloat(durationHours || '0')) : 0;
  const { platformFee, musicianPayout } = calculateFees(quotedAmount);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!eventType) { setError('Please select an event type'); return; }
    setError('');
    setLoading(true);
    try {
      const supabase = createClient();
      const { data: { session } } = await supabase.auth.getSession();
      const res = await fetch(`${process.env.NEXT_PUBLIC_SUPABASE_URL}/functions/v1/create-booking-intent`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${session!.access_token}`, 'Content-Type': 'application/json' },
        body: JSON.stringify({ musician_id: musicianId, event_type: eventType, event_date: eventDate, duration_hours: parseFloat(durationHours), location, notes }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error);
      router.push('/client/bookings');
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="max-w-2xl mx-auto px-6 py-8">
      <Link href={`/musician/${musicianId}`} className="text-brand-primary hover:underline text-sm mb-6 inline-block">← Back</Link>
      <h1 className="text-3xl font-bold text-text-primary mb-1">Request Booking</h1>
      {musician && <p className="text-text-muted mb-8">with {musician.profile?.full_name}</p>}

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Event type */}
        <div>
          <label className="block text-text-muted text-xs font-medium uppercase tracking-widest mb-3">Event Type *</label>
          <div className="flex flex-wrap gap-2">
            {EVENT_TYPES.map((t) => (
              <button key={t} type="button" onClick={() => setEventType(t)}
                className={`px-3 py-2 rounded-full text-sm font-medium border transition-colors ${
                  eventType === t ? 'border-brand-primary bg-indigo-500/10 text-brand-primary' : 'border-border-default bg-bg-surface text-text-muted hover:border-brand-primary/50'
                }`}>{t}</button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-text-muted text-xs font-medium uppercase tracking-widest mb-2">Date & Time *</label>
            <input type="datetime-local" value={eventDate} onChange={(e) => setEventDate(e.target.value)} required
              className="w-full bg-bg-surface border border-border-default rounded-lg px-4 py-3 text-text-primary focus:border-brand-primary transition-colors" />
          </div>
          <div>
            <label className="block text-text-muted text-xs font-medium uppercase tracking-widest mb-2">Duration (hours) *</label>
            <input type="number" min="1" step="0.5" value={durationHours} onChange={(e) => setDurationHours(e.target.value)} required
              className="w-full bg-bg-surface border border-border-default rounded-lg px-4 py-3 text-text-primary focus:border-brand-primary transition-colors" />
          </div>
        </div>

        <div>
          <label className="block text-text-muted text-xs font-medium uppercase tracking-widest mb-2">Location *</label>
          <input type="text" placeholder="Venue name and address" value={location} onChange={(e) => setLocation(e.target.value)} required
            className="w-full bg-bg-surface border border-border-default rounded-lg px-4 py-3 text-text-primary placeholder:text-text-muted focus:border-brand-primary transition-colors" />
        </div>

        <div>
          <label className="block text-text-muted text-xs font-medium uppercase tracking-widest mb-2">Notes (optional)</label>
          <textarea placeholder="Song requests, special requirements…" value={notes} onChange={(e) => setNotes(e.target.value)} rows={3}
            className="w-full bg-bg-surface border border-border-default rounded-lg px-4 py-3 text-text-primary placeholder:text-text-muted focus:border-brand-primary transition-colors resize-none" />
        </div>

        {/* Price breakdown */}
        <div className="bg-bg-surface border border-border-default rounded-xl p-5">
          <p className="text-text-primary font-semibold mb-3">Price Estimate</p>
          <div className="space-y-2 text-sm">
            <div className="flex justify-between"><span className="text-text-muted">Musician fee</span><span className="text-text-primary">{formatCurrency(musicianPayout)}</span></div>
            <div className="flex justify-between"><span className="text-text-muted">Platform fee (15%)</span><span className="text-text-primary">{formatCurrency(platformFee)}</span></div>
            <div className="border-t border-border-default my-2" />
            <div className="flex justify-between"><span className="text-text-primary font-semibold">Total</span><span className="text-brand-primary font-bold text-base">{formatCurrency(quotedAmount)}</span></div>
          </div>
        </div>

        {error && <p className="text-status-error text-sm">{error}</p>}

        <button type="submit" disabled={loading}
          className="w-full bg-brand-primary hover:bg-brand-dark disabled:opacity-50 text-text-primary font-semibold py-3 rounded-xl transition-colors">
          {loading ? 'Sending…' : 'Send Booking Request'}
        </button>
      </form>
    </div>
  );
}

export default function NewBookingPage() {
  return <Suspense><NewBookingForm /></Suspense>;
}
