import React from 'react';
import { useNavigate } from 'react-router-dom';
import { NotificationItem } from './NotificationItem';
import { useNotifications } from '../../hooks/useNotifications';

export const NotificationList = () => {
  const navigate = useNavigate();
  const { notifications, loading, error, markRead } = useNotifications();
  const onRead = async (notification) => {
    try { if (!notification.is_read) await markRead(notification.id); if (notification.report_id) navigate(`/report/${notification.report_id}`); } catch (err) { console.error(err); }
  };
  if (loading) return <p className="text-slate-500 py-10">Loading notifications…</p>;
  if (error) return <p className="text-rose-400">Could not load notifications: {error}</p>;
  if (!notifications.length) return <div className="py-16 text-center rounded-2xl bg-slate-900 border border-slate-800 text-slate-500">No notifications yet. Status updates to your reports will appear here.</div>;
  return <div className="flex flex-col gap-3">{notifications.map((notification) => <NotificationItem key={notification.id} notification={notification} onRead={onRead}/>)}</div>;
};
