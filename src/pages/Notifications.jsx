import React from 'react';
import { Bell, CheckCircle2, Clock } from 'lucide-react';

const placeholderNotifications = [
  {
    id: 1,
    message: 'Your report "Pothole on Main Street" has been reviewed.',
    time: '2 hours ago',
    read: false,
    icon: '🔍',
  },
  {
    id: 2,
    message: 'Issue "Broken streetlight on Oak Ave" is now In Progress.',
    time: '1 day ago',
    read: false,
    icon: '⚡',
  },
  {
    id: 3,
    message: 'Your report "Water leak near Park" has been resolved!',
    time: '3 days ago',
    read: true,
    icon: '✅',
  },
];

export const Notifications = () => {
  return (
    <div className="max-w-2xl mx-auto px-4 py-6 flex flex-col gap-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-slate-100">Notifications</h1>
          <p className="text-xs text-slate-500 mt-0.5">Updates on your civic reports</p>
        </div>
        <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-amber-500/10 border border-amber-500/20 text-amber-400 text-xs font-semibold">
          <Clock className="w-3.5 h-3.5" />
          Stage 2 Feature
        </div>
      </div>

      {/* Stage placeholder banner */}
      <div className="px-4 py-3 rounded-xl bg-slate-900 border border-slate-800 text-slate-400 text-sm leading-relaxed">
        Real-time notifications will be enabled in Stage 2. Below is a preview of how notifications will look.
      </div>

      {/* Placeholder Notifications */}
      <div className="flex flex-col gap-2">
        {placeholderNotifications.map(({ id, message, time, read, icon }) => (
          <div
            key={id}
            className={`flex items-start gap-4 p-4 rounded-2xl border transition-all duration-300 ${
              read
                ? 'bg-slate-900/40 border-slate-800 opacity-60'
                : 'bg-slate-900/70 border-slate-800 hover:border-slate-700'
            }`}
          >
            <div className="w-10 h-10 rounded-xl bg-slate-800/80 flex items-center justify-center text-lg flex-shrink-0">
              {icon}
            </div>
            <div className="flex-1 min-w-0">
              <p className={`text-sm leading-snug ${read ? 'text-slate-500' : 'text-slate-200'}`}>
                {message}
              </p>
              <p className="text-xs text-slate-600 mt-1 flex items-center gap-1">
                <Clock className="w-3 h-3" /> {time}
              </p>
            </div>
            {!read && (
              <div className="w-2 h-2 rounded-full bg-emerald-400 flex-shrink-0 mt-2" />
            )}
          </div>
        ))}
      </div>

      {/* Empty State Info */}
      <div className="flex flex-col items-center gap-4 py-8 text-center opacity-50 select-none pointer-events-none">
        <Bell className="w-12 h-12 text-slate-700" />
        <div>
          <p className="text-slate-500 font-semibold">Live notifications coming in Stage 2</p>
          <p className="text-slate-600 text-xs mt-1">You'll be notified when your reports change status.</p>
        </div>
      </div>
    </div>
  );
};
