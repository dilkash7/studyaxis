'use client';

import { useCallback, useEffect, useState } from 'react';
import axios from 'axios';
import AdminLayout from '@/components/admin/AdminLayout';
import PageHeader from '@/components/admin/ui/PageHeader';
import { Activity, Database, Server, MemoryStick, RefreshCw, CheckCircle2, XCircle, Clock } from 'lucide-react';

interface Health {
  uptime: { processMs: number; nodeVersion: string; env: string };
  database: { status: string; latencyMs: number; name: string; collections: number };
  memory: { rssMb: number; heapUsedMb: number; heapTotalMb: number };
  activeAdmins: number;
  integrations: Record<string, Array<{ key: string; configured: boolean }>>;
  recentActivity: Array<{ _id: string; action: string; module: string; adminName?: string; description?: string; createdAt: string }>;
}

const GROUP_LABELS: Record<string, string> = {
  database: 'Database',
  auth: 'Authentication',
  storage: 'Media Storage',
  email: 'Email',
  messaging: 'Messaging',
  ocr: 'OCR / Vision',
  cron: 'Scheduled Jobs',
};

const KEY_LABELS: Record<string, string> = {
  MONGODB_URI: 'MongoDB URI',
  JWT_SECRET: 'JWT Secret',
  CLOUDINARY_CLOUD_NAME: 'Cloudinary cloud',
  CLOUDINARY_API_KEY: 'Cloudinary API key',
  CLOUDINARY_API_SECRET: 'Cloudinary API secret',
  SMTP_HOST: 'SMTP host',
  SMTP_USER: 'SMTP user',
  EMAIL_FROM: 'Sender address',
  RESEND_API_KEY: 'Resend API key',
  TWILIO_ACCOUNT_SID: 'Twilio SID',
  TWILIO_AUTH_TOKEN: 'Twilio token',
  NEXT_PUBLIC_WHATSAPP_NUMBER: 'WhatsApp number',
  GOOGLE_VISION_KEY_JSON: 'Google Vision key',
  GOOGLE_APPLICATION_CREDENTIALS: 'Google credentials',
  CRON_SECRET: 'Cron secret',
};

function formatUptime(ms: number) {
  const s = Math.floor(ms / 1000);
  const d = Math.floor(s / 86400);
  const h = Math.floor((s % 86400) / 3600);
  const m = Math.floor((s % 3600) / 60);
  if (d > 0) return `${d}d ${h}h`;
  if (h > 0) return `${h}h ${m}m`;
  return `${m}m ${s % 60}s`;
}

