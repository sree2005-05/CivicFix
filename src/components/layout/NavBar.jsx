import React from 'react';
import { NavLink } from 'react-router-dom';
import { Home, Newspaper, PlusCircle, Bell, User, Shield } from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';
import { Button } from '../ui/Button';

const residentNavItems = [
  { to: '/home', icon: Home, label: 'Home' },
  { to: '/feed', icon: Newspaper, label: 'Community Feed' },
  { to: '/my-reports', icon: Shield, label: 'My Reports' },
  { to: '/notifications', icon: Bell, label: 'Notifications' },
  { to: '/profile', icon: User, label: 'Profile' },
];

export const NavBar = () => {
  const { profile } = useAuth();
  const navItems = profile?.role === 'authority'
    ? [
        { to: '/admin', icon: Home, label: 'Dashboard' },
        { to: '/admin/reports', icon: Newspaper, label: 'Reports' },
        { to: '/admin/analytics', icon: Bell, label: 'Analytics' },
        { to: '/admin/profile', icon: User, label: 'Profile' },
      ]
    : residentNavItems;

  return (
    <nav className="hidden md:flex sticky top-0 z-50 glass border-b border-white/5 px-6 py-4 items-center justify-between">
      {/* Brand */}
      <div className="flex items-center gap-2.5">
        <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-emerald-400 to-teal-600 flex items-center justify-center shadow-lg shadow-emerald-950/30">
          <Shield className="w-4 h-4 text-white" />
        </div>
        <span className="font-bold text-slate-100 text-lg tracking-tight">
          Civic<span className="text-emerald-400">Fix</span>
        </span>
      </div>

      {/* Nav links */}
      <ul className="flex items-center gap-1">
        {navItems.map(({ to, icon: Icon, label }) => (
          <li key={to}>
            <NavLink
              to={to}
              className={({ isActive }) =>
                `flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium transition-all duration-300 ${
                  isActive
                    ? 'text-emerald-400 bg-emerald-500/10'
                    : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/60'
                }`
              }
            >
              <Icon className="w-4 h-4" />
              {label}
            </NavLink>
          </li>
        ))}
      </ul>

      {/* Report CTA */}
      {profile?.role !== 'authority' && <NavLink to="/report"><Button variant="primary" size="md" icon={PlusCircle}>Report Issue</Button></NavLink>}
    </nav>
  );
};
