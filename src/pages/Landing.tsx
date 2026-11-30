import { useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight, Flame, GraduationCap, Timer, Dumbbell, MessageCircleQuestion, Video, CalendarDays, CheckCircle2 } from 'lucide-react';
import { Logo } from '@/components/Logo';
import { Card } from '@/components/ui';
import { useAuth } from '@/lib/auth';
import { useProducts } from '@/lib/hooks';
import { isFreePlan, priceLabel } from '@/lib/plans';
import type { Product } from '@/lib/types';

// `tag` marks what's already open to browse today, with no account. Everything else here
// still needs the free account to use (tracking progress, sending a question, activating a
// plan) — the /signup page spells that distinction out explicitly.
const FEATURES = [
  { icon: GraduationCap, title: 'Free training advice', text: 'Short, practical videos and articles from Henri on swim, bike, run and racing.', tag: 'Browse free', to: '/learn' },
  { icon: Timer, title: 'Structured training plans', text: 'Week-by-week programmes from beginner starter blocks to 70.3. Browse the library free; sign up to start one.', tag: 'Browse free', to: '/plans' },
  { icon: MessageCircleQuestion, title: 'Ask Henri', text: 'Send Henri your training questions and get expert answers by email. Your first question is free.', tag: 'Browse free', to: '/ask-henri' },
  { icon: Dumbbell, title: 'Your personal training area', text: 'Track every week and session, and pick up right where you left off.' },
  { icon: Video, title: 'Personal video messages', text: 'Race-day motivation or a birthday surprise, recorded by Henri.' },
];

// Teaser shows the free starter plan plus the 18-week Beginner 70.3 plan, in that order,
// then fills any remaining slots with whatever else is active — deliberately leaving out
// the 12-week Foundations plan here so the 18-week plan gets the spotlight instead.
const TEASER_SLUGS = ['beginner-triathlon-4-week-starter', 'beginner-70-3-18-week'];

function pickTeaserProducts(products: Product[], count: number): Product[] {
  const bySlug = (slug: string) => products.find((p) => p.slug === slug);
  const picked = TEASER_SLUGS.map(bySlug).filter((p): p is Product => !!p);
  const rest = products.filter((p) => !picked.includes(p));
  return [...picked, ...rest].slice(0, count);
}

