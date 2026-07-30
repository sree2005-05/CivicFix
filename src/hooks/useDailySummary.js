import { useCallback, useEffect, useState } from 'react';
import { supabase } from '../lib/supabaseClient';
export const useDailySummary = () => {
  const [summary, setSummary] = useState(null); const [loading, setLoading] = useState(true);
  const fetchSummary = useCallback(async () => { setLoading(true); const { data } = await supabase.from('daily_summaries').select('*').order('summary_date', { ascending: false }).limit(1).maybeSingle(); setSummary(data); setLoading(false); }, []);
  useEffect(() => { fetchSummary(); }, [fetchSummary]); return { summary, loading, refetch: fetchSummary };
};
