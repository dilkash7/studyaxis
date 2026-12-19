'use client';

import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import type { DashboardMetrics } from '@/lib/dashboardMetrics';

interface FunnelChartProps {
  stages: DashboardMetrics['funnel'];
}

export default function FunnelChart({ stages }: FunnelChartProps) {
  const first = stages[0]?.count || 0;
  const max = Math.max(...stages.map((s) => s.count), 1);

  return (
    <div className="bg-white dark:bg-[#0B2348] border border-slate-200 dark:border-slate-800 rounded-2xl p-5">
      <div className="flex items-center justify-between mb-4">
        <div>
          <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100">Admission Funnel</h3>
          <p className="text-xs text-slate-500 dark:text-slate-400">Leads to confirmed admission for the selected period</p>
        </div>
      </div>

      {first === 0 ? (
        <p className="text-sm text-slate-400 py-8 text-center">No leads in this period yet.</p>
      ) : (
        <ol className="space-y-2">
          {stages.map((stage, index) => {
            const width = Math.max(4, Math.round((stage.count / max) * 100));
            const conversion = first ? Math.round((stage.count / first) * 1000) / 10 : 0;
            const previous = index > 0 ? stages[index - 1].count : stage.count;
            const dropOff = previous ? Math.round(((previous - stage.count) / previous) * 1000) / 10 : 0;

            return (
              <li key={stage.stage}>
                <Link
                  href={stage.href}
                  className="block rounded-xl px-3 py-2 hover:bg-slate-50 dark:hover:bg-slate-800/60 transition group"
                >
                  <div className="flex items-center justify-between gap-3 text-xs">
                    <span className="font-semibold text-slate-700 dark:text-slate-200 flex items-center gap-1">
                      {stage.stage}
                      <ArrowRight size={12} className="text-slate-300 group-hover:text-[#D9A12E] transition" />
                    </span>
                    <span className="flex items-center gap-3 text-slate-500 dark:text-slate-400">
                      <span className="font-bold text-slate-900 dark:text-slate-100">{stage.count}</span>
                      <span>{conversion}% of leads</span>
                      {index > 0 && dropOff > 0 && <span className="text-red-500">-{dropOff}%</span>}
                    </span>
                  </div>
                  <div className="mt-1.5 h-2 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-[#0B2348] to-[#D9A12E]"
                      style={{ width: `${width}%` }}
                    />
                  </div>
                </Link>
              </li>
            );
          })}
        </ol>
      )}
    </div>
  );
}
