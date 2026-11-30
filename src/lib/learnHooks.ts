import { useCallback, useEffect, useState } from 'react';
import { supabase } from './supabase';
import type { EducationalContent, AskHenriEnquiry } from './learn';

export function useEducationalContent(): {
  items: EducationalContent[];
  loading: boolean;
} {
  const [items, setItems] = useState<EducationalContent[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    supabase
      .from('educational_content')
      .select('*')
      .eq('published', true)
      .order('created_at', { ascending: false })
      .then(({ data }) => {
        if (!active) return;
        setItems((data ?? []) as EducationalContent[]);
        setLoading(false);
      });
    return () => { active = false; };
  }, []);

  return { items, loading };
}

export function useEducationalContentAdmin(): {
  items: EducationalContent[];
  loading: boolean;
  reload: () => void;
} {
  const [items, setItems] = useState<EducationalContent[]>([]);
  const [loading, setLoading] = useState(true);
  const [nonce, setNonce] = useState(0);

  useEffect(() => {
    let active = true;
    setLoading(true);
    supabase
      .from('educational_content')
      .select('*')
      .order('created_at', { ascending: false })
      .then(({ data }) => {
        if (!active) return;
        setItems((data ?? []) as EducationalContent[]);
        setLoading(false);
      });
    return () => { active = false; };
  }, [nonce]);

  return { items, loading, reload: () => setNonce((n) => n + 1) };
}

const ENQUIRY_VISIBLE_DAYS = 7;

export function useMyEnquiries(userId: string | null): {
  enquiries: AskHenriEnquiry[];
  loading: boolean;
  reload: () => void;
} {
  const [enquiries, setEnquiries] = useState<AskHenriEnquiry[]>([]);
  const [loading, setLoading] = useState(true);
  const [nonce, setNonce] = useState(0);

  const load = useCallback(async () => {
    if (!userId) {
      setEnquiries([]);
      setLoading(false);
      return;
    }
    setLoading(true);
    // Only the last 7 days are shown here — an answered question that is never opened
    // still ages out of the member's account after a week, same as an unanswered one.
    const since = new Date(Date.now() - ENQUIRY_VISIBLE_DAYS * 24 * 60 * 60 * 1000).toISOString();
    const { data } = await supabase
      .from('ask_henri_enquiries')
      .select('*')
      .eq('user_id', userId)
      .gte('created_at', since)
      .order('created_at', { ascending: false });
    setEnquiries((data ?? []) as AskHenriEnquiry[]);
    setLoading(false);
  }, [userId]);

  useEffect(() => {
    let active = true;
    load().then(() => { if (!active) return; });
    return () => { active = false; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [userId, nonce]);

  return { enquiries, loading, reload: () => setNonce((n) => n + 1) };
}

export function useEnquiriesAdmin(): {
  enquiries: AskHenriEnquiry[];
  loading: boolean;
  reload: () => void;
} {
  const [enquiries, setEnquiries] = useState<AskHenriEnquiry[]>([]);
  const [loading, setLoading] = useState(true);
  const [nonce, setNonce] = useState(0);

  useEffect(() => {
    let active = true;
    setLoading(true);
    supabase
      .from('ask_henri_enquiries')
      .select('*')
      .order('created_at', { ascending: false })
      .then(({ data }) => {
        if (!active) return;
        setEnquiries((data ?? []) as AskHenriEnquiry[]);
        setLoading(false);
      });
    return () => { active = false; };
  }, [nonce]);

  return { enquiries, loading, reload: () => setNonce((n) => n + 1) };
}
