import { useState } from 'react';
import { ArrowRight, Check, Copy, Flag, Mail, Target, TriangleAlert, ClipboardList } from 'lucide-react';

const COACHING_EMAIL = 'info@incendocoaching.com';

const PROMPTS = [
  { icon: Target, label: 'Your goal' },
  { icon: Flag, label: 'Race you are preparing for' },
  { icon: ClipboardList, label: 'Your current plan' },
  { icon: TriangleAlert, label: 'What you are struggling with' },
];

interface Props {
  athleteName: string;
  currentPlan: string | null;
}

function buildBody({ athleteName, currentPlan }: Props) {
  return [
    'Hi Henri,',
    '',
    "I'd love to find out more about personalised 1:1 coaching with you.",
    '',
    'My goal:',
    '[e.g. finish my first sprint triathlon, set a new PB, qualify for a championship]',
    '',
    "Race I'm preparing for (name and date):",
    '[e.g. Durban 70.3, September 2027]',
    '',
    `Current plan: ${currentPlan ?? '[the plan or training I am currently doing]'}`,
    '',
    'Current training (hours or sessions per week):',
    '[e.g. 6 to 8 hours, 7 sessions]',
    '',
    "What I'm struggling with in my training:",
    '[e.g. swim technique, run pacing, fitting training around work, staying consistent]',
    '',
    'Anything else you should know (injuries, experience, availability):',
    '',
    '',
    'Thanks,',
    athleteName,
  ].join('\r\n');
}

export function CoachingEnquiryCard(props: Props) {
  const email = COACHING_EMAIL;
  const [copied, setCopied] = useState(false);

  const href = `mailto:${email}?subject=${encodeURIComponent(`1:1 Coaching Enquiry - ${props.athleteName}`)}&body=${encodeURIComponent(buildBody(props))}`;

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(email);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  return (
    <div className="relative overflow-hidden rounded-3xl border border-incendo-200 bg-gradient-to-br from-incendo-50 via-white to-white p-6 sm:p-8 animate-fade-in">
      <div className="absolute inset-0 bg-[radial-gradient(70%_60%_at_100%_0%,rgba(255,87,87,0.12),transparent_60%)]" />
      <div className="absolute -right-12 -bottom-16 h-48 w-48 rounded-full border-[16px] border-incendo-500/10" />
      <div className="relative">
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-incendo-600">1:1 Coaching</p>
        <h3 className="mt-2 font-display text-2xl sm:text-3xl font-extrabold uppercase leading-tight text-balance text-ink-950">
          Want more than a plan?
        </h3>
        <p className="mt-3 text-sm sm:text-base text-ink-800 leading-relaxed max-w-xl">
          Get training built around you, your race and your life, with Henri in your corner. Send a
          quick email. We've already written most of it for you, so just fill in the gaps.
        </p>

        <ul className="mt-5 grid grid-cols-2 gap-2 max-w-xl">
          {PROMPTS.map(({ icon: Icon, label }) => (
            <li key={label} className="flex items-center gap-2 rounded-xl bg-white border border-ink-200 px-3 py-2.5 text-xs sm:text-sm text-ink-900">
              <Icon className="h-4 w-4 text-incendo-600 shrink-0" /> {label}
            </li>
          ))}
        </ul>

        <div className="mt-6 flex flex-col sm:flex-row sm:items-center gap-3">
          <a href={href} className="btn-primary group">
            <Mail className="h-4 w-4" /> Email Henri
            <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
          </a>
          <button
            onClick={copy}
            className="inline-flex items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm text-ink-800 hover:text-ink-950 hover:bg-ink-950/5 transition-colors"
          >
            {copied ? <Check className="h-4 w-4 text-success-600" /> : <Copy className="h-4 w-4" />}
            {copied ? 'Email copied' : email}
          </button>
        </div>
      </div>
    </div>
  );
}
