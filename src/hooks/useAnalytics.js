import { useCallback, useEffect, useState } from 'react';
import { supabase } from '../lib/supabaseClient';

export const useAnalytics = (days = 30) => {
  const [data, setData] = useState({ categories: [], volume: [], resolution: null, reports: [] });
  const [loading, setLoading] = useState(true); const [error, setError] = useState(null);
  const fetchAnalytics = useCallback(async () => {
    setLoading(true); setError(null);
    const [categories, volume, resolution, reports] = await Promise.all([
      supabase.rpc('analytics_category_breakdown', { days_back: days }), supabase.rpc('analytics_daily_volume', { days_back: days }),
      supabase.rpc('analytics_resolution_rate', { days_back: days }), supabase.from('reports').select('id,title,priority,latitude,longitude,image_url').not('latitude', 'is', null).not('longitude', 'is', null).limit(500),
    ]);
    const failed = [categories, volume, resolution, reports].find((item) => item.error);
    if (failed) setError(failed.error.message); else setData({ categories: categories.data || [], volume: volume.data || [], resolution: resolution.data?.[0] || { total: 0, resolved: 0 }, reports: reports.data || [] });
    setLoading(false);
  }, [days]);
  useEffect(() => { fetchAnalytics(); }, [fetchAnalytics]);
  return { ...data, loading, error, refetch: fetchAnalytics };
};
