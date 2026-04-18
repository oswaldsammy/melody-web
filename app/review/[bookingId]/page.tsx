'use client';

import { useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';

export default function LeaveReview() {
  const { bookingId } = useParams<{ bookingId: string }>();
  const router = useRouter();
  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!rating) return;
    setError('');
    setLoading(true);
    const supabase = createClient();
    const { data: { user } } = await supabase.auth.getUser();
    const { data: booking } = await supabase.from('bookings').select('musician_id').eq('id', bookingId).single();
    const { error } = await supabase.from('reviews').insert({
      booking_id: bookingId,
      reviewer_id: user!.id,
      musician_id: booking!.musician_id,
      rating,
      comment: comment.trim() || null,
    });
    setLoading(false);
    if (error) { setError(error.message); return; }
    router.push('/client/bookings');
  }

  return (
    <div className="min-h-screen bg-bg-primary flex items-center justify-center px-4">
      <div className="w-full max-w-md">
        <div className="w-12 h-12 rounded-xl bg-status-warning/20 flex items-center justify-center text-2xl mb-8">⭐</div>
        <h1 className="text-4xl font-bold text-text-primary mb-1">Leave a Review</h1>
        <p className="text-text-muted mb-10">How was your experience?</p>

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Stars */}
          <div>
            <label className="block text-text-muted text-xs font-medium uppercase tracking-widest mb-4">Your Rating *</label>
            <div className="flex gap-3">
              {[1, 2, 3, 4, 5].map((star) => (
                <button key={star} type="button" onClick={() => setRating(star)}
                  className={`text-4xl transition-transform hover:scale-110 ${rating >= star ? 'text-status-warning' : 'text-border-default'}`}>
                  ★
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-text-muted text-xs font-medium uppercase tracking-widest mb-2">Comment (optional)</label>
            <textarea placeholder="Share your experience…" value={comment} onChange={(e) => setComment(e.target.value)} rows={4}
              className="w-full bg-bg-surface border border-border-default rounded-lg px-4 py-3 text-text-primary placeholder:text-text-muted focus:border-brand-primary transition-colors resize-none" />
          </div>

          {error && <p className="text-status-error text-sm">{error}</p>}

          <div className="space-y-3">
            <button type="submit" disabled={!rating || loading}
              className="w-full bg-brand-primary hover:bg-brand-dark disabled:opacity-40 text-text-primary font-semibold py-3 rounded-xl transition-colors">
              {loading ? 'Submitting…' : 'Submit Review'}
            </button>
            <button type="button" onClick={() => router.push('/client/bookings')}
              className="w-full text-text-muted hover:text-text-primary text-sm transition-colors py-2">
              Skip for now
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
