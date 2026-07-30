import { useState, useCallback, useEffect } from 'react';
import { supabase } from '../lib/supabaseClient';

export const useReportDetail = (reportId) => {
  const [report, setReport] = useState(null);
  const [supportCount, setSupportCount] = useState(0);
  const [commentCount, setCommentCount] = useState(0);
  const [existsCount, setExistsCount] = useState(0);
  const [resolvedCount, setResolvedCount] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const fetchDetail = useCallback(async () => {
    if (!reportId) return;
    setLoading(true);
    setError(null);
    try {
      // Fetch report with profile
      const { data: reportData, error: reportErr } = await supabase
        .from('reports')
        .select('*, profiles!reports_user_id_fkey(name, avatar_url)')
        .eq('id', reportId)
        .single();
      if (reportErr) throw reportErr;
      setReport(reportData);

      // Fetch support count
      const { count: sCount } = await supabase
        .from('supports')
        .select('*', { count: 'exact', head: true })
        .eq('report_id', reportId);
      setSupportCount(sCount || 0);

      // Fetch comment count
      const { count: cCount } = await supabase
        .from('comments')
        .select('*', { count: 'exact', head: true })
        .eq('report_id', reportId);
      setCommentCount(cCount || 0);

      // Fetch verification counts
      const { data: verifications } = await supabase
        .from('verifications')
        .select('type')
        .eq('report_id', reportId);
      const vData = verifications || [];
      setExistsCount(vData.filter(v => v.type === 'exists').length);
      setResolvedCount(vData.filter(v => v.type === 'resolved').length);
    } catch (err) {
      console.error('useReportDetail error:', err.message);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [reportId]);

  useEffect(() => {
    fetchDetail();
  }, [fetchDetail]);

  return {
    report,
    supportCount,
    commentCount,
    existsCount,
    resolvedCount,
    loading,
    error,
    refetch: fetchDetail,
  };
};
