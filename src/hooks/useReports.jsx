import { useState, useCallback } from 'react';
import { supabase } from '../lib/supabaseClient';
import { useAuth } from './useAuth';

export const useReports = () => {
  const { user } = useAuth();
  const [reports, setReports] = useState([]);
  const [feedReports, setFeedReports] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  // Fetch reports submitted by the logged-in resident
  const fetchMyReports = useCallback(async () => {
    if (!user) return;
    setLoading(true);
    setError(null);
    try {
      const { data, error: fetchErr } = await supabase
        .from('reports')
        .select('*')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false });

      if (fetchErr) throw fetchErr;
      setReports(data || []);
    } catch (err) {
      console.error('Error fetching my reports:', err.message);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [user]);

  // Fetch all reports for the Community Feed (public view)
  const fetchAllReports = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const { data, error: fetchErr } = await supabase
        .from('reports')
        .select(`
          *,
          profiles!reports_user_id_fkey (
            name,
            avatar_url
          )
        `)
        .order('created_at', { ascending: false });

      if (fetchErr) throw fetchErr;
      setFeedReports(data || []);
    } catch (err) {
      console.error('Error fetching all reports:', err.message);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  // Upload the image file to 'report-images' bucket and return its public URL
  const uploadReportImage = useCallback(async (file) => {
    if (!user) throw new Error('You must be logged in to upload an image.');
    try {
      const fileExt = file.name.split('.').pop() || 'jpg';
      const fileName = `${user.id}/${Date.now()}.${fileExt}`;
      const { error: uploadError } = await supabase.storage
        .from('report-images')
        .upload(fileName, file, {
          cacheControl: '3600',
          upsert: false,
        });

      if (uploadError) throw uploadError;

      const { data: { publicUrl } } = supabase.storage
        .from('report-images')
        .getPublicUrl(fileName);

      return publicUrl;
    } catch (err) {
      console.error('Error uploading image:', err.message);
      throw err;
    }
  }, [user]);

  // Submit a new civic issue report
  const submitReport = useCallback(async (formData, imageUrl, aiConfidence = null, department = null) => {
    if (!user) throw new Error('You must be logged in to submit a report.');
    setLoading(true);
    setError(null);
    try {
      // Insert report row with pre-uploaded imageUrl and AI metadata
      const reportPayload = {
        user_id: user.id,
        image_url: imageUrl,
        title: formData.title,
        description: formData.description,
        category: formData.category,
        priority: formData.priority || 'Medium',
        latitude: formData.latitude || null,
        longitude: formData.longitude || null,
        status: 'Reported',
        ai_confidence: aiConfidence,
        department: department,
      };

      const { data, error: insertError } = await supabase
        .from('reports')
        .insert([reportPayload])
        .select();

      if (insertError) throw insertError;
      return data[0];
    } catch (err) {
      console.error('Error submitting report:', err.message);
      setError(err.message);
      throw err;
    } finally {
      setLoading(false);
    }
  }, [user]);

  return {
    reports,
    feedReports,
    loading,
    error,
    fetchMyReports,
    fetchAllReports,
    uploadReportImage,
    submitReport,
  };
};
