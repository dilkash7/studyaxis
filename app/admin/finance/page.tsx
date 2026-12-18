'use client';

import { useCallback, useEffect, useState } from 'react';
import axios from 'axios';
import AdminLayout from '@/components/admin/AdminLayout';
import PageHeader from '@/components/admin/ui/PageHeader';
import EmptyState from '@/components/admin/ui/EmptyState';
import { CreditCard, IndianRupee, Clock, AlertTriangle, RefreshCw, Landmark } from 'lucide-react';

interface FinanceData {
  summary: { collected: number; pending: number; refunded: number; totalTransactions: number; failedCount: number };
  collectionsTrend: Array<{ label: string; value: number }>;
  byStatus: Record<string, { count: number; amount: number }>;
  byType: Record<string, { count: number; amount: number }>;
  byMethod: Record<string, { count: number; amount: number }>;
  byCollege: Record<string, { count: number; amount: number }>;
  recent: Array<{ id: string; student: string; collegeName?: string; course?: string; amount: number; status: string; method: string; receiptNumber?: string; createdAt: string }>;
}

const inr = (n: number) => `₹${(n || 0).toLocaleString('en-IN')}`;

const STATUS_STYLES: Record<string, string> = {
  Completed: 'bg-emerald-100 text-emerald-700',
  Pending: 'bg-amber-100 text-amber-700',
  Failed: 'bg-red-100 text-red-700',
  Refunded: 'bg-slate-100 text-slate-600',
  Cancelled: 'bg-slate-100 text-slate-500',
};