// Short, clean pitch page — no forms here. "Join Free" / "Log In" both go to the dedicated
// /signup page, which is where the actual account creation and login forms live.
export function LandingPage() {
  const { session, profile, loading } = useAuth();
  const navigate = useNavigate();
  const { products } = useProducts();

  useEffect(() => {
    if (!loading && session) {
      navigate(profile?.role === 'admin' ? '/admin' : '/dashboard', { replace: true });
    }
  }, [loading, session, profile, navigate]);

  return (
    <div className="min-h-screen flex flex-col">
      <div className="bg-incendo-radial">
        <header className="px-4 sm:px-6 lg:px-8 py-5">
          <div className="max-w-6xl mx-auto flex items-center justify-between gap-4">
            <Logo className="h-10 w-auto shrink-0" />
            <nav className="hidden sm:flex items-center gap-1">
              <Link to="/learn" className="rounded-lg px-3 py-2 text-sm font-medium text-ink-800 hover:text-ink-950 hover:bg-white/60 transition-colors">Learn</Link>
              <Link to="/plans" className="rounded-lg px-3 py-2 text-sm font-medium text-ink-800 hover:text-ink-950 hover:bg-white/60 transition-colors">Training Plans</Link>
              <Link to="/ask-henri" className="rounded-lg px-3 py-2 text-sm font-medium text-ink-800 hover:text-ink-950 hover:bg-white/60 transition-colors">Ask Henri</Link>
            </nav>
          </div>
        </header>

        {/* Hero */}
        <section className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pt-1 sm:pt-2">
          <div className="animate-fade-in">
            <div className="relative w-full overflow-hidden rounded-2xl shadow-card">
              <img
                src="/assets/images/hero-1671.webp"
                srcSet="/assets/images/hero-900.webp 900w, /assets/images/hero-1671.webp 1671w"
                sizes="(min-width: 1152px) 1104px, 100vw"
                width={1671}
                height={941}
                fetchPriority="high"
                decoding="async"
                alt="Athlete running at sunset"
                className="w-full h-64 sm:h-80 lg:h-96 object-cover object-[68%_center]"
              />
              <div className="absolute inset-0 bg-gradient-to-r from-ink-950/85 via-ink-950/45 to-transparent" />
              <div className="absolute inset-0 bg-gradient-to-t from-ink-950/60 via-transparent to-transparent sm:hidden" />
              <div className="absolute inset-0 flex items-end sm:items-center">
                <div className="px-6 sm:px-10 lg:px-12 pb-7 sm:pb-0 max-w-2xl">
                  <p className="inline-flex items-center gap-2 text-xs sm:text-sm font-semibold uppercase tracking-[0.18em] text-incendo-300 [text-shadow:0_1px_8px_rgba(0,0,0,0.4)]">
                    <span className="h-px w-6 bg-incendo-400" aria-hidden /> Swim. Bike. Run.
                  </p>
                  <h1 className="mt-3 text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight text-white leading-[1.05] [text-shadow:0_2px_12px_rgba(0,0,0,0.4)]">
                    Train smarter.<br />
                    <span className="text-incendo-400">Race stronger.</span>
                  </h1>
                  <p className="mt-3 hidden sm:block text-base text-white/85 max-w-md leading-relaxed [text-shadow:0_1px_8px_rgba(0,0,0,0.4)]">
                    From your first sprint to your first 70.3, with coaching from an Olympic medallist.
                  </p>
                  <div className="mt-5 hidden sm:flex gap-3">
                    <Link to="/signup" className="btn-primary">
                      Join Free <ArrowRight className="h-4 w-4" />
                    </Link>
                    <Link to="/signup" className="inline-flex items-center gap-2 rounded-xl border border-white/40 bg-white/10 px-5 py-2.5 text-sm font-semibold text-white backdrop-blur transition-colors hover:bg-white/20">
                      Log In
                    </Link>
                  </div>
                </div>
              </div>
            </div>
            <div className="mt-6">
              <div className="inline-flex items-center gap-1.5 chip bg-incendo-500/10 text-incendo-700 border border-incendo-500/30">
                <Flame className="h-3.5 w-3.5" /> Created by Henri Schoeman | Olympic Medallist
              </div>
              <p className="mt-4 text-base sm:text-lg text-ink-800 leading-relaxed max-w-xl">
                Expert advice, structured plans and direct access to Henri. Everything you need to
                learn, train and race with confidence, whatever level you are starting from.
              </p>
              <div className="mt-5 flex sm:hidden gap-3">
                <Link to="/signup" className="btn-primary">Join Free <ArrowRight className="h-4 w-4" /></Link>
                <Link to="/signup" className="btn-secondary">Log In</Link>
              </div>
            </div>
          </div>
        </section>

        <main className="flex-1 px-4 sm:px-6 lg:px-8 pb-16">
          {/* What's inside */}
          <div className="max-w-6xl mx-auto pt-12 lg:pt-16">
            <p className="text-xs uppercase tracking-[0.2em] font-bold text-incendo-600 mb-4">What's inside</p>
            <div className="grid sm:grid-cols-2 gap-3">
              {FEATURES.map((f) => {
                const content = (
                  <>
                    <span className="h-10 w-10 rounded-xl bg-incendo-500/10 text-incendo-600 flex items-center justify-center shrink-0 transition-colors duration-300 group-hover:bg-incendo-500 group-hover:text-white">
                      <f.icon className="h-5 w-5" />
                    </span>
                    <span className="min-w-0">
                      <span className="flex items-center gap-2 text-sm font-semibold text-ink-950">
                        {f.title}
                        {f.tag && <span className="rounded-full bg-success-500/10 px-2 py-0.5 text-[11px] font-semibold text-success-700">{f.tag}</span>}
                      </span>
                      <span className="block text-sm text-ink-700 leading-relaxed">{f.text}</span>
                    </span>
                  </>
                );
                const className = 'group flex items-start gap-4 rounded-2xl border border-ink-200 bg-white px-4 py-3.5 transition-all duration-300 hover:border-incendo-300 hover:shadow-card hover:-translate-y-0.5';
                return f.to ? (
                  <Link key={f.title} to={f.to} className={className}>{content}</Link>
                ) : (
                  <div key={f.title} className={className}>{content}</div>
                );
              })}
            </div>
            <div className="mt-6 text-center">
              <Link to="/signup" className="btn-primary">
                Create your free account <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>

          {/* Available plans */}
          {products.length > 0 && (
            <div className="max-w-6xl mx-auto mt-16 lg:mt-20">
              <div className="text-center mb-8">
                <p className="text-xs uppercase tracking-[0.2em] font-bold text-incendo-600">Training plans</p>
                <h2 className="mt-2 text-2xl sm:text-3xl font-bold text-ink-950">Find the plan for you</h2>
                <p className="mt-2 text-sm text-ink-800 max-w-md mx-auto">
                  Browse every plan free, no account needed. Sign up to start the free plan or unlock a paid one.
                </p>
              </div>
              <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
                {pickTeaserProducts(products, 3).map((p) => {
                  const free = isFreePlan(p) || p.price_cents <= 0;
                  return (
                    <Link key={p.id} to={`/plans/${p.id}`}>
                      <Card className="group p-6 flex flex-col h-full transition-all duration-300 hover:-translate-y-1 hover:shadow-lg hover:border-incendo-300">
                        <div className="flex items-start justify-between mb-4">
                          <div className="h-11 w-11 rounded-xl bg-incendo-500/10 flex items-center justify-center transition-colors duration-300 group-hover:bg-incendo-500">
                            <Flame className="h-5 w-5 text-incendo-600 transition-colors duration-300 group-hover:text-white" />
                          </div>
                          <span className={free
                            ? 'rounded-full bg-incendo-500 px-2.5 py-1 text-xs font-bold text-white'
                            : 'rounded-full bg-ink-950 px-2.5 py-1 text-xs font-bold text-white tabular-nums'}>
                            {free ? 'FREE' : priceLabel(p)}
                          </span>
                        </div>
                        <h3 className="font-semibold text-ink-950 text-lg">{p.name}</h3>
                        {p.description && <p className="mt-1 text-sm text-ink-800 flex-1 line-clamp-4">{p.description}</p>}
                        <div className="mt-3 flex items-center gap-3 text-xs text-ink-600">
                          <span className="flex items-center gap-1.5"><CalendarDays className="h-3.5 w-3.5" /> {p.duration_weeks} weeks</span>
                          {p.pdf_storage_path && <span className="flex items-center gap-1.5"><CheckCircle2 className="h-3.5 w-3.5 text-success-600" /> Training guide</span>}
                        </div>
                        <span className="btn-secondary mt-5 w-full text-sm justify-center">
                          View plan <ArrowRight className="h-4 w-4" />
                        </span>
                      </Card>
                    </Link>
                  );
                })}
              </div>
              {products.length > 3 && (
                <div className="mt-6 text-center">
                  <Link to="/plans" className="btn-secondary">
                    View all plans <ArrowRight className="h-4 w-4" />
                  </Link>
                </div>
              )}
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
