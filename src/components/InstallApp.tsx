import { useEffect, useState, type ReactNode } from 'react';
import { Share, SquarePlus, CheckCircle2, EllipsisVertical, Smartphone, X, Download, Ellipsis } from 'lucide-react';
import { Card } from '@/components/ui';
import { classNames } from '@/lib/format';
import { useInstallApp, type DevicePlatform } from '@/lib/installApp';

const DISMISS_KEY = 'incendo-install-hint-dismissed';

type Tab = 'ios' | 'android';

const STEPS: Record<Tab, { icon: ReactNode; title: string; text: ReactNode }[]> = {
  ios: [
    {
      icon: <Share className="h-5 w-5" />,
      title: 'Tap the Share button',
      text: (
        <>
          In Safari, tap the Share icon in the toolbar. If you don&rsquo;t see it, tap{' '}
          <Ellipsis className="inline h-4 w-4 -mt-0.5" aria-label="more" /> first, then Share.
        </>
      ),
    },
    {
      icon: <SquarePlus className="h-5 w-5" />,
      title: 'Choose “Add to Home Screen”',
      text: 'Scroll down the list of options if you need to — it’s usually below the row of apps.',
    },
    {
      icon: <CheckCircle2 className="h-5 w-5" />,
      title: 'Tap “Add”',
      text: 'INCENDO now appears on your Home Screen and opens full-screen, just like an app.',
    },
  ],
  android: [
    {
      icon: <EllipsisVertical className="h-5 w-5" />,
      title: 'Open the browser menu',
      text: 'In Chrome, tap the three dots in the top-right corner of the screen.',
    },
    {
      icon: <SquarePlus className="h-5 w-5" />,
      title: 'Tap “Add to Home screen”',
      text: 'On some phones this is called “Install app”.',
    },
    {
      icon: <CheckCircle2 className="h-5 w-5" />,
      title: 'Confirm with “Install” or “Add”',
      text: 'INCENDO now appears on your Home Screen and opens full-screen, just like an app.',
    },
  ],
};

export function InstallGuideModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { platform, canPromptInstall, promptInstall } = useInstallApp();
  const [tab, setTab] = useState<Tab>(platform === 'android' ? 'android' : 'ios');

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', onKey);
      document.body.style.overflow = prev;
    };
  }, [open, onClose]);

  if (!open) return null;

  const install = async () => {
    if (await promptInstall()) onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-ink-950/50 backdrop-blur-sm animate-fade-in"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="install-guide-title"
    >
      <div
        className="w-full sm:max-w-md bg-white rounded-t-3xl sm:rounded-3xl shadow-xl p-6 pb-[max(1.5rem,env(safe-area-inset-bottom))]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mx-auto mb-4 h-1 w-10 rounded-full bg-ink-200 sm:hidden" />
        <div className="flex items-start gap-4">
          <img src="/assets/images/icon-512.png" alt="" className="h-14 w-14 rounded-2xl shadow-sm shrink-0" />
          <div className="flex-1 min-w-0">
            <h2 id="install-guide-title" className="text-lg font-bold text-ink-950 leading-tight">Add INCENDO to your Home Screen</h2>
            <p className="mt-1 text-sm text-ink-700">Open your training in one tap — no app store needed.</p>
          </div>
          <button onClick={onClose} className="btn-ghost p-2 -mr-2 -mt-1" aria-label="Close">
            <X className="h-5 w-5" />
          </button>
        </div>

        {canPromptInstall ? (
          <button onClick={install} className="btn-primary w-full mt-6">
            <Download className="h-4 w-4" /> Install the app
          </button>
        ) : (
          <>
            <div className="mt-6 grid grid-cols-2 gap-1 rounded-xl bg-ink-100 p-1" role="tablist">
              {(['ios', 'android'] as Tab[]).map((t) => (
                <button
                  key={t}
                  role="tab"
                  aria-selected={tab === t}
                  onClick={() => setTab(t)}
                  className={classNames(
                    'rounded-lg py-2 text-sm font-semibold transition-all',
                    tab === t ? 'bg-white text-ink-950 shadow-sm' : 'text-ink-700 hover:text-ink-950',
                  )}
                >
                  {t === 'ios' ? 'iPhone & iPad' : 'Android'}
                </button>
              ))}
            </div>
            <ol key={tab} className="mt-5 space-y-4 animate-fade-in">
              {STEPS[tab].map((s, i) => (
                <li key={s.title} className="flex gap-4">
                  <div className="relative h-10 w-10 shrink-0 rounded-xl bg-incendo-500/10 text-incendo-600 flex items-center justify-center">
                    {s.icon}
                    <span className="absolute -top-1.5 -left-1.5 h-5 w-5 rounded-full bg-ink-950 text-white text-[11px] font-bold flex items-center justify-center">
                      {i + 1}
                    </span>
                  </div>
                  <div className="pt-0.5">
                    <p className="text-sm font-semibold text-ink-950">{s.title}</p>
                    <p className="mt-0.5 text-sm text-ink-700 leading-relaxed">{s.text}</p>
                  </div>
                </li>
              ))}
            </ol>
            {tab === 'ios' && platform === 'ios' && (
              <p className="mt-5 rounded-xl bg-ink-50 px-4 py-3 text-xs text-ink-700">
                Tip: this works best in Safari. If you opened this link inside another app (like Instagram or WhatsApp), open it in Safari first.
              </p>
            )}
          </>
        )}
      </div>
    </div>
  );
}

