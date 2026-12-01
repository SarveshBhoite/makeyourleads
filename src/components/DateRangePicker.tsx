'use client';

import React, { useState, useRef, useEffect } from 'react';
import { Calendar, ChevronLeft, ChevronRight, X } from 'lucide-react';

interface DateRangePickerProps {
  startDate: string;
  endDate: string;
  onChange: (start: string, end: string) => void;
}

function toYMD(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

function formatDisplay(ymd: string): string {
  if (!ymd) return '';
  const [y, m, d] = ymd.split('-').map(Number);
  const date = new Date(y, m - 1, d);
  return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
}

export default function DateRangePicker({ startDate, endDate, onChange }: DateRangePickerProps) {
  const [open, setOpen] = useState(false);
  const [viewDate, setViewDate] = useState(() => new Date());
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const year = viewDate.getFullYear();
  const month = viewDate.getMonth();
  const firstDayOfMonth = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();

  const handleDayClick = (day: number) => {
    const clicked = toYMD(new Date(year, month, day));
    if (!startDate || (startDate && endDate)) {
      onChange(clicked, '');
    } else if (clicked < startDate) {
      onChange(clicked, startDate);
      setOpen(false);
    } else {
      onChange(startDate, clicked);
      setOpen(false);
    }
  };

  const applyPreset = (days: number | 'MONTH') => {
    const today = new Date();
    const end = toYMD(today);
    if (days === 'MONTH') {
      const start = toYMD(new Date(today.getFullYear(), today.getMonth(), 1));
      onChange(start, end);
    } else if (days === 0) {
      onChange(end, end);
    } else {
      const s = new Date(today);
      s.setDate(today.getDate() - days);
      onChange(toYMD(s), end);
    }
    setOpen(false);
  };

  const label =
    startDate && endDate
      ? `${formatDisplay(startDate)} – ${formatDisplay(endDate)}`
      : startDate
      ? `From ${formatDisplay(startDate)}`
      : 'Filter by Date';

  return (
    <div className="relative" ref={containerRef}>
      <div className="flex items-center">
        <button
          type="button"
          onClick={() => setOpen((o) => !o)}
          className={`flex items-center gap-2 px-3 py-1.5 rounded-md border text-xs font-semibold transition ${
            startDate || endDate
              ? 'bg-blue-50 border-blue-200 text-blue-700'
              : 'bg-[#FAFBFD] border-slate-200 text-slate-600 hover:text-[#0B132B] hover:border-slate-300'
          }`}
        >
          <Calendar className="h-3.5 w-3.5" />
          <span className="font-mono text-[11px]">{label}</span>
        </button>

        {(startDate || endDate) && (
          <button
            type="button"
            onClick={() => onChange('', '')}
            className="ml-1 p-1.5 rounded-md border border-slate-200 bg-white hover:bg-rose-50 text-slate-400 hover:text-rose-600 transition"
            title="Clear date filter"
          >
            <X className="h-3 w-3" />
          </button>
        )}
      </div>

      {open && (
        <div className="absolute right-0 mt-2 w-72 bg-white border border-slate-200 rounded-lg shadow-xl z-50 p-3.5">
          {/* Quick Presets */}
          <div className="grid grid-cols-2 gap-1.5 pb-3 mb-3 border-b border-slate-100">
            <button
              type="button"
              onClick={() => applyPreset(0)}
              className="px-2.5 py-1.5 rounded bg-[#FAFBFD] hover:bg-slate-100 border border-slate-200 text-[11px] font-semibold text-slate-700 text-left"
            >
              Today
            </button>
            <button
              type="button"
              onClick={() => applyPreset(7)}
              className="px-2.5 py-1.5 rounded bg-[#FAFBFD] hover:bg-slate-100 border border-slate-200 text-[11px] font-semibold text-slate-700 text-left"
            >
              Last 7 Days
            </button>
            <button
              type="button"
              onClick={() => applyPreset(30)}
              className="px-2.5 py-1.5 rounded bg-[#FAFBFD] hover:bg-slate-100 border border-slate-200 text-[11px] font-semibold text-slate-700 text-left"
            >
              Last 30 Days
            </button>
            <button
              type="button"
              onClick={() => applyPreset('MONTH')}
              className="px-2.5 py-1.5 rounded bg-[#FAFBFD] hover:bg-slate-100 border border-slate-200 text-[11px] font-semibold text-slate-700 text-left"
            >
              This Month
            </button>
          </div>

          {/* Month Header */}
          <div className="flex items-center justify-between mb-2.5">
            <button
              type="button"
              onClick={() => setViewDate(new Date(year, month - 1, 1))}
              className="p-1 rounded hover:bg-slate-100 text-slate-600"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <span className="font-display text-xs font-bold text-[#0B132B]">
              {viewDate.toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}
            </span>
            <button
              type="button"
              onClick={() => setViewDate(new Date(year, month + 1, 1))}
              className="p-1 rounded hover:bg-slate-100 text-slate-600"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>

          {/* Weekday Headers */}
          <div className="grid grid-cols-7 text-center font-mono text-[10px] font-semibold text-slate-400 mb-1">
            {['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'].map((d) => (
              <div key={d} className="py-1">
                {d}
              </div>
            ))}
          </div>

          {/* Days Grid */}
          <div className="grid grid-cols-7 gap-0.5 text-center font-mono text-[11px]">
            {Array.from({ length: firstDayOfMonth }).map((_, idx) => (
              <div key={`empty-${idx}`} />
            ))}
            {Array.from({ length: daysInMonth }).map((_, idx) => {
              const day = idx + 1;
              const ymd = toYMD(new Date(year, month, day));
              const isStart = startDate === ymd;
              const isEnd = endDate === ymd;
              const inRange = startDate && endDate && ymd > startDate && ymd < endDate;

              return (
                <button
                  key={day}
                  type="button"
                  onClick={() => handleDayClick(day)}
                  className={`py-1.5 rounded text-[11px] font-medium transition ${
                    isStart || isEnd
                      ? 'bg-blue-600 text-white font-bold'
                      : inRange
                      ? 'bg-blue-50 text-blue-700'
                      : 'text-slate-700 hover:bg-slate-100'
                  }`}
                >
                  {day}
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
