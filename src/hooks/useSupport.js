import { useState, useCallback, useEffect } from 'react';
import { supabase } from '../lib/supabaseClient';
import { useAuth } from './useAuth';

export const useSupport = (reportId, initialCount = 0) => {
  const { user } = useAuth();
  const [supported, setSupported] = useState(false);
  const [count, setCount] = useState(initialCount);
  const [loading, setLoading] = useState(false);

  // Check if current user has already supported this report
  useEffect(() => {
    if (!user || !reportId) return;
    supabase
      .from('supports')
      .select('user_id')
      .eq('report_id', reportId)
      .eq('user_id', user.id)
      .maybeSingle()
      .then(({ data }) => setSupported(!!data));
  }, [user, reportId]);

  // Sync count when initialCount prop changes
  useEffect(() => {
    setCount(initialCount);
  }, [initialCount]);

  const toggleSupport = useCallback(async () => {
    if (!user || loading) return;
    setLoading(true);

    // Optimistic update
    const wasSupported = supported;
    setSupported(!wasSupported);
    setCount(prev => wasSupported ? prev - 1 : prev + 1);

    try {
      if (wasSupported) {
        const { error } = await supabase
          .from('supports')
          .delete()
          .eq('report_id', reportId)
          .eq('user_id', user.id);
        if (error) throw error;
      } else {
        const { error } = await supabase
          .from('supports')
          .insert({ report_id: reportId, user_id: user.id });
        if (error) throw error;
      }
    } catch (err) {
      // Revert on error
      console.error('toggleSupport error:', err.message);
      setSupported(wasSupported);
      setCount(prev => wasSupported ? prev + 1 : prev - 1);
    } finally {
      setLoading(false);
    }
  }, [user, reportId, supported, loading]);

  return { supported, count, toggleSupport, loading };
};
