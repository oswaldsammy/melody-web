import Link from 'next/link';

const FEATURES = [
  { icon: '🔍', title: 'Discover Talent', desc: 'Filter by genre, type, location, and hourly rate to find your perfect match.' },
  { icon: '📅', title: 'Book Instantly', desc: 'Send a request in seconds. Get confirmed and handle everything in one place.' },
  { icon: '💬', title: 'Message Directly', desc: 'Real-time chat with musicians to discuss every detail before the big day.' },
  { icon: '⭐', title: 'Verified Reviews', desc: 'Honest ratings from real clients so you always know what you\'re booking.' },
  { icon: '🎸', title: 'All Musician Types', desc: 'Solo artists, bands, session musicians, DJs, and music teachers — all here.' },
  { icon: '🛡️', title: 'Secure Bookings', desc: 'Every booking is logged, tracked, and protected on both sides.' },
];

const TYPES = [
  { icon: '🎤', label: 'Solo Artists' },
  { icon: '🎸', label: 'Bands' },
  { icon: '🎹', label: 'Session Musicians' },
  { icon: '🎓', label: 'Music Teachers' },
];

export default function Home() {
  return (
    <div className="min-h-screen bg-bg-primary text-text-primary overflow-x-hidden">

      {/* Nav */}
      <nav className="fixed top-0 inset-x-0 z-50 border-b border-border/50 bg-bg-primary/80 backdrop-blur-xl">
        <div className="max-w-6xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-brand flex items-center justify-center text-lg font-bold shadow-lg shadow-brand/30">♪</div>
            <span className="font-bold text-lg tracking-tight">Melody</span>
          </div>
          <div className="flex items-center gap-2">
            <Link href="/sign-in" className="px-4 py-2 text-sm text-text-secondary hover:text-text-primary transition-colors rounded-lg hover:bg-bg-elevated">
              Sign in
            </Link>
            <Link href="/sign-up" className="px-4 py-2 text-sm font-semibold bg-brand hover:bg-brand-hover text-white rounded-lg transition-colors shadow-lg shadow-brand/20">
              Get started
            </Link>
          </div>
        </div>
      </nav>

      {/* Hero */}
      <section className="relative pt-32 pb-24 px-6 flex flex-col items-center text-center overflow-hidden">
        {/* Background glow */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[800px] h-[500px] bg-brand/10 rounded-full blur-3xl glow-pulse pointer-events-none" />
        <div className="absolute top-20 left-1/4 w-64 h-64 bg-purple-600/8 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute top-20 right-1/4 w-64 h-64 bg-indigo-400/8 rounded-full blur-3xl pointer-events-none" />

        <div className="relative">
          <div className="inline-flex items-center gap-2 bg-brand-subtle border border-brand/20 rounded-full px-4 py-1.5 mb-8 text-sm text-brand-light font-medium">
            <span className="w-1.5 h-1.5 rounded-full bg-brand animate-pulse" />
            Live music for every occasion
          </div>

          <h1 className="text-5xl sm:text-6xl md:text-7xl font-bold leading-[1.08] tracking-tight mb-6 max-w-3xl">
            Hire the perfect
            <br />
            <span className="bg-gradient-to-r from-brand-light via-brand to-purple-500 bg-clip-text text-transparent">
              musician
            </span>
            {' '}for your event
          </h1>

          <p className="text-text-secondary text-lg md:text-xl max-w-xl mb-10 leading-relaxed">
            Connect with thousands of verified musicians. Browse, book, and manage everything — in one beautiful platform.
          </p>

          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <Link href="/sign-up" className="px-8 py-4 bg-brand hover:bg-brand-hover text-white font-semibold rounded-xl transition-all shadow-xl shadow-brand/25 hover:shadow-brand/40 hover:-translate-y-0.5 text-base">
              Find a Musician
            </Link>
            <Link href="/explore" className="px-8 py-4 bg-bg-elevated hover:bg-bg-overlay border border-border text-text-primary font-semibold rounded-xl transition-all hover:-translate-y-0.5 text-base">
              Browse Musicians
            </Link>
          </div>

          {/* Floating type pills */}
          <div className="flex flex-wrap justify-center gap-3 mt-12">
            {TYPES.map((t) => (
              <div key={t.label} className="flex items-center gap-2 bg-bg-surface border border-border rounded-full px-4 py-2 text-sm text-text-secondary">
                <span>{t.icon}</span>
                <span>{t.label}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Social proof bar */}
      <div className="border-y border-border/50 py-5 px-6">
        <div className="max-w-4xl mx-auto flex flex-wrap items-center justify-center gap-8 text-text-secondary text-sm">
          {[
            { value: '10,000+', label: 'Musicians' },
            { value: '50,000+', label: 'Bookings' },
            { value: '4.9★', label: 'Avg Rating' },
            { value: '180+', label: 'Cities' },
          ].map((s) => (
            <div key={s.label} className="flex items-center gap-2">
              <span className="text-text-primary font-bold text-lg">{s.value}</span>
              <span>{s.label}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Features */}
      <section className="py-24 px-6">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-14">
            <h2 className="text-3xl md:text-4xl font-bold mb-4">Everything you need to book live music</h2>
            <p className="text-text-secondary text-lg max-w-xl mx-auto">From discovery to performance — we handle the details.</p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {FEATURES.map((f) => (
              <div key={f.title} className="bg-bg-surface border border-border rounded-2xl p-6 hover:border-brand/40 transition-colors group">
                <div className="w-11 h-11 rounded-xl bg-brand-subtle border border-brand/20 flex items-center justify-center text-xl mb-4 group-hover:scale-110 transition-transform">
                  {f.icon}
                </div>
                <h3 className="text-text-primary font-semibold text-base mb-2">{f.title}</h3>
                <p className="text-text-secondary text-sm leading-relaxed">{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-20 px-6">
        <div className="max-w-2xl mx-auto">
          <div className="relative bg-gradient-to-br from-brand/20 via-bg-surface to-purple-900/20 border border-brand/20 rounded-3xl p-10 text-center overflow-hidden">
            <div className="absolute inset-0 bg-gradient-to-br from-brand/5 to-transparent pointer-events-none" />
            <div className="relative">
              <p className="text-4xl mb-5">🎵</p>
              <h2 className="text-3xl font-bold mb-4">Ready to make some noise?</h2>
              <p className="text-text-secondary mb-8">Join thousands of clients and musicians on Melody.</p>
              <div className="flex flex-col sm:flex-row gap-3 justify-center">
                <Link href="/sign-up?role=client" className="px-6 py-3 bg-brand hover:bg-brand-hover text-white font-semibold rounded-xl transition-colors shadow-lg shadow-brand/20">
                  Book a Musician
                </Link>
                <Link href="/sign-up?role=musician" className="px-6 py-3 bg-bg-elevated hover:bg-bg-overlay border border-border text-text-primary font-semibold rounded-xl transition-colors">
                  Join as Musician
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-border py-8 px-6">
        <div className="max-w-6xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 rounded bg-brand flex items-center justify-center text-xs">♪</div>
            <span className="font-semibold text-sm">Melody</span>
          </div>
          <p className="text-text-secondary text-sm">© 2025 Melody. All rights reserved.</p>
        </div>
      </footer>
    </div>
  );
}