export default function SystemHealthPage() {
  const [data, setData] = useState<Health | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const token = typeof window !== 'undefined' ? localStorage.getItem('token') : '';
  const headers = { Authorization: `Bearer ${token}` };

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await axios.get('/api/admin/system-health', { headers });
      setData(res.data);
    } catch {
      setError('Could not load system health');
    } finally {
      setLoading(false);
    }
  }, [token]);

  useEffect(() => { load(); }, [load]);

  const allConfigured = data ? Object.values(data.integrations).flat().every((i) => i.configured) : false;

  return (
    <AdminLayout title="System Health">
      <PageHeader
        title="System Health"
        description="Database, memory, uptime and integration configuration status."
        breadcrumbs={[{ label: 'Admin', href: '/admin/dashboard' }, { label: 'System Health' }]}
        actions={
          <button type="button" onClick={load} className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-bold text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800">
            <RefreshCw size={14} /> Refresh
          </button>
        }
      />

      {error && <div className="mb-3 rounded-xl border border-red-200 bg-red-50 dark:bg-red-950/40 px-4 py-3 text-xs text-red-700 dark:text-red-300">{error}</div>}

      {loading || !data ? (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">{Array.from({ length: 3 }).map((_, i) => <div key={i} className="h-32 rounded-2xl bg-slate-100 dark:bg-slate-800 animate-pulse" />)}</div>
      ) : (
        <>
          {/* Status cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 mb-4">
            <div className="bg-white dark:bg-[#0B2348] border border-slate-200 dark:border-slate-800 rounded-2xl p-4">
              <div className="flex items-center gap-3">
                <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${data.database.status === 'connected' ? 'bg-emerald-100 text-emerald-600' : 'bg-red-100 text-red-600'}`}>
                  <Database size={18} />
                </div>
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Database</p>
                  <p className="text-sm font-extrabold text-slate-900 dark:text-slate-100 capitalize">{data.database.status}</p>
                  <p className="text-[11px] text-slate-400">{data.database.latencyMs}ms · {data.database.collections} collections</p>
                </div>
              </div>
            </div>
            <div className="bg-white dark:bg-[#0B2348] border border-slate-200 dark:border-slate-800 rounded-2xl p-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-blue-100 text-blue-600 flex items-center justify-center"><Server size={18} /></div>
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Uptime</p>
                  <p className="text-sm font-extrabold text-slate-900 dark:text-slate-100">{formatUptime(data.uptime.processMs)}</p>
                  <p className="text-[11px] text-slate-400">Node {data.uptime.nodeVersion} · {data.uptime.env}</p>
                </div>
              </div>
            </div>
            <div className="bg-white dark:bg-[#0B2348] border border-slate-200 dark:border-slate-800 rounded-2xl p-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-violet-100 text-violet-600 flex items-center justify-center"><MemoryStick size={18} /></div>
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Memory</p>
                  <p className="text-sm font-extrabold text-slate-900 dark:text-slate-100">{data.memory.heapUsedMb} / {data.memory.heapTotalMb} MB</p>
                  <p className="text-[11px] text-slate-400">RSS {data.memory.rssMb} MB · {data.activeAdmins} active admins</p>
                </div>
              </div>
            </div>
            <div className="bg-white dark:bg-[#0B2348] border border-slate-200 dark:border-slate-800 rounded-2xl p-4">
              <div className="flex items-center gap-3">
                <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${allConfigured ? 'bg-emerald-100 text-emerald-600' : 'bg-amber-100 text-amber-600'}`}>
                  <Activity size={18} />
                </div>
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Integrations</p>
                  <p className="text-sm font-extrabold text-slate-900 dark:text-slate-100">{allConfigured ? 'All configured' : 'Check config'}</p>
                  <p className="text-[11px] text-slate-400">{Object.values(data.integrations).flat().filter((i) => i.configured).length}/{Object.values(data.integrations).flat().length} env vars set</p>
                </div>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {/* Integrations */}
            <div className="bg-white dark:bg-[#0B2348] border border-slate-200 dark:border-slate-800 rounded-2xl p-4">
              <h3 className="font-bold text-sm text-slate-900 dark:text-slate-100 mb-3">Integrations</h3>
              <div className="space-y-4">
                {Object.entries(data.integrations).map(([group, items]) => (
                  <div key={group}>
                    <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1.5">{GROUP_LABELS[group] || group}</p>
                    <ul className="space-y-1">
                      {items.map((item) => (
                        <li key={item.key} className="flex items-center justify-between text-xs">
                          <span className="text-slate-600 dark:text-slate-300">{KEY_LABELS[item.key] || item.key}</span>
                          {item.configured ? (
                            <span className="inline-flex items-center gap-1 text-emerald-600 font-semibold"><CheckCircle2 size={13} /> Set</span>
                          ) : (
                            <span className="inline-flex items-center gap-1 text-slate-400 font-semibold"><XCircle size={13} /> Missing</span>
                          )}
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            </div>

            {/* Recent activity */}
            <div className="bg-white dark:bg-[#0B2348] border border-slate-200 dark:border-slate-800 rounded-2xl p-4">
              <h3 className="font-bold text-sm text-slate-900 dark:text-slate-100 mb-3 flex items-center gap-2">
                <Clock size={15} className="text-[#D9A12E]" /> Recent admin activity
              </h3>
              {data.recentActivity.length === 0 ? (
                <p className="text-xs text-slate-400">No recent activity.</p>
              ) : (
                <ul className="space-y-2">
                  {data.recentActivity.map((l) => (
                    <li key={l._id} className="text-xs border-b border-slate-100 dark:border-slate-800 pb-2 last:border-0">
                      <p className="text-slate-700 dark:text-slate-200 font-medium truncate">{l.description || `${l.action} · ${l.module}`}</p>
                      <p className="text-[11px] text-slate-400">{l.adminName || 'system'} · {new Date(l.createdAt).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' })}</p>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        </>
      )}
    </AdminLayout>
  );
}
