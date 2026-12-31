import React, { useState, useRef, useEffect } from 'react';
import { ChevronDown, Check } from 'lucide-react';

export default function CustomSelect({
  label,
  description,
  options,
  value,
  onChange,
  icon: Icon
}) {
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef(null);

  const selectedOption = options.find((opt) => opt.value === value) || options[0];

  useEffect(() => {
    function handleClickOutside(event) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  return (
    <div className="w-full space-y-2 select-none" ref={dropdownRef}>
      {label && (
        <label className="block text-sm font-semibold text-slate-200">
          {label}
        </label>
      )}
      
      {description && (
        <p className="text-xs text-slate-400 leading-relaxed min-h-[32px]">
          {description}
        </p>
      )}

      <div className="relative">
        {/* Trigger Button - Clean architectural CAD style */}
        <button
          type="button"
          onClick={() => setIsOpen(!isOpen)}
          className={`w-full px-3.5 py-3 rounded-xl text-left text-xs sm:text-sm font-medium transition-all duration-200 flex items-center justify-between border ${
            isOpen 
              ? 'bg-slate-900 border-amber-400 ring-1 ring-amber-400/50 shadow-lg' 
              : 'bg-slate-950/80 hover:bg-slate-900 border-slate-800 hover:border-slate-700'
          }`}
        >
          <div className="flex items-center gap-2.5 overflow-hidden">
            {Icon && (
              <div className="w-6 h-6 rounded-md bg-amber-500/10 text-amber-400 flex items-center justify-center shrink-0 border border-amber-500/20">
                <Icon className="w-3.5 h-3.5" />
              </div>
            )}
            <span className="truncate text-slate-100 font-medium">
              {selectedOption ? selectedOption.label : 'Select an option...'}
            </span>
          </div>

          <ChevronDown 
            className={`w-4 h-4 text-slate-400 transition-transform duration-200 shrink-0 ml-2 ${
              isOpen ? 'rotate-180 text-amber-400' : ''
            }`} 
          />
        </button>

        {/* Dropdown Menu */}
        {isOpen && (
          <div className="absolute z-50 w-full mt-1.5 py-1.5 rounded-xl bg-slate-900 border border-slate-700 shadow-2xl animate-in fade-in duration-150">
            <div className="max-h-64 overflow-y-auto px-1 space-y-1">
              {options.map((option) => {
                const isSelected = option.value === value;
                return (
                  <button
                    key={option.value}
                    type="button"
                    onClick={() => {
                      onChange(option.value);
                      setIsOpen(false);
                    }}
                    className={`w-full text-left px-3 py-2.5 rounded-lg text-xs flex items-center justify-between transition-colors ${
                      isSelected
                        ? 'bg-amber-400/10 text-amber-300 font-semibold border border-amber-400/30'
                        : 'text-slate-300 hover:bg-slate-800/80 hover:text-white'
                    }`}
                  >
                    <span className="leading-snug pr-2">{option.label}</span>
                    {isSelected && (
                      <Check className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
