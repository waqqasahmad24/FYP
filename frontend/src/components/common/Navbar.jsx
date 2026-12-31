import React from 'react';
import { Compass, Sun, Moon, ArrowLeft } from 'lucide-react';

export default function Navbar({ onNavigate, currentPage, theme, onToggleTheme }) {
  return (
    <header className="sticky top-0 z-50 w-full border-b border-stone-200 dark:border-[#2c2c27] bg-[#f6f5f1]/95 dark:bg-[#181816]/95 backdrop-blur-md transition-colors">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-3 flex items-center justify-between gap-3">
        {/* Brand */}
        <div
          onClick={() => onNavigate('landing')}
          className="flex items-center gap-2.5 cursor-pointer select-none"
        >
          <div className="w-8 h-8 rounded-md bg-stone-900 dark:bg-[#c8a96e] flex items-center justify-center text-white dark:text-[#181816]">
            <Compass className="w-4 h-4 stroke-[2.2]" />
          </div>
          <div>
            <span className="font-display font-bold text-base tracking-tight text-stone-900 dark:text-[#f2f1ec]">
              Naksha<span className="text-stone-500 dark:text-[#c8a96e]">AI</span>
            </span>
            <p className="text-[10px] text-stone-500 dark:text-[#9c9a90] hidden sm:block leading-none mt-0.5">
              Residential Floor-Plan Studio
            </p>
          </div>
        </div>

        {/* Controls */}
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onToggleTheme}
            aria-label="Toggle Light/Dark Theme"
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium border border-stone-300 dark:border-[#34342e] bg-white hover:bg-stone-100 dark:bg-[#22221f] dark:hover:bg-[#2c2c27] text-stone-700 dark:text-[#e6e4dc] transition-colors"
          >
            {theme === 'dark' ? (
              <>
                <Sun className="w-3.5 h-3.5 text-[#c8a96e]" />
                <span className="hidden sm:inline">Light</span>
              </>
            ) : (
              <>
                <Moon className="w-3.5 h-3.5 text-stone-700" />
                <span className="hidden sm:inline">Dark</span>
              </>
            )}
          </button>

          {currentPage === 'landing' && (
            <button
              onClick={() => onNavigate('form')}
              className="px-4 py-1.5 rounded-md font-medium text-xs bg-stone-900 hover:bg-stone-800 dark:bg-[#f2f1ec] dark:hover:bg-white text-white dark:text-[#181816] transition-colors"
            >
              Get Started
            </button>
          )}

          {currentPage === 'form' && (
            <button
              onClick={() => onNavigate('landing')}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium text-stone-700 dark:text-[#e6e4dc] bg-white hover:bg-stone-100 dark:bg-[#22221f] dark:hover:bg-[#2c2c27] border border-stone-300 dark:border-[#34342e] transition-colors"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Home</span>
            </button>
          )}

          {currentPage === 'workspace' && (
            <button
              onClick={() => onNavigate('form')}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium text-stone-700 dark:text-[#e6e4dc] bg-white hover:bg-stone-100 dark:bg-[#22221f] dark:hover:bg-[#2c2c27] border border-stone-300 dark:border-[#34342e] transition-colors"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Back to Form</span>
            </button>
          )}
        </div>
      </div>
    </header>
  );
}