export default function FinancePage() {
  const [data, setData] = useState<FinanceData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [range, setRange] = useState('30d');

  const token = typeof window !== 'undefined' ? localStorage.getItem('token') : '';
  const headers = { Authorization: `Bearer ${token}` };

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const to = new Date();
      const from = new Date();
      if (range === '7d') from.setDate(from.getDate() - 7);
      else if (range === '90d') from.setDate(from.getDate() - 90);
      else if (range === 'all') from.setFullYear(2000);
      else from.setDate(from.getDate() - 30);
      const res = await axios.get('/api/admin/finance', {
        params: { from: from.toISOString(), to: to.toISOString() },
        headers,
      });
      setData(res.data);
    } catch {
      setError('Could not load finance data');
    } finally {
      setLoading(false);
    }
  }, [range, token]);

  useEffect(() => { load(); }, [load]);

  const maxTrend = Math.max(1, ...(data?.collectionsTrend.map((t) => t.value) || [1]));
  const topColleges = Object.entries(data?.byCollege || {})
    .sort((a, b) => b[1].amount - a[1].amount)
    .slice(0, 8);
  const maxCollege = Math.max(1, ...topColleges.map(([, v]) => v.amount));

  const Breakdown = ({ title, rows, showAmount = true }: { title: string; rows: Array<[string, { count: number; amount: number }]>; showAmount?: boolean }) => (
    <div className="bg-white dark:bg-[#0B2348] border border-slate-200 dark:border-slate-800 rounded-2xl p-4">
      <h3 className="font-bold text-sm text-slate-900 dark:text-slate-100 mb-3">{title}</h3>
      {rows.length === 0 ? (
        <p className="text-xs text-slate-400">No data in range.</p>
      ) : (
        <ul className="space-y-2">
          {rows.slice(0, 8).map(([key, v]) => (
            <li key={key} className="flex items-center justify-between text-xs">
              <span className="text-slate-600 dark:text-slate-300 truncate pr-2">{key}</span>
              <span className="font-bold text-slate-800 dark:text-slate-100 whitespace-nowrap">
                {showAmount ? inr(v.amount) : ''} <span className="text-slate-400 font-normal">({v.count})</span>
              </span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );

  return (
    <AdminLayout title="Finance">
      <PageHeader
        title="Finance Dashboard"
        description="Collections, receivables and payment breakdowns."
        breadcrumbs={[{ label: 'Admin', href: '/admin/dashboard' }, { label: 'Finance' }]}
        actions={
          <div className="flex items-center gap-2">
            <div className="flex rounded-xl border border-slate-200 dark:border-slate-700 overflow-hidden">
              {['7d', '30d', '90d', 'all'].map((r) => (
                <button
                  key={r}
                  type="button"
                  onClick={() => setRange(r)}
                  className={`px-3 py-1.5 text-xs font-bold ${range === r ? 'bg-[#0B2348] text-white dark:bg-[#D9A12E] dark:text-[#071832]' : 'bg-white dark:bg-[#0B2348] text-slate-600 dark:text-slate-300'}`}
                >
                  {r === 'all' ? 'All' : r}
                </button>
              ))}
            </div>
            <button type="button" onClick={load} className="p-2 rounded-xl border border-slate-200 dark:border-slate-700 text-slate-500 hover:bg-slate-50 dark:hover:bg-slate-800">
              <RefreshCw size={15} />
            </button>
          </div>
        }
      />

      {error && <div className="mb-3 rounded-xl border border-red-200 bg-red-50 dark:bg-red-950/40 px-4 py-3 text-xs text-red-700 dark:text-red-300">{error}</div>}

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">{Array.from({ length: 4 }).map((_, i) => <div key={i} className="h-24 rounded-2xl bg-slate-100 dark:bg-slate-800 animate-pulse" />)}</div>
      ) : !data ? (
        <EmptyState icon={CreditCard} title="No finance data" description="Payment records will appear here." />
      ) : (
        <>
          {/* KPIs */}
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 mb-4">
            {[
              { icon: IndianRupee, label: 'Collected', value: inr(data.summary.collected), tone: 'text-emerald-600' },
              { icon: Clock, label: 'Pending', value: inr(data.summary.pending), tone: 'text-amber-600' },
              { icon: CreditCard, label: 'Transactions', value: String(data.summary.totalTransactions), tone: 'text-slate-800 dark:text-slate-100' },
              { icon: AlertTriangle, label: 'Failed / Refunded', value: `${data.summary.failedCount} / ${inr(data.summary.refunded)}`, tone: 'text-red-600' },
            ].map(({ icon: Icon, label, value, tone }) => (
              <div key={label} className="bg-white dark:bg-[#0B2348] border border-slate-200 dark:border-slate-800 rounded-2xl p-4 flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-[#0B2348]/5 dark:bg-slate-800 flex items-center justify-center text-[#D9A12E]"><Icon size={18} /></div>
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">{label}</p>
                  <p className={`text-lg font-extrabold ${tone}`}>{value}</p>
                </div>
              </div>
            ))}
          </div>

          <div className="grid grid-cols-1 xl:grid-cols-3 gap-4 mb-4">
            {/* Collections trend */}
            <div className="xl:col-span-2 bg-white dark:bg-[#0B2348] border border-slate-200 dark:border-slate-800 rounded-2xl p-4">
              <h3 className="font-bold text-sm text-slate-900 dark:text-slate-100 mb-3 flex items-center gap-2">
                <Landmark size={15} className="text-[#D9A12E]" /> Collections trend
              </h3>
              {data.collectionsTrend.length === 0 ? (
                <p className="text-xs text-slate-400">No completed payments in range.</p>
              ) : (
                <div className="flex items-end gap-1 h-40">
                  {data.collectionsTrend.map((t, i) => (
                    <div key={i} className="flex-1 flex flex-col items-center gap-1 group">
                      <div
                        className="w-full rounded-t bg-gradient-to-t from-[#0B2348] to-[#D9A12E] transition-all"
                        style={{ height: `${Math.max(4, (t.value / maxTrend) * 120)}px` }}
                        title={`${t.label}: ${inr(t.value)}`}
                      />
                      <span className="text-[9px] text-slate-400 truncate w-full text-center">{t.label}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <Breakdown title="By status" rows={Object.entries(data.byStatus)} />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4 mb-4">
            <Breakdown title="By type" rows={Object.entries(data.byType)} />
            <Breakdown title="By method" rows={Object.entries(data.byMethod)} />
            <div className="md:col-span-2 bg-white dark:bg-[#0B2348] border border-slate-200 dark:border-slate-800 rounded-2xl p-4">
              <h3 className="font-bold text-sm text-slate-900 dark:text-slate-100 mb-3">Top colleges by collection</h3>
              {topColleges.length === 0 ? (
                <p className="text-xs text-slate-400">No data in range.</p>
              ) : (
                <ul className="space-y-2">
                  {topColleges.map(([name, v]) => (
                    <li key={name} className="text-xs">
                      <div className="flex justify-between mb-0.5">
                        <span className="text-slate-600 dark:text-slate-300 truncate">{name}</span>
                        <span className="font-bold text-slate-800 dark:text-slate-100">{inr(v.amount)} <span className="text-slate-400 font-normal">({v.count})</span></span>
                      </div>
                      <div className="h-1.5 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                        <div className="h-full rounded-full bg-[#D9A12E]" style={{ width: `${(v.amount / maxCollege) * 100}%` }} />
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>

          {/* Recent transactions */}
          <div className="bg-white dark:bg-[#0B2348] border border-slate-200 dark:border-slate-800 rounded-2xl overflow-hidden">
            <div className="p-4 border-b border-slate-100 dark:border-slate-800">
              <h3 className="font-bold text-sm text-slate-900 dark:text-slate-100">Recent transactions</h3>
            </div>
            {data.recent.length === 0 ? (
              <EmptyState icon={CreditCard} title="No transactions" description="Payments will appear here." />
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead>
                    <tr className="bg-slate-50 dark:bg-slate-800/50 text-slate-500 text-xs uppercase tracking-wider">
                      <th className="px-4 py-2.5 font-semibold">Student</th>
                      <th className="px-4 py-2.5 font-semibold">College / Course</th>
                      <th className="px-4 py-2.5 font-semibold">Amount</th>
                      <th className="px-4 py-2.5 font-semibold">Method</th>
                      <th className="px-4 py-2.5 font-semibold">Receipt</th>
                      <th className="px-4 py-2.5 font-semibold">Status</th>
                      <th className="px-4 py-2.5 font-semibold">Date</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                    {data.recent.map((p) => (
                      <tr key={p.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                        <td className="px-4 py-2.5 font-semibold text-slate-800 dark:text-slate-100">{p.student}</td>
                        <td className="px-4 py-2.5 text-slate-500">{p.collegeName || '—'}{p.course ? ` · ${p.course}` : ''}</td>
                        <td className="px-4 py-2.5 font-bold">{inr(p.amount)}</td>
                        <td className="px-4 py-2.5 text-slate-500">{p.method}</td>
                        <td className="px-4 py-2.5 font-mono text-xs text-slate-400">{p.receiptNumber || '—'}</td>
                        <td className="px-4 py-2.5">
                          <span className={`text-[10px] px-2 py-0.5 rounded-full font-bold ${STATUS_STYLES[p.status] || STATUS_STYLES.Pending}`}>{p.status}</span>
                        </td>
                        <td className="px-4 py-2.5 text-xs text-slate-400 whitespace-nowrap">
                          {new Date(p.createdAt).toLocaleDateString('en-IN', { dateStyle: 'medium' })}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </>
      )}
    </AdminLayout>
  );
}
