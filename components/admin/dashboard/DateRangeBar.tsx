'use client';

import { CalendarDays, RefreshCw } from 'lucide-react';

export interface DateRangeValue {
  from: string;
  to: string;
}

function toIsoDate(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function daysAgo(count: number): Date {
  const date = new Date();
  date.setDate(date.getDate() - count);
  return date;
}

export const RANGE_PRESETS: Array<{ key: string; label: string; compute: () => DateRangeValue }> = [
  { key: 'today', label: 'Today', compute: () => ({ from: toIsoDate(new Date()), to: toIsoDate(new Date()) }) },
  { key: 'yesterday', label: 'Yesterday', compute: () => ({ from: toIsoDate(daysAgo(1)), to: toIsoDate(daysAgo(1)) }) },
  { key: '7d', label: 'Last 7 days', compute: () => ({ from: toIsoDate(daysAgo(6)), to: toIsoDate(new Date()) }) },
  { key: '30d', label: 'Last 30 days', compute: () => ({ from: toIsoDate(daysAgo(29)), to: toIsoDate(new Date()) }) },
  {
    key: 'thisMonth',
    label: 'This month',
    compute: () => {
      const now = new Date();
      return { from: toIsoDate(new Date(now.getFullYear(), now.getMonth(), 1)), to: toIsoDate(now) };
    },
  },
  {
    key: 'prevMonth',
    label: 'Previous month',
    compute: () => {
      const now = new Date();
      const first = new Date(now.getFullYear(), now.getMonth() - 1, 1);
      const last = new Date(now.getFullYear(), now.getMonth(), 0);
      return { from: toIsoDate(first), to: toIsoDate(last) };
    },
  },
];

interface DateRangeBarProps {
  value: DateRangeValue;
  activePreset: string;
  loading: boolean;
  onPreset: (presetKey: string) => void;
  onCustomChange: (value: DateRangeValue) => void;
  onRefresh: () => void;
}

export default function DateRangeBar({
  value,
  activePreset,
  loading,
  onPreset,
  onCustomChange,
  onRefresh,
}: DateRangeBarProps) {
  return (
    <div className="flex flex-col xl:flex-row xl:items-center gap-3 bg-white dark:bg-[#0B2348] border border-slate-200 dark:border-slate-800 rounded-2xl p-3">
      <div className="flex items-center gap-2 text-slate-600 dark:text-slate-300 text-xs font-semibold shrink-0">
        <CalendarDays size={16} className="text-[#D9A12E]" />
        <span>Date range</span>
      </div>

      <div className="flex flex-wrap gap-1.5">
        {RANGE_PRESETS.map((preset) => (
          <button
            key={preset.key}
            type="button"
            onClick={() => onPreset(preset.key)}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition ${
              activePreset === preset.key
                ? 'bg-[#0B2348] text-white dark:bg-[#D9A12E] dark:text-[#071832]'
                : 'bg-slate-100 text-slate-600 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700'
            }`}
          >
            {preset.label}
          </button>
        ))}
      </div>

      <div className="flex items-center gap-2 xl:ml-auto">
        <input
          type="date"
          aria-label="From date"
          value={value.from}
          max={value.to}
          onChange={(e) => onCustomChange({ ...value, from: e.target.value })}
          className="border border-slate-200 dark:border-slate-700 rounded-lg px-2.5 py-1.5 text-xs bg-white dark:bg-[#071832] text-slate-700 dark:text-slate-200"
        />
        <span className="text-slate-400 text-xs">to</span>
        <input
          type="date"
          aria-label="To date"
          value={value.to}
          min={value.from}
          onChange={(e) => onCustomChange({ ...value, to: e.target.value })}
          className="border border-slate-200 dark:border-slate-700 rounded-lg px-2.5 py-1.5 text-xs bg-white dark:bg-[#071832] text-slate-700 dark:text-slate-200"
        />
        <button
          type="button"
          onClick={onRefresh}
          disabled={loading}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 disabled:opacity-50"
        >
          <RefreshCw size={14} className={loading ? 'animate-spin' : ''} />
          Refresh
        </button>
      </div>
    </div>
  );
}
