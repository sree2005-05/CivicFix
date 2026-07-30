import { useCallback, useEffect, useState } from 'react';
import { supabase } from '../lib/supabaseClient';

const PAGE_SIZE = 20;

export const useAdminReports = (filters = {}) => {
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [page, setPage] = useState(0);
  const [hasMore, setHasMore] = useState(false);

  const fetchReports = useCallback(async (targetPage = 0) => {
    setLoading(true);
    setError(null);
    let query = supabase.from('reports').select(`*, profiles!reports_user_id_fkey(name), supports(count)`, { count: 'exact' });
    if (filters.status) query = query.eq('status', filters.status);
    if (filters.category) query = query.eq('category', filters.category);
    if (filters.department) query = query.eq('department', filters.department);
    if (filters.priority) query = query.eq('priority', filters.priority);
    const from = targetPage * PAGE_SIZE;
    const orderColumn = filters.sort === 'oldest' ? 'created_at' : filters.sort === 'highest_priority' ? 'priority' : 'created_at';
    const ascending = filters.sort === 'oldest' || filters.sort === 'highest_priority';
    const { data, error: queryError } = await query.order(orderColumn, { ascending }).range(from, from + PAGE_SIZE - 1);
    if (queryError) {
      setError(queryError.message);
      setReports([]);
    } else {
      const rows = (data || []).map((report) => ({ ...report, support_count: report.supports?.[0]?.count || 0 }));
      if (filters.sort === 'most_supported') rows.sort((a, b) => b.support_count - a.support_count);
      setReports(rows);
      setHasMore((data || []).length === PAGE_SIZE);
      setPage(targetPage);
    }
    setLoading(false);
  }, [filters.status, filters.category, filters.department, filters.priority, filters.sort]);

  const fetchStats = useCallback(async () => {
    const [all, critical] = await Promise.all([
      supabase.from('reports').select('status', { count: 'exact' }),
      supabase.from('reports').select('id', { count: 'exact', head: true }).eq('priority', 'Critical').neq('status', 'Resolved'),
    ]);
    if (all.error) throw all.error;
    return {
      total: all.count || 0,
      reported: (all.data || []).filter((r) => r.status === 'Reported').length,
      underReview: (all.data || []).filter((r) => r.status === 'Under Review').length,
      inProgress: (all.data || []).filter((r) => r.status === 'In Progress').length,
      resolved: (all.data || []).filter((r) => r.status === 'Resolved').length,
      critical: critical.count || 0,
    };
  }, []);

  useEffect(() => { fetchReports(0); }, [fetchReports]);
  return { reports, loading, error, hasMore, page, fetchReports, fetchStats };
};
