'use client';

import { useRouter } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';

export function BookingActions({ bookingId, status }: { bookingId: string; status: string }) {
  const router = useRouter();

  async function handleComplete() {
    if (!confirm('Mark as complete and release payment?')) return;
    const supabase = createClient();
    const { data: { session } } = await supabase.auth.getSession();
    await fetch(`${process.env.NEXT_PUBLIC_SUPABASE_URL}/functions/v1/complete-booking`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${session!.access_token}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ booking_id: bookingId }),
    });
    router.push(`/review/${bookingId}`);
  }

  async function handleCancel() {
    if (!confirm('Cancel this booking?')) return;
    const supabase = createClient();
    const { data: { session } } = await supabase.auth.getSession();
    await fetch(`${process.env.NEXT_PUBLIC_SUPABASE_URL}/functions/v1/cancel-booking`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${session!.access_token}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ booking_id: bookingId }),
    });
    router.refresh();
  }

  return (
    <div className="space-y-3">
      {status === 'confirmed' && (
        <button onClick={handleComplete}
          className="w-full bg-brand-primary hover:bg-brand-dark text-text-primary font-semibold py-3 rounded-xl transition-colors">
          Mark as Completed
        </button>
      )}
      {['pending', 'confirmed'].includes(status) && (
        <button onClick={handleCancel}
          className="w-full bg-status-error/10 hover:bg-status-error/20 text-status-error font-semibold py-3 rounded-xl border border-status-error/30 transition-colors">
          Cancel Booking
        </button>
      )}
    </div>
  );
}
