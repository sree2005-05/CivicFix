import { useState, useCallback, useEffect, useRef } from 'react';
import { supabase } from '../lib/supabaseClient';

const PAGE_SIZE = 20;

const getDistance = (lat1, lon1, lat2, lon2) => {
  if (lat1 === undefined || lat1 === null || lon1 === undefined || lon1 === null || 
      lat2 === undefined || lat2 === null || lon2 === undefined || lon2 === null) {
    return Infinity;
  }
  const dLat = parseFloat(lat2) - parseFloat(lat1);
  const dLon = parseFloat(lon2) - parseFloat(lon1);
  return Math.sqrt(dLat * dLat + dLon * dLon);
};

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
        profiles!reports_user_id_fkey(name, avatar_url),
        supports(count),
        comments(count)
      `, { count: 'exact' })
      .range(from, to);

    if (filters.category) query = query.eq('category', filters.category);
    if (filters.priority) query = query.eq('priority', filters.priority);

    // Always order by newest initially, then we sort client-side if needed
    query = query.order('created_at', { ascending: false });

    return query;
  }, [filters.category, filters.priority]);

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
      let sorted = normalized;
      if (filters.sort === 'most_supported') {
        sorted = [...normalized].sort((a, b) => b.support_count - a.support_count);
      } else if (filters.sort === 'nearest' && filters.userLocation) {
        sorted = [...normalized].sort((a, b) => {
          const distA = getDistance(filters.userLocation.latitude, filters.userLocation.longitude, a.latitude, a.longitude);
          const distB = getDistance(filters.userLocation.latitude, filters.userLocation.longitude, b.latitude, b.longitude);
          return distA - distB;
        });
      }
      setReports(sorted);
      setHasMore((data || []).length === PAGE_SIZE);
    } catch (err) {
      console.error('useCommunityFeed fetchReports error:', err.message);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [buildQuery, filters.sort, filters.userLocation]);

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
      setReports(prev => {
        const merged = [...prev, ...normalized];
        if (filters.sort === 'most_supported') {
          return [...merged].sort((a, b) => b.support_count - a.support_count);
        } else if (filters.sort === 'nearest' && filters.userLocation) {
          return [...merged].sort((a, b) => {
            const distA = getDistance(filters.userLocation.latitude, filters.userLocation.longitude, a.latitude, a.longitude);
            const distB = getDistance(filters.userLocation.latitude, filters.userLocation.longitude, b.latitude, b.longitude);
            return distA - distB;
          });
        }
        return merged;
      });
      setHasMore(normalized.length === PAGE_SIZE);
      pageRef.current = next;
    } catch (err) {
      console.error('useCommunityFeed loadMore error:', err.message);
    } finally {
      setLoadingMore(false);
    }
  }, [loadingMore, hasMore, buildQuery, filters.sort, filters.userLocation]);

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
