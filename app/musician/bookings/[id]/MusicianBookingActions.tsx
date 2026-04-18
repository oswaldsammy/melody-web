'use client';

import { useRouter } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';

export function MusicianBookingActions({ bookingId, status }: { bookingId: string; status: string }) {
  const router = useRouter();

  async function call(fnName: string) {
    const supabase = createClient();
    const { data: { session } } = await supabase.auth.getSession();
    const res = await fetch(`${process.env.NEXT_PUBLIC_SUPABASE_URL}/functions/v1/${fnName}`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${session!.access_token}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ booking_id: bookingId }),
    });
    if (res.ok) router.refresh();
    else alert((await res.json()).error);
  }

  return (
    <div className="space-y-3">
      {status === 'pending' && (
        <>
          <button onClick={() => call('confirm-booking')}
            className="w-full bg-brand-primary hover:bg-brand-dark text-text-primary font-semibold py-3 rounded-xl transition-colors">
            Accept Booking
          </button>
          <button onClick={() => confirm('Decline this booking?') && call('cancel-booking')}
            className="w-full bg-status-error/10 hover:bg-status-error/20 border border-status-error/30 text-status-error font-semibold py-3 rounded-xl transition-colors">
            Decline
          </button>
        </>
      )}
      {status === 'confirmed' && (
        <button onClick={() => call('complete-booking')}
          className="w-full bg-brand-primary hover:bg-brand-dark text-text-primary font-semibold py-3 rounded-xl transition-colors">
          Mark as Completed
        </button>
      )}
    </div>
  );
}
