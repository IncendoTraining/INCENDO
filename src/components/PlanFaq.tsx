import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ChevronDown, HelpCircle, MessageCircle } from 'lucide-react';
import { Card } from '@/components/ui';

const FAQS: { q: string; a: string }[] = [
  {
    q: 'Which plan is right for me?',
    a: 'Each plan shows its level, length and disciplines. Pick the one that matches your race distance and how much training you are doing right now. If you are unsure, ask Henri and he will point you in the right direction.',
  },
  {
    q: 'Do I need an account to use the free plan?',
    a: 'Yes. Browsing the plan list is open to everyone, but opening a plan — including the free one — needs a free account so your progress is saved. Tap "Join Free" to create one in a few seconds, then open the plan again.',
  },
  {
    q: 'How do I pay for a plan?',
    a: 'Open the plan and tap the buy button. You pay once, securely by card in ZAR, and the plan unlocks in your account straight after payment.',
  },
  {
    q: 'I have an access code. Where do I enter it?',
    a: 'Open the plan the code is for and scroll to "Have an access code?". Enter the code and the plan unlocks right away.',
  },
  {
    q: 'How does a plan work once I start?',
    a: 'Your plan is laid out week by week, with every session explained. Tick off sessions as you complete them and your progress is saved in My Training.',
  },
  {
    q: 'Can I follow more than one plan?',
    a: 'Yes. You can have several plans running at once, and each one keeps its own progress.',
  },
  {
    q: 'I started my plan halfway through the week. Can I start on a Monday instead?',
    a: 'Yes. Your plan follows the calendar from the week you start it, so starting midweek means you join Week 1 partway through. To begin fresh, exit the plan from the plan page and start it again on Monday. It will then begin from Day 1 of Week 1. Exiting clears any sessions you have ticked off, so this works best early on.',
  },
  {
    q: 'How long do I have access to a plan I bought?',
    a: 'Your access starts the day you start the plan and lasts for the full length of the plan plus 3 extra weeks, so a 24-week plan is yours for 27 weeks. The plan page shows the date your access ends. After that, buy the plan again to start a new training period.',
  },
  {
    q: 'What if I need to stop a plan?',
    a: 'You can exit a plan at any time from the plan page and start it again later, as long as your access has not ended. Exiting and restarting does not reset your access end date.',
  },
  {
    q: 'Can I buy a personal video message without an account?',
    a: 'Yes, a video message from Henri is the one thing you can buy as a guest, no account needed. Pay, and the finished video is sent to your email. Everything else — training plans, question packs — needs a free account first.',
  },
];

export function PlanFaq() {
  const [open, setOpen] = useState<number | null>(0);

  return (
    <section className="animate-fade-in grid lg:grid-cols-[1fr_2fr] gap-6 lg:gap-10">
      <div>
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-incendo-600">FAQ</p>
        <h2 className="text-2xl sm:text-3xl font-extrabold mt-1 text-ink-950">Questions about plans</h2>
        <p className="mt-2 text-sm text-ink-800">Everything you need to know before you start training.</p>
        <Link
          to="/ask-henri"
          className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-incendo-600 hover:text-incendo-700 transition-colors"
        >
          <MessageCircle className="h-4 w-4" />
          Still unsure? Ask Henri
        </Link>
      </div>

      <Card className="divide-y divide-ink-100 overflow-hidden">
        {FAQS.map((item, i) => {
          const isOpen = open === i;
          return (
            <div key={item.q}>
              <button
                type="button"
                onClick={() => setOpen(isOpen ? null : i)}
                aria-expanded={isOpen}
                className="w-full flex items-center gap-3 px-5 py-4 text-left hover:bg-ink-50 transition-colors"
              >
                <HelpCircle className={`h-5 w-5 shrink-0 transition-colors ${isOpen ? 'text-incendo-500' : 'text-ink-400'}`} />
                <span className="flex-1 text-sm sm:text-base font-semibold text-ink-950">{item.q}</span>
                <ChevronDown className={`h-5 w-5 shrink-0 text-ink-600 transition-transform duration-300 ${isOpen ? 'rotate-180' : ''}`} />
              </button>
              <div className={`grid transition-all duration-300 ease-out ${isOpen ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'}`}>
                <div className="overflow-hidden">
                  <p className="px-5 pb-5 pl-[3.25rem] text-sm text-ink-800 leading-relaxed">{item.a}</p>
                </div>
              </div>
            </div>
          );
        })}
      </Card>
    </section>
  );
}
