import React from 'react';
import { NotificationList } from '../components/notifications/NotificationList';
export const Notifications = () => <div className="resident-experience max-w-2xl mx-auto px-4 pt-28 py-10 flex flex-col gap-6"><div><h1 className="text-xl font-bold text-slate-100">Notifications</h1><p className="text-xs text-slate-500 mt-0.5">Updates on your civic reports</p></div><NotificationList /></div>;
