import { useCallback, useEffect, useState } from 'react';
import { supabase } from '../lib/supabaseClient';
import { useAuth } from './useAuth';
export const useNotifications = () => { const { user } = useAuth(); const [notifications, setNotifications] = useState([]); const [loading, setLoading] = useState(true); const [error, setError] = useState(null);
  const fetchNotifications = useCallback(async () => { if (!user) { setNotifications([]); setLoading(false); return; } setLoading(true); const { data, error: fetchError } = await supabase.from('notifications').select('*').eq('user_id', user.id).order('created_at', { ascending: false }); setNotifications(data || []); setError(fetchError?.message || null); setLoading(false); }, [user]);
  useEffect(() => { fetchNotifications(); }, [fetchNotifications]);
  const markRead = async (id) => { const { error: updateError } = await supabase.from('notifications').update({ is_read: true }).eq('id', id); if (updateError) throw updateError; setNotifications((items) => items.map((item) => item.id === id ? { ...item, is_read: true } : item)); };
  return { notifications, unreadCount: notifications.filter((item) => !item.is_read).length, loading, error, markRead };
};
