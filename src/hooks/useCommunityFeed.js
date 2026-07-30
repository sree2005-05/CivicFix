import { useState, useCallback, useEffect, useRef } from 'react';
import { supabase } from '../lib/supabaseClient';

const PAGE_SIZE = 20;

export const useCommunityFeed = (filters = {}) => {
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);
  const [error, setError] = useState(null);
  const [hasMore, setHasMore] = useState(true);
  const pageRef = useRef(0);
  const channelRef = useRef(null);

  const buildQuery = useCallback((from, to) => {
    let query = supabase
      .from('reports')
      .select(`
        *,
        profiles(name, avatar_url),
        supports(count),
        comments(count)
      `, { count: 'exact' })
      .range(from, to);

    if (filters.category) query = query.eq('category', filters.category);
    if (filters.priority) query = query.eq('priority', filters.priority);

    if (filters.sort === 'most_supported') {
      // Will sort client-side after fetch since Supabase aggregates are tricky to order by
      query = query.order('created_at', { ascending: false });
    } else {
      query = query.order('created_at', { ascending: false });
    }

    return query;
  }, [filters.category, filters.priority, filters.sort]);

  const fetchReports = useCallback(async () => {
    setLoading(true);
    setError(null);
    pageRef.current = 0;
    try {
      const { data, error: fetchErr } = await buildQuery(0, PAGE_SIZE - 1);
      if (fetchErr) throw fetchErr;
      const normalized = (data || []).map(r => ({
        ...r,
        support_count: r.supports?.[0]?.count ?? 0,
        comment_count: r.comments?.[0]?.count ?? 0,
      }));
      const sorted = filters.sort === 'most_supported'
        ? [...normalized].sort((a, b) => b.support_count - a.support_count)
        : normalized;
      setReports(sorted);
      setHasMore((data || []).length === PAGE_SIZE);
    } catch (err) {
      console.error('useCommunityFeed fetchReports error:', err.message);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [buildQuery, filters.sort]);

  const loadMore = useCallback(async () => {
    if (loadingMore || !hasMore) return;
    setLoadingMore(true);
    try {
      const next = pageRef.current + 1;
      const from = next * PAGE_SIZE;
      const to = from + PAGE_SIZE - 1;
      const { data, error: fetchErr } = await buildQuery(from, to);
      if (fetchErr) throw fetchErr;
      const normalized = (data || []).map(r => ({
        ...r,
        support_count: r.supports?.[0]?.count ?? 0,
        comment_count: r.comments?.[0]?.count ?? 0,
      }));
      setReports(prev => [...prev, ...normalized]);
      setHasMore(normalized.length === PAGE_SIZE);
      pageRef.current = next;
    } catch (err) {
      console.error('useCommunityFeed loadMore error:', err.message);
    } finally {
      setLoadingMore(false);
    }
  }, [loadingMore, hasMore, buildQuery]);

  // Subscribe to real-time changes on reports, supports, comments
  useEffect(() => {
    fetchReports();

    channelRef.current = supabase
      .channel('community-feed')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'reports' }, fetchReports)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'supports' }, fetchReports)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'comments' }, fetchReports)
      .subscribe();

    return () => {
      if (channelRef.current) supabase.removeChannel(channelRef.current);
    };
  }, [fetchReports]);

  return { reports, loading, loadingMore, error, hasMore, loadMore, refetch: fetchReports };
};
