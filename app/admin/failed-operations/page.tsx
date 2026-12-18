'use client';

import { useCallback, useEffect, useState } from 'react';
import axios from 'axios';
import Link from 'next/link';
import AdminLayout from '@/components/admin/AdminLayout';
import PageHeader from '@/components/admin/ui/PageHeader';
import EmptyState from '@/components/admin/ui/EmptyState';
import { AlertOctagon, CreditCard, FileWarning, ClipboardX, RefreshCw } from 'lucide-react';

interface FailedOp {
  id: string;
  category: 'payment' | 'document' | 'application';
  severity: 'high' | 'medium';
  title: string;
  detail: string;
  status: string;
  date: string;
  href: string;
}

interface Data {
  summary: { payments: number; documents: number; applications: number; total: number };
  operations: FailedOp[];
  recentDeletions: Array<{ id: string; description: string; adminName?: string; createdAt: string }>;
}

const CATEGORY_META: Record<string, { label: string; icon: any; color: string }> = {
  payment: { label: 'Payments', icon: CreditCard, color: 'bg-red-100 text-red-700' },
  document: { label: 'Documents', icon: FileWarning, color: 'bg-orange-100 text-orange-700' },
  application: { label: 'Applications', icon: ClipboardX, color: 'bg-amber-100 text-amber-700' },
};

export default function FailedOperationsPage() {
  const [data, setData] = useState<Data | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const token = typeof window !== 'undefined' ? localStorage.getItem('token') : '';
  const headers = { Authorization: `Bearer ${token}` };

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await axios.get('/api/admin/failed-operations', { headers });
      setData(res.data);
    } catch {
      setError('Could not load failed operations');
    } finally {
      setLoading(false);
    }
  }, [token]);

  useEffect(() => { load(); }, [load]);

  return (
    <AdminLayout title="Failed Operations">
      <PageHeader
        title="Failed Operations"
        description="Failed payments, rejected documents and rejected applications from the last 30 days."
        breadcrumbs={[{ label: 'Admin', href: '/admin/dashboard' }, { label: 'Failed Operations' }]}
        actions={
          <button type="button" onClick={load} className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-bold text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800">
            <RefreshCw size={14} /> Refresh
          </button>
        }
      />

      {error && <div className="mb-3 rounded-xl border border-red-200 bg-red-50 dark:bg-red-950/40 px-4 py-3 text-xs text-red-700 dark:text-red-300">{error}</div>}

      {loading ? (
        <div className="space-y-2">{Array.from({ length: 5 }).map((_, i) => <div key={i} className="h-14 rounded-xl bg-slate-100 dark:bg-slate-800 animate-pulse" />)}</div>
      ) : !data || data.operations.length === 0 ? (
        <div className="bg-white dark:bg-[#0B2348] border border-slate-200 dark:border-slate-800 rounded-2xl">
          <EmptyState icon={AlertOctagon} title="No failures" description="Failed payments, rejected documents and rejected applications will appear here." />
        </div>
      ) : (
        <>
          <div className="grid grid-cols-3 gap-4 mb-4">
            {Object.entries(CATEGORY_META).map(([key, meta]) => (
              <div key={key} className="bg-white dark:bg-[#0B2348] border border-slate-200 dark:border-slate-800 rounded-2xl p-4 flex items-center gap-3">
                <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${meta.color}`}><meta.icon size={18} /></div>
                <div>
                  <p className="text-xl font-extrabold text-slate-900 dark:text-slate-100">{data.summary[key as keyof Data['summary']]}</p>
                  <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">{meta.label}</p>
                </div>
              </div>
            ))}
          </div>

          <div className="bg-white dark:bg-[#0B2348] border border-slate-200 dark:border-slate-800 rounded-2xl overflow-hidden">
            <ul className="divide-y divide-slate-100 dark:divide-slate-800">
              {data.operations.map((op) => {
                const meta = CATEGORY_META[op.category] || CATEGORY_META.payment;
                const Icon = meta.icon;
                return (
                  <li key={op.id}>
                    <Link href={op.href} className="flex items-center gap-3 p-4 hover:bg-slate-50 dark:hover:bg-slate-800/50 transition">
                      <span className={`p-2 rounded-xl ${meta.color}`}><Icon size={16} /></span>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <p className="text-sm font-bold text-slate-900 dark:text-slate-100">{op.title}</p>
                          <span className="text-[10px] px-2 py-0.5 rounded-full font-bold bg-slate-100 dark:bg-slate-800 text-slate-500 uppercase">{op.status}</span>
                        </div>
                        <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 truncate">{op.detail}</p>
                      </div>
                      <span className="text-[11px] text-slate-400 whitespace-nowrap">
                        {new Date(op.date).toLocaleDateString('en-IN', { dateStyle: 'medium' })}
                      </span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>

          {data.recentDeletions.length > 0 && (
            <div className="mt-4 bg-white dark:bg-[#0B2348] border border-slate-200 dark:border-slate-800 rounded-2xl p-4">
              <h3 className="font-bold text-sm text-slate-900 dark:text-slate-100 mb-2">Recent deletions (audit)</h3>
              <ul className="space-y-1.5">
                {data.recentDeletions.map((d) => (
                  <li key={d.id} className="text-xs text-slate-500 flex justify-between gap-3">
                    <span className="truncate">{d.description}</span>
                    <span className="text-slate-400 whitespace-nowrap">{d.adminName || 'system'} · {new Date(d.createdAt).toLocaleDateString('en-IN')}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </>
      )}
    </AdminLayout>
  );
}
