export type EducationalContentType = 'video' | 'article' | 'tip';

export interface EducationalContent {
  id: string;
  content_type: EducationalContentType;
  category: string;
  title: string;
  description: string | null;
  body: string | null;
  youtube_url: string | null;
  thumbnail_url: string | null;
  featured: boolean;
  published: boolean;
  created_at: string;
}

export type EnquiryStatus = 'new' | 'answered' | 'resolved';

export interface AskHenriEnquiry {
  id: string;
  user_id: string | null;
  name: string;
  email: string;
  subject: string;
  category: string;
  message: string;
  status: EnquiryStatus;
  answer: string | null;
  answered_at: string | null;
  answer_seen_at: string | null;
  created_at: string;
}

export const LEARN_CATEGORIES = [
  'Swimming',
  'Cycling',
  'Running',
  'Triathlon',
  'Strength & Conditioning',
  'Training Principles',
  'Nutrition & Hydration',
  'Race Preparation',
  'Race Strategy',
  'Recovery',
  'Injury Prevention',
  'Mental Performance',
  'Beginner Advice',
] as const;

export const ENQUIRY_CATEGORIES = [
  'Training question',
  'Training plan support',
  'Race preparation',
  'Nutrition',
  'Coaching enquiry',
  'Other',
] as const;

// Extract the YouTube video id from any common watch/share/embed URL shape.
export function youtubeId(url: string | null | undefined): string | null {
  if (!url) return null;
  try {
    const u = new URL(url);
    if (u.hostname === 'youtu.be') return u.pathname.slice(1) || null;
    if (u.hostname.includes('youtube.com')) {
      if (u.pathname.startsWith('/embed/') || u.pathname.startsWith('/shorts/')) {
        return u.pathname.split('/')[2] || null;
      }
      return u.searchParams.get('v');
    }
    return null;
  } catch {
    return null;
  }
}
