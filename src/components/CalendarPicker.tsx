import React, { useState, useMemo } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';

interface CalendarPickerProps {
  selectedIso: string;
  onSelectDate: (date: { iso: string; fullLabel: string }) => void;
  monthsAhead?: number;
}

const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

export function toIsoDate(d: Date): string {
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function formatReadableDate(d: Date): string {
  return d.toLocaleDateString('en-US', {
    weekday: 'short',
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
}

export function getFirstSelectableDate(): { iso: string; fullLabel: string } {
  const d = new Date();
  d.setHours(0, 0, 0, 0);
  d.setDate(d.getDate() + 1);
  return { iso: toIsoDate(d), fullLabel: formatReadableDate(d) };
}

export const CalendarPicker: React.FC<CalendarPickerProps> = ({
  selectedIso,
  onSelectDate,
  monthsAhead = 12,
}) => {
  const today = useMemo(() => {
    const t = new Date();
    t.setHours(0, 0, 0, 0);
    return t;
  }, []);

  const initialView = useMemo(() => {
    const [y, m] = selectedIso.split('-').map(Number);
    if (y && m) return new Date(y, m - 1, 1);
    return new Date(today.getFullYear(), today.getMonth(), 1);
  }, [selectedIso, today]);

  const [viewMonth, setViewMonth] = useState<Date>(initialView);

  const minMonth = new Date(today.getFullYear(), today.getMonth(), 1);
  const maxMonth = new Date(today.getFullYear(), today.getMonth() + monthsAhead, 1);

  const canGoPrev = viewMonth.getTime() > minMonth.getTime();
  const canGoNext = viewMonth.getTime() < maxMonth.getTime();

  const year = viewMonth.getFullYear();
  const month = viewMonth.getMonth();
  const monthLabel = viewMonth.toLocaleDateString('en-US', {
    month: 'long',
    year: 'numeric',
  });

  const firstDayOffset = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const todayIso = toIsoDate(today);

  const cells: Array<{ date: Date; iso: string; day: number; disabled: boolean } | null> = [];
  for (let i = 0; i < firstDayOffset; i++) {
    cells.push(null);
  }
  for (let day = 1; day <= daysInMonth; day++) {
    const d = new Date(year, month, day);
    d.setHours(0, 0, 0, 0);
    const iso = toIsoDate(d);
    const isPastOrToday = d.getTime() <= today.getTime();
    cells.push({
      date: d,
      iso,
      day,
      disabled: isPastOrToday,
    });
  }

  return (
    <div className="bg-white border border-[#E4DFD7] rounded-2xl p-4 sm:p-5 space-y-3">
      <div className="flex items-center justify-between">
        <button
          type="button"
          disabled={!canGoPrev}
          onClick={() => setViewMonth(new Date(year, month - 1, 1))}
          className="p-2 rounded-lg border border-[#E4DFD7] text-[#1E2621] hover:bg-[#F3EFEA] disabled:opacity-35 disabled:cursor-not-allowed transition-colors cursor-pointer"
          aria-label="Previous month"
        >
          <ChevronLeft className="w-4 h-4" />
        </button>

        <h4 className="text-sm sm:text-base font-editorial font-semibold text-[#1E2621]">
          {monthLabel}
        </h4>

        <button
          type="button"
          disabled={!canGoNext}
          onClick={() => setViewMonth(new Date(year, month + 1, 1))}
          className="p-2 rounded-lg border border-[#E4DFD7] text-[#1E2621] hover:bg-[#F3EFEA] disabled:opacity-35 disabled:cursor-not-allowed transition-colors cursor-pointer"
          aria-label="Next month"
        >
          <ChevronRight className="w-4 h-4" />
        </button>
      </div>

      <div className="grid grid-cols-7 gap-1 text-center">
        {WEEKDAYS.map((wd) => (
          <div key={wd} className="text-[11px] font-medium py-1.5 text-[#526056]">
            {wd}
          </div>
        ))}

        {cells.map((cell, idx) => {
          if (!cell) {
            return <div key={`empty-${idx}`} className="h-9 sm:h-10" />;
          }
          const isSelected = cell.iso === selectedIso;
          const isToday = cell.iso === todayIso;
          return (
            <button
              key={cell.iso}
              type="button"
              disabled={cell.disabled}
              onClick={() =>
                onSelectDate({
                  iso: cell.iso,
                  fullLabel: formatReadableDate(cell.date),
                })
              }
              aria-label={formatReadableDate(cell.date)}
              aria-pressed={isSelected}
              className={`h-9 sm:h-10 rounded-lg text-xs sm:text-sm font-tabular transition-all duration-150 flex items-center justify-center ${
                isSelected
                  ? 'bg-[#2F5D46] text-white font-semibold shadow-xs'
                  : cell.disabled
                  ? 'text-[#526056]/35 line-through cursor-not-allowed'
                  : isToday
                  ? 'border border-[#2F5D46]/40 text-[#2F5D46] font-medium'
                  : 'text-[#1E2621] hover:bg-[#2F5D46]/10 hover:text-[#2F5D46] cursor-pointer font-medium'
              }`}
            >
              {cell.day}
            </button>
          );
        })}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-[#E4DFD7]/70 text-[11px] text-[#526056]">
        <span>Pick any available day up to {monthsAhead} months ahead</span>
        <span>Open Mon – Sun</span>
      </div>
    </div>
  );
};
