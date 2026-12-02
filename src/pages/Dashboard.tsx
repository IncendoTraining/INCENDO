import { Link } from 'react-router-dom';
import {
  ArrowRight,
  ChevronRight,
  PlayCircle,
  Library,
  MessageCircleQuestion,
  CheckCircle2,
  Lightbulb,
  FileText,
  Dumbbell,
} from 'lucide-react';
import { useAuth } from '@/lib/auth';
import { usePlanActivations } from '@/lib/hooks';
import { useEducationalContent } from '@/lib/learnHooks';
import { useMyQuestions } from '@/lib/askHenri';
import { classNames } from '@/lib/format';
import { Card, Spinner, Badge } from '@/components/ui';
import { InstallAppBanner } from '@/components/InstallApp';
import { CoachingEnquiryCard } from '@/components/CoachingEnquiryCard';
import { VideoMessagePromo } from '@/components/VideoMessagePromo';
import { TodaySessionCard } from '@/components/TodaySession';
import { TipCard } from '@/components/TipCard';
import { Thumb } from './Learn';
import type { EducationalContent } from '@/lib/learn';

export function DashboardPage() {
  const { user, profile } = useAuth();
  const { activations, loading: actLoading } = usePlanActivations();
  const { items: content, loading: contentLoading } = useEducationalContent();
  const { questions } = useMyQuestions(user?.id);

  if (actLoading || contentLoading) {
    return <div className="surface-page"><Spinner className="h-32" /></div>;
  }

  const firstName = profile?.first_name || 'Athlete';
  const articlesAndVideos = content.filter((c) => c.content_type !== 'tip');
  const featured: EducationalContent | undefined =
    articlesAndVideos.find((c) => c.featured) ?? articlesAndVideos[0];
  const tips = content.filter((c) => c.content_type === 'tip');
  // A stable "tip of the day": same tip all day for everyone, rotates daily.
  const dayOfYear = Math.floor((Date.now() - new Date(new Date().getFullYear(), 0, 0).getTime()) / 86400000);
  const dailyTip = tips.length > 0 ? tips[dayOfYear % tips.length] : null;
  const fullName = [profile?.first_name, profile?.last_name].filter(Boolean).join(' ') || '[your name]';
  const currentPlan = activations.find((a) => !a.is_completed && a.product)?.product?.name ?? null;
  const unseenAnswers = questions.filter((q) => !!q.answer && !q.answer_seen_at).length;

  const hour = new Date().getHours();
  const greeting = hour < 12 ? 'Good morning' : hour < 18 ? 'Good afternoon' : 'Good evening';
  const today = new Date().toLocaleDateString('en-ZA', { weekday: 'long', day: 'numeric', month: 'long' });

  return (
    <div className="surface-page space-y-10">
      {/* Welcome */}
      <div className="animate-fade-in relative overflow-hidden rounded-3xl border border-incendo-200 bg-gradient-to-br from-incendo-50 via-white to-white p-6 sm:p-8">
        <img
          src="/assets/images/flame-mark-white.png"
          alt=""
          aria-hidden="true"
          className={classNames(
            // Matches the bleed-off-the-edge positioning the "Find the plan for you" card
            // below uses for its own watermark icon (-right-6 -bottom-6).
            'absolute -right-6 -bottom-6 h-36 w-auto select-none transition-colors duration-700',
            unseenAnswers > 0
              // Lit up: constant brand coral, no pulse — a steady signal, not a flashing one.
              ? 'opacity-80 [filter:invert(56%)_sepia(90%)_saturate(2000%)_hue-rotate(324deg)_brightness(1.05)]'
              // Resting: same brand coral as the "Find the plan for you" watermark below
              // (text-incendo-500/[0.07]), just applied via filter since this is a raster
              // image rather than a tintable icon — same color, same 7% opacity.
              : 'opacity-[0.07] [filter:invert(56%)_sepia(90%)_saturate(2000%)_hue-rotate(324deg)_brightness(1.05)]',
          )}
        />
        <p className="relative text-xs font-semibold uppercase tracking-wide text-incendo-600">{today}</p>
        <p className="relative mt-1.5 text-base sm:text-lg text-ink-700">{greeting},</p>
        <h1 className="relative text-3xl sm:text-4xl font-extrabold mt-0.5 text-ink-950">{firstName}</h1>
        {unseenAnswers > 0 && (
          <Link
            to="/account"
            className="relative mt-3 inline-flex items-center gap-2 rounded-full border border-incendo-200 bg-white px-3.5 py-1.5 text-sm font-semibold text-incendo-700 shadow-sm transition-colors hover:bg-incendo-50"
          >
            <MessageCircleQuestion className="h-4 w-4" />
            {unseenAnswers === 1
              ? "Henri replied to your question"
              : `Henri replied to ${unseenAnswers} of your questions`}
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        )}
      </div>

      <InstallAppBanner />

      {/* Today's training */}
      <section>
        <SectionHeading title="Today's training" />
        {activations.filter((a) => !a.is_completed && a.product).length > 0 ? (
          <div className="grid lg:grid-cols-2 gap-4">
            {activations
              .filter((a) => !a.is_completed && a.product)
              .map((a) => <TodaySessionCard key={a.id} activation={a} />)}
          </div>
        ) : (
          <Card className="p-6 sm:p-8 text-center">
            <Dumbbell className="h-10 w-10 text-incendo-400 mx-auto" />
            <h3 className="mt-3 font-semibold text-lg">No active training plan yet</h3>
            <p className="mt-1 text-sm text-ink-800 max-w-md mx-auto">
              Your next race starts with the right plan. Choose the programme that fits your goals and start Week 1 today.
            </p>
            <div className="mt-5 flex justify-center gap-2 flex-wrap">
              <Link to="/plans" className="btn-primary text-sm">
                Find Your Plan <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </Card>
        )}
      </section>

      {/* Tip of the day */}
      {dailyTip && (
        <section className="animate-fade-in">
          <SectionHeading title="Tip of the day" />
          <TipCard tip={dailyTip} />
        </section>
      )}

      {/* Explore training plans */}
      <section>
        <SectionHeading title="Explore training plans" />
        <Link
          to="/plans"
          className="group relative block overflow-hidden rounded-2xl border border-incendo-200 bg-gradient-to-br from-incendo-50 via-white to-white p-6 sm:p-8 transition-all duration-300 hover:-translate-y-0.5 hover:shadow-lg hover:shadow-incendo-500/10"
        >
          <Library className="absolute -right-6 -bottom-6 h-40 w-40 text-incendo-500/[0.07] transition-transform duration-500 group-hover:scale-110" aria-hidden />
          <div className="relative flex flex-col sm:flex-row items-start sm:items-center gap-5">
            <div className="h-14 w-14 rounded-2xl bg-incendo-500 flex items-center justify-center shrink-0 shadow-lg shadow-incendo-500/30">
              <Library className="h-7 w-7 text-white" />
            </div>
            <div className="flex-1">
              <h3 className="text-xl font-extrabold text-ink-950">Find the plan for you</h3>
              <p className="text-sm text-ink-900 mt-1 max-w-xl leading-relaxed">
                Whether you are training for your first race or chasing a new personal best, there is a
                plan built by Henri Schoeman to get you to the start line ready and the finish line proud.
              </p>
              <div className="mt-3 flex flex-wrap gap-2">
                {['Every level', 'Week-by-week sessions', 'Built by an Olympic medallist'].map((t) => (
                  <span key={t} className="inline-flex items-center gap-1 rounded-full bg-white/80 border border-incendo-200 px-2.5 py-1 text-xs font-medium text-ink-800">
                    <CheckCircle2 className="h-3.5 w-3.5 text-incendo-500" /> {t}
                  </span>
                ))}
              </div>
            </div>
            <span className="btn-primary shrink-0">
              Browse Plans <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
            </span>
          </div>
        </Link>
      </section>

      {/* 1:1 coaching */}
      <section>
        <CoachingEnquiryCard athleteName={fullName} currentPlan={currentPlan} />
      </section>

      {/* Ask Henri */}
      <section>
        <SectionHeading title="Ask Henri" />
        <Link
          to="/ask-henri"
          className="group relative block overflow-hidden rounded-2xl border border-ink-200 bg-white p-6 sm:p-8 transition-all duration-300 hover:-translate-y-0.5 hover:border-incendo-300 hover:shadow-lg hover:shadow-ink-950/5"
        >
          <div className="absolute inset-y-0 left-0 w-1 bg-incendo-500 origin-top scale-y-0 transition-transform duration-500 group-hover:scale-y-100" aria-hidden />
          <div className="flex flex-col lg:flex-row lg:items-center gap-6">
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-3">
                <span className="h-11 w-11 rounded-xl bg-incendo-500/10 text-incendo-600 flex items-center justify-center shrink-0 transition-colors duration-300 group-hover:bg-incendo-500 group-hover:text-white">
                  <MessageCircleQuestion className="h-5 w-5" />
                </span>
                <h3 className="text-xl font-extrabold text-ink-950">Got a question? Ask Henri.</h3>
              </div>
              <p className="mt-3 text-sm text-ink-800 max-w-xl leading-relaxed">
                Stuck on a session, planning race week or chasing a new PB? Send Henri one focused
                question and get a straight, expert answer in your inbox.
              </p>
              <div className="mt-4 flex flex-wrap gap-2">
                {['Training sessions', 'Race prep', 'Nutrition', 'Recovery'].map((t) => (
                  <span key={t} className="rounded-full bg-ink-50 border border-ink-200 px-3 py-1 text-xs font-medium text-ink-800">{t}</span>
                ))}
              </div>
            </div>

            <div className="lg:w-80 shrink-0 space-y-2" aria-hidden>
              <div className="ml-auto max-w-[15rem] rounded-2xl rounded-br-md bg-ink-100 px-4 py-2.5 text-sm text-ink-900">
                I feel exhausted this week. Should I still do my long session?
              </div>
              <div className="flex items-end gap-2">
                <span className="h-7 w-7 rounded-full bg-incendo-500 text-white text-[11px] font-bold flex items-center justify-center shrink-0">HS</span>
                <div className="max-w-[17rem] rounded-2xl rounded-bl-md bg-incendo-500 px-4 py-2.5 text-sm leading-relaxed text-white">
                  Training isn't just about completing sessions. If you're unusually fatigued, struggling with sleep or feeling flat, adjusting the session may be the smarter decision. Sometimes recovery is the training you need.
                </div>
              </div>
            </div>
          </div>
          <span className="mt-6 inline-flex items-center gap-1 text-sm font-semibold text-incendo-600">
            Ask Your Question <ChevronRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
          </span>
        </Link>
        <div className="mt-4">
          <VideoMessagePromo />
        </div>
      </section>

      {/* Featured content */}
      {featured && (
        <section>
          <SectionHeading title="Featured content" />
          <Link to={`/learn/${featured.id}`} className="block">
            <Card hover className="overflow-hidden animate-fade-in">
              <div className="grid sm:grid-cols-3">
                <Thumb item={featured} className="h-40 sm:h-44 w-full" />
                <div className="p-5 sm:col-span-2 flex flex-col">
                  <Badge variant="flame">
                    {featured.content_type === 'video' ? <PlayCircle className="h-3 w-3" /> : featured.content_type === 'tip' ? <Lightbulb className="h-3 w-3" /> : <FileText className="h-3 w-3" />}
                    {featured.content_type === 'video' ? 'Watch' : featured.content_type === 'tip' ? 'Tip' : 'Read'}
                  </Badge>
                  <h3 className="text-xl font-bold mt-2">{featured.title}</h3>
                  {featured.description && (
                    <p className="mt-1 text-sm text-ink-800 line-clamp-2 flex-1">{featured.description}</p>
                  )}
                  <span className="mt-3 inline-flex items-center gap-1 text-sm font-semibold text-incendo-600">
                    Open in Learn <ChevronRight className="h-4 w-4" />
                  </span>
                </div>
              </div>
            </Card>
          </Link>
        </section>
      )}
    </div>
  );
}

function SectionHeading({ title }: { title: string }) {
  return (
    <div className="flex items-center gap-2 mb-4">
      <h2 className="text-xl sm:text-2xl font-bold">{title}</h2>
    </div>
  );
}
