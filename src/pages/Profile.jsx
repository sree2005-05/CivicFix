import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { User, Mail, Shield, LogOut, AlertTriangle, ChevronRight, ClipboardList } from 'lucide-react';
import { useAuth } from '../hooks/useAuth';
import { Button } from '../components/ui/Button';

export const Profile = () => {
  const { user, profile, logout } = useAuth();
  const navigate = useNavigate();
  const [loggingOut, setLoggingOut] = useState(false);
  const [error, setError] = useState('');

  const displayName = profile?.name || user?.email?.split('@')[0] || 'Resident User';
  const email = user?.email || '';
  const role = profile?.role || 'resident';
  const memberSince = user?.created_at
    ? new Date(user.created_at).toLocaleDateString('en-IN', {
        month: 'long', year: 'numeric',
      })
    : 'Unknown';

  const handleLogout = async () => {
    setLoggingOut(true);
    setError('');
    try {
      await logout();
      navigate('/login', { replace: true });
    } catch (err) {
      setError(err.message || 'Failed to sign out. Please try again.');
      setLoggingOut(false);
    }
  };

  const menuItems = [
    {
      label: 'My Reports',
      description: 'View all your submitted reports',
      icon: ClipboardList,
      onClick: () => navigate('/my-reports'),
      iconColor: 'text-teal-400',
      bgColor: 'bg-teal-500/10',
    },
  ];

  return (
    <div className="resident-experience max-w-md mx-auto px-4 pt-28 py-10 flex flex-col gap-6">
      {/* Header */}
      <h1 className="text-xl font-bold text-slate-100">Profile</h1>

      {/* Profile Card */}
      <div className="glass-card rounded-3xl p-6 flex flex-col items-center text-center gap-4">
        {/* Avatar */}
        <div className="relative">
          <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-emerald-500/30 to-teal-600/30 border-2 border-emerald-500/20 flex items-center justify-center shadow-xl">
            <span className="text-3xl font-bold text-emerald-400">
              {displayName[0]?.toUpperCase() || 'R'}
            </span>
          </div>
          <div className="absolute -bottom-1.5 -right-1.5 px-2 py-0.5 rounded-lg bg-emerald-500/20 border border-emerald-500/30 text-emerald-400 text-[10px] font-bold uppercase tracking-wider">
            {role}
          </div>
        </div>

        <div>
          <h2 className="text-lg font-bold text-slate-100">{displayName}</h2>
          <div className="flex items-center gap-1.5 justify-center text-slate-500 text-sm mt-1">
            <Mail className="w-3.5 h-3.5" />
            {email}
          </div>
        </div>

        <div className="flex items-center gap-2 text-xs text-slate-500 border-t border-slate-800 w-full pt-3">
          <Shield className="w-3.5 h-3.5 text-emerald-400/70" />
          <span>Member since {memberSince}</span>
        </div>
      </div>

      {/* Menu Items */}
      <div className="flex flex-col gap-2">
        {menuItems.map(({ label, description, icon: Icon, onClick, iconColor, bgColor }) => (
          <button
            key={label}
            onClick={onClick}
            className="flex items-center gap-4 p-4 rounded-2xl bg-slate-900/70 border border-slate-800 hover:border-slate-700 hover:bg-slate-900 transition-all duration-300 text-left group"
          >
            <div className={`w-10 h-10 rounded-xl ${bgColor} flex items-center justify-center flex-shrink-0`}>
              <Icon className={`w-5 h-5 ${iconColor}`} />
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-semibold text-slate-200 group-hover:text-slate-100">{label}</p>
              <p className="text-xs text-slate-500 mt-0.5">{description}</p>
            </div>
            <ChevronRight className="w-4 h-4 text-slate-600 group-hover:text-slate-400 transition-colors" />
          </button>
        ))}
      </div>

      {/* Error */}
      {error && (
        <div className="flex items-center gap-2.5 px-4 py-3 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-400 text-sm">
          <AlertTriangle className="w-4 h-4 flex-shrink-0" />
          {error}
        </div>
      )}

      {/* Sign Out */}
      <div className="flex flex-col gap-2 mt-auto pt-2 border-t border-slate-900">
        <Button
          id="logout-button"
          variant="danger"
          size="lg"
          className="w-full"
          onClick={handleLogout}
          loading={loggingOut}
          icon={LogOut}
        >
          Sign Out
        </Button>
        <p className="text-xs text-slate-600 text-center">
          You'll be redirected to the login page after sign out.
        </p>
      </div>
    </div>
  );
};
