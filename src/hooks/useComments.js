import { useState, useCallback, useEffect } from 'react';
import { supabase } from '../lib/supabaseClient';
import { useAuth } from './useAuth';

export const useComments = (reportId) => {
  const { user } = useAuth();
  const [comments, setComments] = useState([]);
  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState(null);

  const fetchComments = useCallback(async () => {
    if (!reportId) return;
    setLoading(true);
    setError(null);
    try {
      const { data, error: fetchErr } = await supabase
        .from('comments')
        .select('*, profiles(name, avatar_url)')
        .eq('report_id', reportId)
        .order('created_at', { ascending: true });
      if (fetchErr) throw fetchErr;
      setComments(data || []);
    } catch (err) {
      console.error('useComments fetchComments error:', err.message);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [reportId]);

  const addComment = useCallback(async (text, imageFile = null) => {
    if (!user || !reportId || !text.trim()) return;
    setSubmitting(true);
    try {
      let image_url = null;

      // Upload optional image attachment
      if (imageFile) {
        const ext = imageFile.name.split('.').pop() || 'jpg';
        const fileName = `${user.id}/comments/${Date.now()}.${ext}`;
        const { error: uploadErr } = await supabase.storage
          .from('report-images')
          .upload(fileName, imageFile, { cacheControl: '3600', upsert: false });
        if (uploadErr) throw uploadErr;
        const { data: urlData } = supabase.storage.from('report-images').getPublicUrl(fileName);
        image_url = urlData.publicUrl;
      }

      const { error: insertErr } = await supabase
        .from('comments')
        .insert({ report_id: reportId, user_id: user.id, comment: text.trim(), image_url });
      if (insertErr) throw insertErr;

      // Re-fetch to get profile joined comment
      await fetchComments();
    } catch (err) {
      console.error('useComments addComment error:', err.message);
      throw err;
    } finally {
      setSubmitting(false);
    }
  }, [user, reportId, fetchComments]);

  useEffect(() => {
    fetchComments();
  }, [fetchComments]);

  return { comments, loading, submitting, error, addComment, refetch: fetchComments };
};
