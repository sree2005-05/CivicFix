import React from 'react';
import { NavBar } from './NavBar';
import { BottomNav } from './BottomNav';
import { useAuth } from '../../hooks/useAuth';

export const AppShell = ({ children }) => {
  const { profile } = useAuth();
  const authority = profile?.role === 'authority';
  return (
    <div className={`min-h-screen flex flex-col relative ${authority ? 'bg-slate-950' : 'bg-[#fffdf5]'}`}>
      {/* Ambient gradient background */}
      <div className="fixed inset-0 z-0 pointer-events-none">
        <div className={`absolute top-0 left-1/4 w-96 h-96 rounded-full filter blur-3xl ${authority ? 'bg-emerald-600/5' : 'bg-[#d9e7b8]/40'}`} />
        <div className={`absolute bottom-0 right-1/4 w-80 h-80 rounded-full filter blur-3xl ${authority ? 'bg-teal-600/5' : 'bg-[#e5edd8]/70'}`} />
      </div>

      {/* Desktop NavBar */}
      <NavBar />

      {/* Page content */}
      <main className="relative z-10 flex-1 pb-24 md:pb-6">
        {children}
      </main>

      {/* Mobile Bottom Nav */}
      <BottomNav />
    </div>
  );
};
