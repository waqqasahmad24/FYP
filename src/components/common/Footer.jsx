import React from 'react';

export default function Footer() {
  return (
    <footer className="relative z-10 w-full border-t border-slate-200 dark:border-slate-800/80 bg-white/95 dark:bg-[#070a11]/90 py-4 text-center text-xs text-slate-500 dark:text-slate-400 transition-colors">
      <div className="max-w-7xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-2">
        <p>© {new Date().getFullYear()} ARCADIA 3D • Peshawar Development Authority (PDA) Standards</p>
        <p className="text-slate-400 dark:text-slate-500">Hayatabad & Regi Model Town, Peshawar</p>
      </div>
    </footer>
  );
}
