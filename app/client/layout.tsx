import { redirect } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import { Navbar } from '@/components/Navbar';

export default async function ClientLayout({ children }: { children: React.ReactNode }) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect('/sign-in');

  const { data: profile } = await supabase.from('profiles').select('role, full_name').eq('id', user.id).single();
  if (profile?.role === 'musician') redirect('/musician/dashboard');

  return (
    <div className="min-h-screen bg-bg-primary flex flex-col">
      <Navbar role="client" fullName={profile?.full_name} />
      <main className="flex-1">{children}</main>
    </div>
  );
}
