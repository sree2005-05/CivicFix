import React from 'react';
import { NavLink } from 'react-router-dom';
import { Home, Newspaper, PlusCircle, Bell, User } from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';
import { useNotifications } from '../../hooks/useNotifications';

const navItems = [
  { to: '/home', icon: Home, label: 'Home' },
  { to: '/feed', icon: Newspaper, label: 'Feed' },
  { to: '/report', icon: PlusCircle, label: 'Report', isCenter: true },
  { to: '/notifications', icon: Bell, label: 'Alerts' },
  { to: '/profile', icon: User, label: 'Profile' },
];

export const BottomNav = () => {
  const { profile } = useAuth();
  const { unreadCount } = useNotifications();
  const activeItems = profile?.role === 'authority'
    ? [
        { to: '/admin', icon: Home, label: 'Dashboard' },
        { to: '/admin/reports', icon: Newspaper, label: 'Reports' },
        { to: '/admin/analytics', icon: Bell, label: 'Analytics' },
        { to: '/admin/profile', icon: User, label: 'Profile' },
      ]
    : navItems;
  return (
    <nav className="fixed bottom-0 left-0 right-0 z-50 glass border-t border-white/5 pb-safe">
      <div className="flex items-center justify-around px-2 py-2 max-w-lg mx-auto">
        {activeItems.map(({ to, icon: Icon, label, isCenter }) => (
          <NavLink
            key={to}
            to={to}
            className={({ isActive }) =>
              isCenter
                ? `flex flex-col items-center gap-0.5 relative`
                : `flex flex-col items-center gap-0.5 px-3 py-1.5 rounded-xl transition-all duration-300 ${
                    isActive
                      ? 'text-emerald-400'
                      : 'text-slate-500 hover:text-slate-300'
                  }`
            }
          >
            {({ isActive }) =>
              isCenter ? (
                <div className="flex flex-col items-center gap-0.5 -mt-6">
                  <div
                    className={`p-3.5 rounded-2xl shadow-xl transition-all duration-300 ${
                      isActive
                        ? 'bg-emerald-500 scale-105 shadow-emerald-500/30'
                        : 'bg-gradient-to-br from-emerald-500 to-teal-600 hover:scale-105 shadow-emerald-500/20'
                    }`}
                  >
                    <Icon className="w-6 h-6 text-white" />
                  </div>
                  <span className="text-[10px] text-slate-400">{label}</span>
                </div>
              ) : (
                <>
                  <span className="relative"><Icon className="w-5 h-5" />{to === '/notifications' && unreadCount > 0 && <span className="absolute -top-2 -right-2 min-w-4 h-4 px-1 flex items-center justify-center rounded-full bg-rose-500 text-[9px] leading-none text-white">{unreadCount > 99 ? '99+' : unreadCount}</span>}</span>
                  <span className="text-[10px] font-medium">{label}</span>
                  {isActive && (
                    <span className="absolute bottom-0 w-1 h-1 rounded-full bg-emerald-400" />
                  )}
                </>
              )
            }
          </NavLink>
        ))}
      </div>
    </nav>
  );
};
