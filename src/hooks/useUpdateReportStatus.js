import { useState } from 'react';
import { supabase } from '../lib/supabaseClient';

export const useUpdateReportStatus = () => {
  const [updating, setUpdating] = useState(false);
  const [error, setError] = useState(null);
  const updateStatus = async (reportId, status) => {
    setUpdating(true); setError(null);
    const { data, error: updateError } = await supabase.from('reports').update({ status }).eq('id', reportId).select().single();
    setUpdating(false);
    if (updateError) { setError(updateError.message); throw updateError; }
    return data;
  };
  return { updateStatus, updating, error };
};
