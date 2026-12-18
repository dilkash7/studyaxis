'use client';
import { useCallback, useEffect, useState, Fragment } from 'react';
import axios from 'axios';
import AdminLayout from '@/components/admin/AdminLayout';
import { ShieldAlert, Search, RefreshCw, ChevronDown, ChevronRight, X } from 'lucide-react';

interface Log {
  _id: string;
  adminName: string;
  adminEmail: string;
  action: string;
  module: string;
  description: string;
  targetId?: string;
  targetName?: string;
  metadata?: Record<string, unknown>;
  ipAddress: string;
  userAgent?: string;
  createdAt: string;
}

const MODULES = ['auth', 'colleges', 'campuses', 'courses', 'fees', 'categories', 'media', 'brochures', 'student-records', 'students', 'admins', 'leads', 'inquiries', 'enquiries', 'follow-ups', 'counselling', 'applications', 'payments', 'tasks', 'notifications', 'chatbot', 'settings', 'locations', 'services', 'blog', 'notices', 'faq', 'reviews', 'testimonials', 'scholarships', 'bulk-import', 'ocr', 'tickets', 'analytics', 'dashboard', 'archive', 'system', 'other'];
const ACTIONS = ['login', 'logout', 'create', 'update', 'edit', 'delete', 'view', 'upload', 'permission_change', 'export', 'import', 'approve', 'publish', 'verify', 'refund', 'force_logout', 'auto_logout', 'phone', 'other'];

function actionBadge(action: string) {
  if (action.includes('delete')) return 'bg-red-100 text-red-700';
  if (action.includes('update') || action.includes('edit')) return 'bg-orange-100 text-orange-700';
  if (action.includes('login') || action.includes('logout')) return 'bg-blue-100 text-blue-700';
  if (action.includes('approve') || action.includes('verify') || action.includes('publish')) return 'bg-emerald-100 text-emerald-700';
  if (action.includes('permission') || action.includes('refund')) return 'bg-purple-100 text-purple-700';
  return 'bg-green-100 text-green-700';
}