function isMobile(platform: DevicePlatform) {
  return platform === 'ios' || platform === 'android';
}

export function InstallAppBanner() {
  const { platform, isStandalone, canPromptInstall } = useInstallApp();
  const [dismissed, setDismissed] = useState(() => localStorage.getItem(DISMISS_KEY) === '1');
  const [open, setOpen] = useState(false);

  if (isStandalone || dismissed || !(isMobile(platform) || canPromptInstall)) return null;

  const dismiss = () => {
    localStorage.setItem(DISMISS_KEY, '1');
    setDismissed(true);
  };

  return (
    <>
      <Card className="relative p-4 sm:p-5 flex items-center gap-4 overflow-hidden animate-fade-in border-ink-200">
        <div className="h-12 w-12 rounded-2xl bg-ink-950 flex items-center justify-center shrink-0">
          <Smartphone className="h-6 w-6 text-incendo-400" />
        </div>
        <div className="flex-1 min-w-0 pr-6">
          <h3 className="text-sm font-bold text-ink-950">Get the INCENDO app</h3>
          <p className="mt-0.5 text-xs sm:text-sm text-ink-700">Add it to your Home Screen for one-tap access to your training.</p>
          <button onClick={() => setOpen(true)} className="mt-2 text-sm font-semibold text-incendo-600 hover:text-incendo-700 transition-colors">
            Show me how
          </button>
        </div>
        <button onClick={dismiss} className="absolute top-2 right-2 p-2 rounded-lg text-ink-500 hover:text-ink-900 hover:bg-ink-100 transition-colors" aria-label="Dismiss">
          <X className="h-4 w-4" />
        </button>
      </Card>
      <InstallGuideModal open={open} onClose={() => setOpen(false)} />
    </>
  );
}

export function InstallAppCard() {
  const { isStandalone } = useInstallApp();
  const [open, setOpen] = useState(false);

  return (
    <>
      <Card className="p-5 flex items-center gap-4">
        <div className="h-10 w-10 rounded-xl bg-incendo-500/10 flex items-center justify-center shrink-0">
          <Smartphone className="h-5 w-5 text-incendo-600" />
        </div>
        <div className="flex-1 min-w-0">
          <h3 className="text-sm font-semibold text-ink-900">Home Screen app</h3>
          <p className="mt-0.5 text-sm text-ink-700">
            {isStandalone ? 'You’re using INCENDO from your Home Screen.' : 'Add INCENDO to your phone’s Home Screen for one-tap access.'}
          </p>
        </div>
        {isStandalone ? (
          <CheckCircle2 className="h-5 w-5 text-success-600 shrink-0" />
        ) : (
          <button onClick={() => setOpen(true)} className="btn-secondary text-sm shrink-0">How to</button>
        )}
      </Card>
      <InstallGuideModal open={open} onClose={() => setOpen(false)} />
    </>
  );
}
