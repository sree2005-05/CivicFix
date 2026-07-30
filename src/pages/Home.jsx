import React from 'react';
import { Link } from 'react-router-dom';
import {
  PlusCircle, ClipboardList, Newspaper, Bell, ArrowRight,
  Zap, MapPin, CheckCircle2, Clock
} from 'lucide-react';
import { useAuth } from '../hooks/useAuth';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';

const statItems = [
  { label: 'Reports Filed', value: '12,400+', icon: ClipboardList, color: 'text-emerald-400' },
  { label: 'Issues Resolved', value: '9,180+', icon: CheckCircle2, color: 'text-teal-400' },
  { label: 'Cities Active', value: '34', icon: MapPin, color: 'text-indigo-400' },
  { label: 'Avg. Resolution', value: '48 hrs', icon: Clock, color: 'text-amber-400' },
];

const quickLinks = [
  {
    to: '/feed',
    icon: Newspaper,
    label: 'Community Feed',
    description: 'See what others are reporting',
    color: 'from-indigo-500/20 to-indigo-600/5 border-indigo-500/20 hover:border-indigo-400/40',
    iconColor: 'text-indigo-400',
  },
  {
    to: '/my-reports',
    icon: ClipboardList,
    label: 'My Reports',
    description: 'Track your submitted issues',
    color: 'from-teal-500/20 to-teal-600/5 border-teal-500/20 hover:border-teal-400/40',
    iconColor: 'text-teal-400',
  },
  {
    to: '/notifications',
    icon: Bell,
    label: 'Notifications',
    description: 'Updates on your reports',
    color: 'from-amber-500/20 to-amber-600/5 border-amber-500/20 hover:border-amber-400/40',
    iconColor: 'text-amber-400',
  },
];

export const Home = () => {
  const { profile, user } = useAuth();
  const displayName = profile?.name || user?.email?.split('@')[0] || 'Resident';
  const hour = new Date().getHours();
  const greeting = hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening';

  return (
    <div className="max-w-2xl mx-auto px-4 py-6 flex flex-col gap-8">

      {/* Hero Greeting */}
      <section className="flex flex-col gap-2">
        <p className="text-sm text-slate-500 font-medium">{greeting} 👋</p>
        <h1 className="text-3xl font-bold text-slate-100 leading-snug">
          Hello, <span className="text-emerald-400">{displayName}</span>!
        </h1>
        <p className="text-slate-400 text-sm leading-relaxed">
          Help improve your neighborhood. Report a civic issue — it only takes a minute.
        </p>
      </section>

      {/* Primary CTA */}
      <section>
        <Link to="/report">
          <div className="relative group rounded-3xl overflow-hidden bg-gradient-to-br from-emerald-600/20 via-teal-700/10 to-slate-900 border border-emerald-500/20 hover:border-emerald-400/40 transition-all duration-500 p-8">
            {/* glow */}
            <div className="absolute -top-10 -right-10 w-40 h-40 bg-emerald-500/10 rounded-full filter blur-2xl group-hover:scale-150 transition-transform duration-700" />
            <div className="relative z-10 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
              <div>
                <div className="flex items-center gap-2 text-emerald-400 text-xs font-semibold uppercase tracking-wider mb-2">
                  <Zap className="w-3.5 h-3.5" />
                  Quick Reporting
                </div>
                <h2 className="text-xl font-bold text-slate-100 mb-1">Report a Civic Issue</h2>
                <p className="text-slate-400 text-sm">
                  Capture a photo and describe the problem — AI will assist in Stage 2.
                </p>
              </div>
              <div className="flex-shrink-0">
                <div className="p-4 rounded-2xl bg-gradient-to-br from-emerald-500 to-teal-600 shadow-xl shadow-emerald-950/30 group-hover:scale-105 transition-transform duration-300">
                  <PlusCircle className="w-8 h-8 text-white" />
                </div>
              </div>
            </div>
            <div className="relative z-10 mt-5">
              <Button variant="primary" size="md" className="shadow-lg shadow-emerald-950/20">
                Start Reporting <ArrowRight className="ml-1.5 w-4 h-4" />
              </Button>
            </div>
          </div>
        </Link>
      </section>

      {/* Stats Row */}
      <section className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {statItems.map(({ label, value, icon: Icon, color }) => (
          <Card key={label} className="text-center !p-4">
            <Icon className={`w-5 h-5 mx-auto mb-2 ${color}`} />
            <p className="text-xl font-bold text-slate-100">{value}</p>
            <p className="text-xs text-slate-500 mt-0.5">{label}</p>
          </Card>
        ))}
      </section>

      {/* Quick Links */}
      <section className="flex flex-col gap-3">
        <h2 className="text-xs font-semibold uppercase tracking-wider text-slate-500">Quick Access</h2>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          {quickLinks.map(({ to, icon: Icon, label, description, color, iconColor }) => (
            <Link
              key={to}
              to={to}
              className={`group flex flex-col gap-2 p-4 rounded-2xl bg-gradient-to-br border transition-all duration-300 hover:-translate-y-0.5 ${color}`}
            >
              <Icon className={`w-5 h-5 ${iconColor}`} />
              <div>
                <p className="text-sm font-semibold text-slate-200 group-hover:text-slate-100">{label}</p>
                <p className="text-xs text-slate-500 mt-0.5">{description}</p>
              </div>
              <ArrowRight className={`w-4 h-4 ${iconColor} opacity-0 group-hover:opacity-100 transition-opacity mt-auto ml-auto`} />
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
};
