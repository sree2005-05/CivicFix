import { useState, useEffect, useCallback } from 'react';
import { supabase } from '../lib/supabaseClient';
import { useAuth } from './useAuth';

export const useVerification = (reportId, onUpdate) => {
  const { user } = useAuth();
  const [userVerification, setUserVerification] = useState(null); // 'exists', 'resolved', or null
  const [loading, setLoading] = useState(false);

  const fetchUserVerification = useCallback(async () => {
    if (!user || !reportId) return;
    try {
      const { data, error } = await supabase
        .from('verifications')
        .select('type')
        .eq('report_id', reportId)
        .eq('user_id', user.id);

      if (error) throw error;
      if (data && data.length > 0) {
        setUserVerification(data[0].type);
      } else {
        setUserVerification(null);
      }
    } catch (err) {
      console.error('Error fetching user verification:', err.message);
    }
  }, [user, reportId]);

  useEffect(() => {
    fetchUserVerification();
  }, [fetchUserVerification]);

  const verify = useCallback(async (type) => {
    if (!user) return;
    setLoading(true);
    try {
      const current = userVerification;

      if (current === type) {
        // Toggle off: delete the row
        const { error } = await supabase
          .from('verifications')
          .delete()
          .eq('report_id', reportId)
          .eq('user_id', user.id)
          .eq('type', type);
        
        if (error) throw error;
        setUserVerification(null);
      } else {
        // Toggle on different / new:
        // First delete any existing verification by this user for this report (exists or resolved)
        if (current) {
          await supabase
            .from('verifications')
            .delete()
            .eq('report_id', reportId)
            .eq('user_id', user.id)
            .eq('type', current);
        }
        
        // Then insert the new type
        const { error } = await supabase
          .from('verifications')
          .insert({
            report_id: reportId,
            user_id: user.id,
            type: type
          });

        if (error) throw error;
        setUserVerification(type);
      }
      
      // Callback to parent to trigger refresh of count sums
      if (onUpdate) {
        await onUpdate();
      }
    } catch (err) {
      console.error('Error setting verification:', err.message);
    } finally {
      setLoading(false);
    }
  }, [user, reportId, userVerification, onUpdate]);

  return { userVerification, verify, loading, refetch: fetchUserVerification };
};
