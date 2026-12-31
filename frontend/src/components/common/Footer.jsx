import React from 'react';

export default function Footer() {
  return (
    <footer className="relative z-10 w-full border-t border-stone-200 dark:border-[#2c2c27] bg-[#f6f5f1] dark:bg-[#141413] py-4 text-center text-xs text-stone-500 dark:text-[#8d8b82] transition-colors">
      <div className="max-w-7xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-2">
        <p>© {new Date().getFullYear()} NakshaAI · Residential House Planning</p>
        <p>Hayatabad &amp; Regi Model Town, Peshawar</p>
      </div>
    </footer>
  );
}
