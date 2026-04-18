'use client';

import { useRouter } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';

export function SignOutButton() {
  const router = useRouter();
  async function handleSignOut() {
    const supabase = createClient();
    await supabase.auth.signOut();
    router.push('/sign-in');
    router.refresh();
  }
  return (
    <button onClick={handleSignOut}
      className="w-full bg-status-error/10 hover:bg-status-error/20 border border-status-error/30 text-status-error font-semibold py-3 rounded-xl transition-colors">
      Sign Out
    </button>
  );
}
