import { useCallback, useEffect, useState } from 'react';
import { supabase } from '../lib/supabaseClient';
export const useDailySummary = () => {
  const [summary, setSummary] = useState(null); const [loading, setLoading] = useState(true); const [error, setError] = useState(null);
  const fetchSummary = useCallback(async () => { setLoading(true); setError(null); const { data, error: fetchError } = await supabase.from('daily_summaries').select('*').order('summary_date', { ascending: false }).limit(1).maybeSingle(); setSummary(data); setError(fetchError?.message || null); setLoading(false); }, []);
  useEffect(() => { fetchSummary(); }, [fetchSummary]); return { summary, loading, error, refetch: fetchSummary };
};
