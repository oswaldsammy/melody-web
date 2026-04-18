import { createClient } from '@/lib/supabase/server';
import { SignOutButton } from '@/components/SignOutButton';

export default async function ClientProfile() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  const { data: profile } = await supabase.from('profiles').select('*').eq('id', user!.id).single();

  return (
    <div className="max-w-md mx-auto px-6 py-8">
      <h1 className="text-3xl font-bold text-text-primary mb-6">Profile</h1>

      <div className="flex items-center gap-4 mb-8">
        <div className="w-16 h-16 rounded-full bg-indigo-500/20 flex items-center justify-center text-3xl">👤</div>
        <div>
          <p className="text-text-primary text-xl font-semibold">{profile?.full_name}</p>
          <p className="text-text-muted text-sm">{profile?.location ?? 'No location set'}</p>
        </div>
      </div>

      <div className="bg-bg-surface border border-border-default rounded-xl p-5 mb-6 space-y-3">
        <div className="flex justify-between text-sm">
          <span className="text-text-muted">Email</span>
          <span className="text-text-primary">{user?.email}</span>
        </div>
        <div className="flex justify-between text-sm">
          <span className="text-text-muted">Role</span>
          <span className="text-text-primary capitalize">{profile?.role}</span>
        </div>
        {profile?.location && (
          <div className="flex justify-between text-sm">
            <span className="text-text-muted">Location</span>
            <span className="text-text-primary">{profile.location}</span>
          </div>
        )}
      </div>

      <SignOutButton />
    </div>
  );
}
