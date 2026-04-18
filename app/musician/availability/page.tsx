import { createClient } from '@/lib/supabase/server';
import { AvailabilityCalendar } from './AvailabilityCalendar';

export default async function AvailabilityPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  const { data: blocks } = await supabase
    .from('availability')
    .select('*')
    .eq('musician_id', user!.id)
    .eq('is_blocked', true);

  const blockedDates = (blocks ?? []).map((b) => b.starts_at.split('T')[0]);

  return (
    <div className="max-w-2xl mx-auto px-6 py-8">
      <h1 className="text-3xl font-bold text-text-primary mb-2">Availability</h1>
      <p className="text-text-muted mb-8">Click a date to block or unblock it</p>
      <AvailabilityCalendar musicianId={user!.id} initialBlockedDates={blockedDates} />
    </div>
  );
}
