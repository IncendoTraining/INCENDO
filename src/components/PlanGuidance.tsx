import { Gauge, ShieldCheck, Apple, Info } from 'lucide-react';
import type { PlanGuidance } from '@/lib/types';
import { Card } from '@/components/ui';

export function PlanGuidanceSections({ guidance }: { guidance: PlanGuidance }) {
  const { effort_guide, safety, nutrition } = guidance;
  if (!effort_guide?.length && !safety?.length && !nutrition?.length) return null;
  return (
    <div className="space-y-4">
      {effort_guide && effort_guide.length > 0 && (
        <Card className="p-5 sm:p-6">
          <GuidanceHeading icon={Gauge} title="Effort guide" subtitle="RPE = rate of perceived exertion, out of 10." />
          <div className="mt-4 overflow-hidden rounded-xl border border-ink-200">
            <table className="w-full text-sm">
              <thead className="bg-ink-50 text-left text-xs uppercase tracking-wider text-ink-700">
                <tr><th className="px-4 py-2.5 font-semibold">RPE</th><th className="px-4 py-2.5 font-semibold">Feel</th><th className="px-4 py-2.5 font-semibold hidden sm:table-cell">Talk test</th></tr>
              </thead>
              <tbody className="divide-y divide-ink-100">
                {effort_guide.map((r, i) => (
                  <tr key={r.rpe} className="align-top">
                    <td className="px-4 py-3">
                      <span className={`inline-flex min-w-[44px] justify-center rounded-full px-2 py-0.5 text-xs font-bold ${i === 0 ? 'bg-success-500/15 text-success-600' : i === 1 ? 'bg-warning-500/15 text-warning-600' : 'bg-error-500/15 text-error-600'}`}>{r.rpe}</span>
                    </td>
                    <td className="px-4 py-3 text-ink-950 font-medium">
                      {r.feel}
                      <p className="sm:hidden mt-0.5 text-xs font-normal text-ink-700">{r.talk}</p>
                    </td>
                    <td className="px-4 py-3 text-ink-800 hidden sm:table-cell">{r.talk}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      )}
      <div className="grid lg:grid-cols-2 gap-4">
        {safety && safety.length > 0 && (
          <Card className="p-5 sm:p-6">
            <GuidanceHeading icon={ShieldCheck} title="Safety" />
            <BulletList items={safety} />
          </Card>
        )}
        {nutrition && nutrition.length > 0 && (
          <Card className="p-5 sm:p-6">
            <GuidanceHeading icon={Apple} title="Nutrition & recovery" />
            <BulletList items={nutrition} />
          </Card>
        )}
      </div>
    </div>
  );
}

export function PlanDisclaimer({ text }: { text?: string }) {
  if (!text) return null;
  return (
    <div className="flex items-start gap-3 rounded-xl border border-ink-200 bg-ink-50 px-4 py-3">
      <Info className="h-4 w-4 text-ink-700 shrink-0 mt-0.5" />
      <p className="text-xs text-ink-700 leading-relaxed"><span className="font-semibold text-ink-900">Disclaimer. </span>{text}</p>
    </div>
  );
}

function GuidanceHeading({ icon: Icon, title, subtitle }: { icon: typeof Gauge; title: string; subtitle?: string }) {
  return (
    <div className="flex items-start gap-3">
      <div className="h-9 w-9 rounded-xl bg-incendo-500/10 flex items-center justify-center shrink-0">
        <Icon className="h-4.5 w-4.5 text-incendo-600" />
      </div>
      <div>
        <h3 className="font-semibold text-ink-950">{title}</h3>
        {subtitle && <p className="text-xs text-ink-700 mt-0.5">{subtitle}</p>}
      </div>
    </div>
  );
}

function BulletList({ items }: { items: string[] }) {
  return (
    <ul className="mt-4 space-y-2.5">
      {items.map((t) => (
        <li key={t} className="flex gap-2.5 text-sm text-ink-800 leading-relaxed">
          <span className="mt-2 h-1.5 w-1.5 rounded-full bg-incendo-500 shrink-0" />
          <span>{t}</span>
        </li>
      ))}
    </ul>
  );
}
