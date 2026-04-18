import { redirect } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import { Navbar } from '@/components/Navbar';

export default async function MusicianLayout({ children }: { children: React.ReactNode }) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect('/sign-in');

  const { data: profile } = await supabase.from('profiles').select('role, full_name').eq('id', user.id).single();
  if (profile?.role === 'client') redirect('/client/explore');

  return (
    <div className="min-h-screen bg-bg-primary flex flex-col">
      <Navbar role="musician" fullName={profile?.full_name} />
      <main className="flex-1">{children}</main>
    </div>
  );
}
