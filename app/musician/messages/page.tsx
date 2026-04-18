import Link from 'next/link';
import { createClient } from '@/lib/supabase/server';

export default async function MusicianMessages() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  const { data: conversations } = await supabase
    .from('conversations')
    .select(`*, client:profiles(full_name)`)
    .eq('musician_id', user!.id)
    .order('created_at', { ascending: false });

  return (
    <div className="max-w-2xl mx-auto px-6 py-8">
      <h1 className="text-3xl font-bold text-text-primary mb-6">Messages</h1>

      {!conversations?.length ? (
        <div className="text-center py-20">
          <p className="text-5xl mb-4">💬</p>
          <p className="text-text-muted text-lg">No conversations yet</p>
        </div>
      ) : (
        <div className="space-y-2">
          {conversations.map((c) => (
            <Link key={c.id} href={`/musician/messages/${c.id}`}
              className="flex items-center gap-4 bg-bg-surface border border-border-default rounded-2xl px-5 py-4 hover:border-brand-primary/50 transition-colors">
              <div className="w-11 h-11 rounded-full bg-indigo-500/20 flex items-center justify-center text-xl shrink-0">👤</div>
              <div className="flex-1 min-w-0">
                <p className="text-text-primary font-semibold">{(c as any).client?.full_name ?? 'Client'}</p>
                <p className="text-text-muted text-sm">Tap to open conversation</p>
              </div>
              <span className="text-text-muted">›</span>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
