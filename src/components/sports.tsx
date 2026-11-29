import {
  Waves,
  Bike,
  Footprints,
  Dumbbell,
  Moon,
  Repeat,
  Trophy,
  type LucideIcon,
} from 'lucide-react';
import type { Sport } from '@/lib/types';

export const SPORT_META: Record<Sport, { label: string; icon: LucideIcon; color: string; bg: string }> = {
  swim: { label: 'Swim', icon: Waves, color: 'text-sky-400', bg: 'bg-sky-500/15' },
  bike: { label: 'Bike', icon: Bike, color: 'text-incendo-600', bg: 'bg-incendo-500/10' },
  run: { label: 'Run', icon: Footprints, color: 'text-emerald-400', bg: 'bg-emerald-500/15' },
  strength: { label: 'Strength', icon: Dumbbell, color: 'text-violet-400', bg: 'bg-violet-500/15' },
  recovery: { label: 'Recovery', icon: Moon, color: 'text-teal-400', bg: 'bg-teal-500/15' },
  rest: { label: 'Rest', icon: Moon, color: 'text-ink-700', bg: 'bg-ink-50' },
  brick: { label: 'Brick', icon: Repeat, color: 'text-amber-400', bg: 'bg-amber-500/15' },
  race: { label: 'Race', icon: Trophy, color: 'text-incendo-600', bg: 'bg-incendo-500/10' },
};
