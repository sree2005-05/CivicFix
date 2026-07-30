import React from 'react';
import { NavBar } from './NavBar';
import { BottomNav } from './BottomNav';

export const AppShell = ({ children }) => {
  return (
    <div className="min-h-screen bg-slate-950 flex flex-col relative">
      {/* Ambient gradient background */}
      <div className="fixed inset-0 z-0 pointer-events-none">
        <div className="absolute top-0 left-1/4 w-96 h-96 bg-emerald-600/5 rounded-full filter blur-3xl" />
        <div className="absolute top-1/2 right-1/4 w-64 h-64 bg-teal-600/5 rounded-full filter blur-3xl" />
        <div className="absolute bottom-0 left-1/2 w-80 h-80 bg-indigo-600/5 rounded-full filter blur-3xl" />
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
