import React from 'react';
import { NavLink } from 'react-router-dom';
import { Bell, Menu, PlusCircle, Shield } from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';

export const NavBar = () => {
  const { profile } = useAuth();
  const authority = profile?.role === 'authority';
  const links = authority ? [['/admin', 'Dashboard'], ['/admin/reports', 'Reports'], ['/admin/analytics', 'Analytics']] : [['/home', 'Home'], ['/report', 'Report Issue'], ['/feed', 'Community Feed'], ['/admin', 'Authority']];
  return <nav className={`hidden md:flex fixed top-5 left-1/2 z-50 w-[min(94%,1180px)] -translate-x-1/2 items-center justify-between rounded-full px-5 py-3 shadow-xl backdrop-blur-xl ${authority ? 'bg-slate-950/90 text-slate-100' : 'bg-white/92 text-slate-950'}`}><NavLink to={authority ? '/admin' : '/home'} className="flex items-center gap-2 font-bold text-lg"><span className="grid h-9 w-9 place-items-center rounded-full bg-blue-700 text-white"><Shield className="h-4 w-4"/></span>CivicFix</NavLink><div className="flex items-center gap-1">{links.map(([to, label]) => <NavLink key={to} to={to} className={({isActive}) => `rounded-full px-4 py-2 text-sm font-medium ${isActive ? 'bg-blue-100 text-blue-800' : 'hover:bg-slate-100'}`}>{label}</NavLink>)}</div><div className="flex items-center gap-2"><NavLink to="/notifications" className="grid h-10 w-10 place-items-center rounded-full bg-slate-100 text-blue-700"><Bell className="h-4 w-4"/></NavLink>{!authority && <NavLink to="/report" className="inline-flex items-center gap-2 rounded-full bg-blue-700 px-4 py-2.5 text-sm font-semibold text-white"><PlusCircle className="h-4 w-4"/>Report issue</NavLink>}</div></nav>;
};
