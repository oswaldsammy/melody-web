import Link from 'next/link';
import { createClient } from '@/lib/supabase/server';
import { formatCurrency } from '@/lib/format';

export default async function MusicianDashboard() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  const [{ data: profile }, { data: bookings }] = await Promise.all([
    supabase.from('profiles').select('full_name').eq('id', user!.id).single(),
    supabase.from('bookings').select(`*, client:profiles(full_name)`).eq('musician_id', user!.id).order('event_date'),
  ]);

  const pending = bookings?.filter((b) => b.status === 'pending') ?? [];
  const confirmed = bookings?.filter((b) => b.status === 'confirmed') ?? [];
  const thisMonthEarnings = bookings
    ?.filter((b) => b.status === 'completed' && new Date(b.event_date).getMonth() === new Date().getMonth())
    .reduce((sum, b) => sum + b.musician_payout, 0) ?? 0;

  return (
    <div className="max-w-4xl mx-auto px-6 py-8">
      <h1 className="text-3xl font-bold text-text-primary mb-1">Dashboard</h1>
      <p className="text-text-muted mb-8">Welcome back, {profile?.full_name?.split(' ')[0]}</p>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-4 mb-8">
        <div className="bg-bg-surface border border-border-default rounded-xl p-5">
          <p className="text-text-muted text-sm mb-1">This Month</p>
          <p className="text-brand-primary text-2xl font-bold">{formatCurrency(thisMonthEarnings)}</p>
        </div>
        <div className="bg-bg-surface border border-border-default rounded-xl p-5">
          <p className="text-text-muted text-sm mb-1">Pending</p>
          <p className="text-status-warning text-2xl font-bold">{pending.length}</p>
        </div>
        <div className="bg-bg-surface border border-border-default rounded-xl p-5">
          <p className="text-text-muted text-sm mb-1">Confirmed</p>
          <p className="text-status-success text-2xl font-bold">{confirmed.length}</p>
        </div>
      </div>

      {/* Pending requests */}
      {pending.length > 0 && (
        <div className="mb-8">
          <h2 className="text-text-primary font-semibold mb-3">Pending Requests</h2>
          <div className="space-y-2">
            {pending.map((b) => (
              <Link key={b.id} href={`/musician/bookings/${b.id}`}
                className="flex items-center justify-between bg-bg-surface border border-status-warning/30 rounded-xl p-4 hover:border-status-warning/60 transition-colors">
                <div>
                  <p className="text-text-primary font-medium">{(b as any).client?.full_name}</p>
                  <p className="text-text-muted text-sm">{b.event_type} · {new Date(b.event_date).toLocaleDateString()}</p>
                </div>
                <div className="text-right">
                  <p className="text-brand-primary font-semibold">{formatCurrency(b.musician_payout)}</p>
                  <span className="text-xs bg-status-warning/20 text-status-warning px-2 py-0.5 rounded">pending</span>
                </div>
              </Link>
            ))}
          </div>
        </div>
      )}

      {/* Upcoming confirmed */}
      {confirmed.length > 0 && (
        <div>
          <h2 className="text-text-primary font-semibold mb-3">Next Gig</h2>
          <Link href={`/musician/bookings/${confirmed[0].id}`}
            className="flex items-center justify-between bg-bg-surface border border-status-success/30 rounded-xl p-4 hover:border-status-success/60 transition-colors">
            <div>
              <p className="text-text-primary font-medium">{confirmed[0].event_type}</p>
              <p className="text-text-muted text-sm">{new Date(confirmed[0].event_date).toLocaleString()}</p>
              {confirmed[0].location && <p className="text-text-muted text-xs">{confirmed[0].location}</p>}
            </div>
            <span className="text-xs bg-status-success/20 text-status-success px-2 py-0.5 rounded">confirmed</span>
          </Link>
        </div>
      )}

      {pending.length === 0 && confirmed.length === 0 && (
        <div className="text-center py-16">
          <p className="text-5xl mb-4">🎸</p>
          <p className="text-text-muted text-lg">No upcoming bookings</p>
          <p className="text-text-muted text-sm mt-1">Make sure your profile is visible to clients</p>
        </div>
      )}
    </div>
  );
}
