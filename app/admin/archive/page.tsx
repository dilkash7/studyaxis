'use client';

import { useCallback, useEffect, useState } from 'react';
import axios from 'axios';
import { useRouter } from 'next/navigation';
import AdminLayout from '@/components/admin/AdminLayout';
import PageHeader from '@/components/admin/ui/PageHeader';
import EmptyState from '@/components/admin/ui/EmptyState';
import { FolderArchive, RotateCcw, RefreshCw, Archive } from 'lucide-react';

interface ArchiveItem {
  id: string;
  title: string;
  subtitle: string;
  status: string;
  updatedAt: string;
  restore: Record<string, unknown> & { type: string };
}

interface ArchiveData {
  students: ArchiveItem[];
  leads: ArchiveItem[];
  applications: ArchiveItem[];
  colleges: ArchiveItem[];
  courses: ArchiveItem[];
  campuses: ArchiveItem[];
}

const SECTIONS: Array<{ key: keyof ArchiveData; label: string; endpoint: string; bodyKey: string }> = [
  { key: 'students', label: 'Students', endpoint: '/api/admin/students', bodyKey: 'accountStatus' },
  { key: 'leads', label: 'Leads', endpoint: '/api/leads', bodyKey: 'status' },
  { key: 'applications', label: 'Applications', endpoint: '/api/applications', bodyKey: 'status' },
  { key: 'colleges', label: 'Colleges', endpoint: '/api/colleges', bodyKey: 'active' },
  { key: 'courses', label: 'Courses', endpoint: '/api/courses', bodyKey: 'active' },
  { key: 'campuses', label: 'Campuses', endpoint: '/api/campuses', bodyKey: 'active' },
];

export default function ArchivePage() {
  const router = useRouter();
  const [data, setData] = useState<ArchiveData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [restoring, setRestoring] = useState<string | null>(null);

  const token = typeof window !== 'undefined' ? localStorage.getItem('token') : '';
  const headers = { Authorization: `Bearer ${token}` };

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await axios.get('/api/admin/archive', { headers });
      setData(res.data.sections);
    } catch {
      setError('Could not load archive');
    } finally {
      setLoading(false);
    }
  }, [token]);

  useEffect(() => { load(); }, [load]);

  const restore = async (section: (typeof SECTIONS)[number], item: ArchiveItem) => {
    setRestoring(item.id);
    try {
      const body: Record<string, unknown> = { [section.bodyKey]: item.restore[section.bodyKey] };
      await axios.put(`${section.endpoint}/${item.id}`, body, { headers });
      setData((prev) => prev && { ...prev, [section.key]: prev[section.key].filter((i) => i.id !== item.id) });
    } catch {
      setError(`Could not restore ${section.label.toLowerCase().slice(0, -1)}`);
    } finally {
      setRestoring(null);
    }
  };

  const total = data ? SECTIONS.reduce((sum, s) => sum + data[s.key].length, 0) : 0;

  return (
    <AdminLayout title="Archive & Recovery">
      <PageHeader
        title="Archive & Recovery"
        description="Inactive, suspended, lost and closed records — restore them to active states when needed."
        breadcrumbs={[{ label: 'Admin', href: '/admin/dashboard' }, { label: 'Archive & Recovery' }]}
        actions={
          <button type="button" onClick={load} className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-bold text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800">
            <RefreshCw size={14} /> Refresh
          </button>
        }
      />

      {error && <div className="mb-3 rounded-xl border border-red-200 bg-red-50 dark:bg-red-950/40 px-4 py-3 text-xs text-red-700 dark:text-red-300">{error}</div>}

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {Array.from({ length: 6 }).map((_, i) => <div key={i} className="h-48 rounded-2xl bg-slate-100 dark:bg-slate-800 animate-pulse" />)}
        </div>
      ) : !data || total === 0 ? (
        <div className="bg-white dark:bg-[#0B2348] border border-slate-200 dark:border-slate-800 rounded-2xl">
          <EmptyState icon={Archive} title="Nothing archived" description="Suspended students, lost leads, rejected applications and inactive colleges/courses/campuses will appear here." />
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {SECTIONS.map((section) => {
            const items = data[section.key];
            if (items.length === 0) return null;
            return (
              <div key={section.key} className="bg-white dark:bg-[#0B2348] border border-slate-200 dark:border-slate-800 rounded-2xl overflow-hidden">
                <div className="px-4 py-3 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">
                  <h3 className="font-bold text-sm text-slate-900 dark:text-slate-100 flex items-center gap-2">
                    <FolderArchive size={15} className="text-[#D9A12E]" /> {section.label}
                  </h3>
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-500">{items.length}</span>
                </div>
                <ul className="divide-y divide-slate-100 dark:divide-slate-800 max-h-96 overflow-y-auto">
                  {items.map((item) => (
                    <li key={item.id} className="p-3 flex items-center gap-3">
                      <div className="flex-1 min-w-0">
                        <p className="text-xs font-bold text-slate-800 dark:text-slate-100 truncate">{item.title}</p>
                        <p className="text-[11px] text-slate-400 truncate">{item.subtitle}</p>
                      </div>
                      <button
                        type="button"
                        disabled={restoring === item.id}
                        onClick={() => restore(section, item)}
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-emerald-50 text-emerald-700 text-[11px] font-bold hover:bg-emerald-100 disabled:opacity-50 shrink-0"
                        title={`Restore to ${String(item.restore[section.bodyKey])}`}
                      >
                        <RotateCcw size={12} /> Restore
                      </button>
                    </li>
                  ))}
                </ul>
              </div>
            );
          })}
        </div>
      )}
    </AdminLayout>
  );
}
