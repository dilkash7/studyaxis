'use client';

import { useCallback, useEffect, useState } from 'react';
import axios from 'axios';
import AdminLayout from '@/components/admin/AdminLayout';
import DateRangeBar, { RANGE_PRESETS, type DateRangeValue } from '@/components/admin/dashboard/DateRangeBar';
import KpiGrid from '@/components/admin/dashboard/KpiGrid';
import FunnelChart from '@/components/admin/dashboard/FunnelChart';
import TrendCharts from '@/components/admin/dashboard/TrendCharts';
import RecentActivityPanel from '@/components/admin/dashboard/RecentActivityPanel';
import TodayOperationsPanel from '@/components/admin/dashboard/TodayOperationsPanel';
import type { DashboardMetrics } from '@/lib/dashboardMetrics';

function defaultRange(): DateRangeValue {
  return RANGE_PRESETS.find((p) => p.key === '30d')!.compute();
}

export default function DashboardPage() {
  const [range, setRange] = useState<DateRangeValue>(defaultRange);
  const [activePreset, setActivePreset] = useState('30d');
  const [metrics, setMetrics] = useState<DashboardMetrics | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [adminName, setAdminName] = useState('Admin');

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (!token) return;
    try {
      const payload = JSON.parse(atob(token.split('.')[1]));
      if (payload.name) setAdminName(payload.name);
    } catch {}
  }, []);

  const loadMetrics = useCallback(async (value: DateRangeValue) => {
    setLoading(true);
    setError('');
    try {
      const token = localStorage.getItem('token');
      const res = await axios.get('/api/admin/dashboard', {
        params: { from: value.from, to: value.to },
        headers: token ? { Authorization: `Bearer ${token}` } : {},
      });
      setMetrics(res.data as DashboardMetrics);
    } catch (err) {
      const message = axios.isAxiosError(err) ? err.response?.data?.error || err.message : 'Failed to load dashboard';
      setError(message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!range.from || !range.to) return;
    loadMetrics(range);
  }, [range, loadMetrics]);

  const handlePreset = (key: string) => {
    const preset = RANGE_PRESETS.find((p) => p.key === key);
    if (!preset) return;
    setActivePreset(key);
    setRange(preset.compute());
  };

  const handleCustom = (value: DateRangeValue) => {
    setActivePreset('custom');
    setRange(value);
  };

  const today = new Date().toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });

  return (
    <AdminLayout title="Dashboard">
      <div className="space-y-4">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-2">
          <div>
            <h1 className="text-xl font-extrabold text-slate-900 dark:text-slate-100">Welcome back, {adminName}</h1>
            <p className="text-xs text-slate-500 dark:text-slate-400">{today}</p>
          </div>
        </div>

        <DateRangeBar
          value={range}
          activePreset={activePreset}
          loading={loading}
          onPreset={handlePreset}
          onCustomChange={handleCustom}
          onRefresh={() => loadMetrics(range)}
        />

        {error ? (
          <div className="bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-900 rounded-2xl p-6 text-center">
            <p className="text-sm font-semibold text-red-700 dark:text-red-300">Could not load dashboard metrics</p>
            <p className="text-xs text-red-500 mt-1">{error}</p>
            <button
              type="button"
              onClick={() => loadMetrics(range)}
              className="mt-3 px-4 py-1.5 rounded-lg bg-red-600 text-white text-xs font-bold hover:bg-red-700"
            >
              Retry
            </button>
          </div>
        ) : loading && !metrics ? (
          <div className="space-y-4">
            <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-6 gap-3">
              {Array.from({ length: 12 }).map((_, i) => (
                <div key={i} className="h-[110px] rounded-2xl bg-white dark:bg-[#0B2348] border border-slate-200 dark:border-slate-800 animate-pulse" />
              ))}
            </div>
            <div className="h-[280px] rounded-2xl bg-white dark:bg-[#0B2348] border border-slate-200 dark:border-slate-800 animate-pulse" />
          </div>
        ) : metrics ? (
          <>
            <KpiGrid kpis={metrics.kpis} />

            <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
              <FunnelChart stages={metrics.funnel} />
              <RecentActivityPanel items={metrics.recentActivity} />
            </div>

            <TrendCharts trends={metrics.trends} />

            <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
              <TodayOperationsPanel today={metrics.today} />
              <BreakdownSummary metrics={metrics} />
            </div>
          </>
        ) : null}
      </div>
    </AdminLayout>
  );
}

function BreakdownSummary({ metrics }: { metrics: DashboardMetrics }) {
  const groups = [
    { title: 'Lead sources', items: metrics.breakdowns.leadSources },
    { title: 'Course interest', items: metrics.breakdowns.courseInterest },
    { title: 'Top colleges', items: metrics.breakdowns.topColleges },
    { title: 'Application statuses', items: metrics.breakdowns.applicationStatuses },
  ];

  return (
    <div className="bg-white dark:bg-[#0B2348] border border-slate-200 dark:border-slate-800 rounded-2xl p-5">
      <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100 mb-3">Breakdown</h3>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {groups.map((group) => (
          <div key={group.title}>
            <p className="text-[11px] font-bold uppercase tracking-wide text-slate-500 dark:text-slate-400 mb-1">{group.title}</p>
            {group.items.length === 0 ? (
              <p className="text-xs text-slate-400">No data</p>
            ) : (
              <ul className="space-y-1">
                {group.items.slice(0, 5).map((item) => (
                  <li key={item.name} className="flex justify-between text-xs text-slate-600 dark:text-slate-300">
                    <span className="truncate pr-2">{item.name}</span>
                    <span className="font-bold text-slate-900 dark:text-slate-100">{item.value}</span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