export default function AuditLogsPage() {
  const [logs, setLogs] = useState<Log[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);
  const [expanded, setExpanded] = useState<string | null>(null);

  const [filters, setFilters] = useState({ search: '', module: '', action: '', from: '', to: '' });
  const [applied, setApplied] = useState(filters);

  const token = typeof window !== 'undefined' ? localStorage.getItem('token') : '';
  const headers = { Authorization: `Bearer ${token}` };

  const fetchLogs = useCallback(() => {
    setLoading(true);
    setError('');
    const params = new URLSearchParams({ page: String(page), limit: '50' });
    if (applied.search) params.set('search', applied.search);
    if (applied.module) params.set('module', applied.module);
    if (applied.action) params.set('action', applied.action);
    if (applied.from) params.set('from', new Date(applied.from).toISOString());
    if (applied.to) params.set('to', new Date(applied.to).toISOString());

    axios.get(`/api/admin-logs?${params.toString()}`, { headers })
      .then(res => {
        setLogs(res.data.data || []);
        setTotalPages(res.data.totalPages || 1);
        setTotal(res.data.total || 0);
      })
      .catch(() => setError('Could not load audit logs'))
      .finally(() => setLoading(false));
  }, [page, applied, token]);

  useEffect(() => { fetchLogs(); }, [fetchLogs]);

  const applyFilters = () => { setPage(1); setApplied({ ...filters }); };
  const clearFilters = () => {
    const empty = { search: '', module: '', action: '', from: '', to: '' };
    setFilters(empty); setApplied(empty); setPage(1);
  };

  const inputCls = 'border border-gray-200 rounded-lg px-3 py-2 text-sm bg-white text-gray-800 focus:outline-none focus:ring-2 focus:ring-[#D9A12E]/40';

  return (
    <AdminLayout title="Audit Logs & Security">
      <div className="bg-white p-6 rounded-2xl shadow-xs border border-gray-100">

        <div className="flex justify-between items-center mb-5">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-red-100 rounded-xl flex items-center justify-center text-red-600">
              <ShieldAlert size={20} />
            </div>
            <div>
              <h2 className="text-xl font-bold text-gray-900">System Audit Trail</h2>
              <p className="text-sm text-gray-500">{total.toLocaleString('en-IN')} entries · immutable log of all administrative actions</p>
            </div>
          </div>
          <button
            onClick={fetchLogs}
            className="flex items-center gap-2 text-sm font-semibold bg-gray-50 hover:bg-gray-100 px-4 py-2 rounded-lg transition"
          >
            <RefreshCw size={16} /> Refresh
          </button>
        </div>

        {/* Filters */}
        <div className="flex flex-wrap items-center gap-2 mb-5 p-3 bg-gray-50 rounded-xl">
          <div className="relative flex-1 min-w-[180px]">
            <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <input
              value={filters.search}
              onChange={(e) => setFilters({ ...filters, search: e.target.value })}
              onKeyDown={(e) => e.key === 'Enter' && applyFilters()}
              placeholder="Search description, admin, target…"
              className={`${inputCls} w-full pl-8`}
            />
          </div>
          <select value={filters.module} onChange={(e) => setFilters({ ...filters, module: e.target.value })} className={inputCls}>
            <option value="">All modules</option>
            {MODULES.map((m) => <option key={m} value={m}>{m}</option>)}
          </select>
          <select value={filters.action} onChange={(e) => setFilters({ ...filters, action: e.target.value })} className={inputCls}>
            <option value="">All actions</option>
            {ACTIONS.map((a) => <option key={a} value={a}>{a.replace(/_/g, ' ')}</option>)}
          </select>
          <input type="date" value={filters.from} onChange={(e) => setFilters({ ...filters, from: e.target.value })} className={inputCls} title="From date" />
          <input type="date" value={filters.to} onChange={(e) => setFilters({ ...filters, to: e.target.value })} className={inputCls} title="To date" />
          <button onClick={applyFilters} className="px-4 py-2 bg-[#0B2348] text-white text-sm font-bold rounded-lg hover:bg-[#12305f] transition">Apply</button>
          <button onClick={clearFilters} className="p-2 text-gray-400 hover:text-gray-600" title="Clear filters"><X size={16} /></button>
        </div>

        {error && <div className="mb-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs text-red-700">{error}</div>}

        {loading ? (
          <div className="space-y-2">{Array.from({ length: 6 }).map((_, i) => <div key={i} className="h-12 rounded-xl bg-gray-100 animate-pulse" />)}</div>
        ) : logs.length === 0 ? (
          <p className="text-sm text-gray-400 text-center py-10">No audit entries match the current filters.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-gray-50 text-gray-600 text-sm border-b border-gray-100">
                  <th className="p-3 w-8"></th>
                  <th className="p-3 font-semibold">Timestamp</th>
                  <th className="p-3 font-semibold">Admin</th>
                  <th className="p-3 font-semibold">Action</th>
                  <th className="p-3 font-semibold">Module</th>
                  <th className="p-3 font-semibold text-right">IP Address</th>
                </tr>
              </thead>
              <tbody className="text-sm">
                {logs.map(log => {
                  const isOpen = expanded === log._id;
                  return (
                    <Fragment key={log._id}>
                      <tr
                        onClick={() => setExpanded(isOpen ? null : log._id)}
                        className="border-b border-gray-50 hover:bg-gray-50 transition cursor-pointer"
                      >
                        <td className="p-3 text-gray-400">{isOpen ? <ChevronDown size={15} /> : <ChevronRight size={15} />}</td>
                        <td className="p-3 whitespace-nowrap text-gray-500">
                          {new Intl.DateTimeFormat('en-US', { month: 'short', day: '2-digit', hour: '2-digit', minute: '2-digit', second: '2-digit' }).format(new Date(log.createdAt))}
                        </td>
                        <td className="p-3">
                          <p className="font-bold text-gray-900">{log.adminName || 'System'}</p>
                          <p className="text-xs text-gray-500">{log.adminEmail}</p>
                        </td>
                        <td className="p-3">
                          <span className={`px-2 py-1 rounded text-xs font-bold uppercase tracking-wider ${actionBadge(log.action)}`}>
                            {log.action.replace(/_/g, ' ')}
                          </span>
                        </td>
                        <td className="p-3 uppercase tracking-wider text-xs font-bold text-gray-500">{log.module}</td>
                        <td className="p-3 text-right font-mono text-xs text-gray-400">{log.ipAddress || '—'}</td>
                      </tr>
                      {isOpen && (
                        <tr className="border-b border-gray-100 bg-gray-50/60">
                          <td colSpan={6} className="p-4">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
                              <div>
                                <p className="font-bold text-gray-500 uppercase text-[10px] mb-1">Description</p>
                                <p className="text-gray-800">{log.description || '—'}</p>
                              </div>
                              <div>
                                <p className="font-bold text-gray-500 uppercase text-[10px] mb-1">Target</p>
                                <p className="text-gray-800">
                                  {log.targetName ? `${log.targetName}` : '—'}
                                  {log.targetId ? <span className="font-mono text-gray-400"> · {log.targetId}</span> : null}
                                </p>
                              </div>
                              {log.metadata && Object.keys(log.metadata).length > 0 && (
                                <div className="md:col-span-2">
                                  <p className="font-bold text-gray-500 uppercase text-[10px] mb-1">Metadata</p>
                                  <pre className="bg-white border border-gray-200 rounded-lg p-3 overflow-x-auto text-[11px] text-gray-700">
                                    {JSON.stringify(log.metadata, null, 2)}
                                  </pre>
                                </div>
                              )}
                              {log.userAgent && (
                                <div className="md:col-span-2">
                                  <p className="font-bold text-gray-500 uppercase text-[10px] mb-1">User Agent</p>
                                  <p className="font-mono text-[11px] text-gray-500 break-all">{log.userAgent}</p>
                                </div>
                              )}
                            </div>
                          </td>
                        </tr>
                      )}
                    </Fragment>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

        {/* Pagination */}
        <div className="flex justify-between items-center mt-6 p-4 bg-gray-50 rounded-xl">
          <span className="text-sm font-bold text-gray-500">Page {page} of {totalPages}</span>
          <div className="flex gap-2">
            <button
              disabled={page === 1}
              onClick={() => setPage(p => p - 1)}
              className="px-4 py-2 bg-white rounded-lg shadow-xs text-sm font-bold disabled:opacity-50"
            >
              Previous
            </button>
            <button
              disabled={page === totalPages}
              onClick={() => setPage(p => p + 1)}
              className="px-4 py-2 bg-white rounded-lg shadow-xs text-sm font-bold disabled:opacity-50"
            >
              Next
            </button>
          </div>
        </div>
      </div>
    </AdminLayout>
  );
}
