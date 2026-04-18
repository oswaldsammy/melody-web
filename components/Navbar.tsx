'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';

interface NavbarProps {
  role?: 'client' | 'musician';
  fullName?: string;
}

const clientLinks = [
  { href: '/client/explore', label: 'Explore', icon: '🔍' },
  { href: '/client/bookings', label: 'Bookings', icon: '📅' },
  { href: '/client/messages', label: 'Messages', icon: '💬' },
  { href: '/client/profile', label: 'Profile', icon: '👤' },
];

const musicianLinks = [
  { href: '/musician/dashboard', label: 'Dashboard', icon: '📊' },
  { href: '/musician/bookings', label: 'Bookings', icon: '📅' },
  { href: '/musician/messages', label: 'Messages', icon: '💬' },
  { href: '/musician/availability', label: 'Calendar', icon: '🗓️' },
  { href: '/musician/profile', label: 'Profile', icon: '👤' },
];

export function Navbar({ role, fullName }: NavbarProps) {
  const pathname = usePathname();
  const router = useRouter();
  const links = role === 'musician' ? musicianLinks : clientLinks;

  async function handleSignOut() {
    const supabase = createClient();
    await supabase.auth.signOut();
    router.push('/sign-in');
    router.refresh();
  }

  const initials = fullName?.split(' ').map(w => w[0]).join('').slice(0, 2).toUpperCase() ?? '?';

  return (
    <header className="sticky top-0 z-50 border-b border-border bg-bg-primary/90 backdrop-blur-xl">
      <div className="max-w-6xl mx-auto px-6 flex items-center h-16 gap-8">
        {/* Logo */}
        <Link href="/" className="flex items-center gap-2 shrink-0 group">
          <div className="w-8 h-8 rounded-lg bg-brand flex items-center justify-center text-sm font-bold shadow-md shadow-brand/20 group-hover:shadow-brand/40 transition-shadow">♪</div>
          <span className="font-bold text-base hidden sm:block">Melody</span>
        </Link>

        {/* Nav links */}
        <nav className="flex items-center gap-1 flex-1 overflow-x-auto scrollbar-hide">
          {links.map((l) => {
            const active = pathname.startsWith(l.href);
            return (
              <Link key={l.href} href={l.href}
                className={`flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm font-medium whitespace-nowrap transition-all ${
                  active
                    ? 'bg-brand-subtle text-brand-light'
                    : 'text-text-secondary hover:text-text-primary hover:bg-bg-elevated'
                }`}>
                <span className="text-xs">{l.icon}</span>
                {l.label}
              </Link>
            );
          })}
        </nav>

        {/* User */}
        <div className="flex items-center gap-3 shrink-0">
          <button onClick={handleSignOut}
            className="text-text-secondary hover:text-error text-sm transition-colors hidden sm:block">
            Sign out
          </button>
          <div className="w-8 h-8 rounded-full bg-brand-subtle border border-brand/30 flex items-center justify-center text-xs font-bold text-brand-light shrink-0">
            {initials}
          </div>
        </div>
      </div>
    </header>
  );
}
