'use client';

import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts';
import type { DashboardMetrics, TrendPoint } from '@/lib/dashboardMetrics';

interface TrendChartsProps {
  trends: DashboardMetrics['trends'];
}

interface ChartConfig {
  key: keyof DashboardMetrics['trends'];
  title: string;
  color: string;
  money?: boolean;
}

const CHARTS: ChartConfig[] = [
  { key: 'registrations', title: 'Student Registrations', color: '#2563eb' },
  { key: 'enquiries', title: 'Enquiries', color: '#d97706' },
  { key: 'applications', title: 'Applications', color: '#7c3aed' },
  { key: 'revenue', title: 'Revenue', color: '#059669', money: true },
];

function TrendCard({ title, color, data, money }: { title: string; color: string; data: TrendPoint[]; money?: boolean }) {
  const total = data.reduce((sum, point) => sum + point.value, 0);

  return (
    <div className="bg-white dark:bg-[#0B2348] border border-slate-200 dark:border-slate-800 rounded-2xl p-4">
      <div className="flex items-baseline justify-between mb-2">
        <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100">{title}</h3>
        <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
          {money ? `₹${total.toLocaleString('en-IN')}` : total.toLocaleString('en-IN')}
        </span>
      </div>
      {total === 0 ? (
        <div className="h-[160px] flex items-center justify-center text-xs text-slate-400">No data for this period</div>
      ) : (
        <ResponsiveContainer width="100%" height={160}>
          <AreaChart data={data} margin={{ top: 4, right: 4, bottom: 0, left: -18 }}>
            <defs>
              <linearGradient id={`grad-${title.replace(/\s+/g, '')}`} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor={color} stopOpacity={0.35} />
                <stop offset="100%" stopColor={color} stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
            <XAxis dataKey="label" tick={{ fontSize: 10 }} stroke="#94a3b8" />
            <YAxis tick={{ fontSize: 10 }} stroke="#94a3b8" allowDecimals={false} />
            <Tooltip formatter={(value) => (money ? `₹${Number(value).toLocaleString('en-IN')}` : String(value))} />
            <Area
              type="monotone"
              dataKey="value"
              stroke={color}
              strokeWidth={2}
              fill={`url(#grad-${title.replace(/\s+/g, '')})`}
            />
          </AreaChart>
        </ResponsiveContainer>
      )}
    </div>
  );
}

export default function TrendCharts({ trends }: TrendChartsProps) {
  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
      {CHARTS.map((chart) => (
        <TrendCard
          key={chart.key}
          title={chart.title}
          color={chart.color}
          data={trends[chart.key]}
          money={chart.money}
        />
      ))}
    </div>
  );
}
