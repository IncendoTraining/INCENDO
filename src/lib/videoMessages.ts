import { useCallback, useEffect, useState } from 'react';
import { supabase } from './supabase';

export const VIDEO_PRICE_LABEL = 'R1,500';
export const MAX_VIDEO_DETAILS = 1000;
export const MIN_VIDEO_DETAILS = 20;

export type VideoOccasion = 'race_motivation' | 'training' | 'advice' | 'birthday' | 'fan' | 'other';
export type VideoRequestStatus = 'pending_payment' | 'paid' | 'in_progress' | 'delivered' | 'cancelled';

export const VIDEO_OCCASIONS: { id: VideoOccasion; label: string; eventLabel: string; prompt: string }[] = [
  { id: 'race_motivation', label: 'Race motivation', eventLabel: 'Race name', prompt: 'e.g. Fire me up for my first 70.3 in Durban. I am nervous about the swim and want to finish strong on the run.' },
  { id: 'training', label: 'Training', eventLabel: 'Goal or event', prompt: 'e.g. Keep me motivated through my build block. I struggle with early morning sessions.' },
  { id: 'advice', label: 'Advice', eventLabel: 'Goal or event', prompt: 'e.g. Share your best tips for pacing the bike so I still have legs for the run.' },
  { id: 'birthday', label: 'Birthday', eventLabel: 'Occasion', prompt: 'e.g. Wish my husband Sam a happy 40th. He has just started triathlon and you are his hero.' },
  { id: 'fan', label: 'Fan message', eventLabel: 'Occasion', prompt: 'e.g. A shout-out for my son Liam (12) who watched you race in Rio and now swims every day.' },
  { id: 'other', label: 'Something else', eventLabel: 'Occasion', prompt: 'Tell Henri exactly what you would like him to say.' },
];

export function occasionLabel(id: string) {
  return VIDEO_OCCASIONS.find((o) => o.id === id)?.label ?? 'Video message';
}

export interface VideoRequest {
  id: string;
  user_id: string;
  occasion: VideoOccasion;
  recipient_name: string;
  name_pronunciation: string | null;
  from_name: string | null;
  event_name: string | null;
  event_date: string | null;
  details: string;
  delivery_email: string;
  status: VideoRequestStatus;
  created_at: string;
  paid_at: string | null;
  due_by: string | null;
  delivered_at: string | null;
  video_storage_path: string | null;
  video_uploaded_at: string | null;
}

export function useMyVideoRequests(userId: string | undefined) {
  const [items, setItems] = useState<VideoRequest[]>([]);
  const [error, setError] = useState('');

  const reload = useCallback(async () => {
    if (!userId) return;
    const { data, error: err } = await supabase
      .from('video_requests')
      .select('*')
      .eq('user_id', userId)
      .neq('status', 'pending_payment')
      .order('created_at', { ascending: false });
    if (err) { setError('We could not load your video requests.'); return; }
    setError('');
    setItems((data ?? []) as VideoRequest[]);
  }, [userId]);

  useEffect(() => { reload(); }, [reload]);

  return { items, error, reload };
}

export function formatDay(iso: string) {
  return new Date(iso).toLocaleDateString('en-ZA', { day: 'numeric', month: 'long', year: 'numeric' });
}

// Private bucket + short-lived signed URL: the storage policy only signs for
// the request's own owner or an admin (see migration 0062).
export async function getVideoDownloadUrl(storagePath: string): Promise<string | null> {
  const { data, error } = await supabase.storage.from('client-videos').createSignedUrl(storagePath, 300, { download: true });
  if (error || !data?.signedUrl) return null;
  return data.signedUrl;
}
