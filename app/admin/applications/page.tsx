'use client';
import { useEffect, useMemo, useState } from 'react';
import axios from 'axios';
import AdminLayout from '@/components/admin/AdminLayout';
import { Trash2, Eye, X, FileText, Search, CheckCircle2, Clock, Building2 } from 'lucide-react';

const STATUSES = ['Draft', 'Submitted', 'Under Review', 'Documents Pending', 'Interview Scheduled', 'Accepted', 'Rejected', 'Fee Paid', 'Enrolled', 'Cancelled'];
const STATUS_COLORS: Record<string, string> = {
  Draft: 'bg-slate-100 text-slate-600',
  Submitted: 'bg-blue-100 text-blue-700', 'Under Review': 'bg-yellow-100 text-yellow-700',
  'Documents Pending': 'bg-orange-100 text-orange-700', 'Interview Scheduled': 'bg-purple-100 text-purple-700',
  Accepted: 'bg-green-100 text-green-700', Rejected: 'bg-red-100 text-red-700',
  'Fee Paid': 'bg-emerald-100 text-emerald-700', Enrolled: 'bg-teal-100 text-teal-700',
  Cancelled: 'bg-gray-100 text-gray-500',
};

export default function ApplicationsPage() {
  const [apps, setApps] = useState<any[]>([]);
  const [filter, setFilter] = useState('');
  const [search, setSearch] = useState('');
  const [collegeFilter, setCollegeFilter] = useState('');
  const [viewApp, setViewApp] = useState<any>(null);
  const [reviewNotes, setReviewNotes] = useState('');
  const [saving, setSaving] = useState(false);

  const token = typeof window !== 'undefined' ? localStorage.getItem('token') : '';
  const headers = { Authorization: `Bearer ${token}` };
  const load = () => axios.get('/api/applications', { headers }).then(r => setApps(Array.isArray(r.data) ? r.data : []));
  useEffect(() => { load(); }, []);

  const updateApp = async (id: string, patch: Record<string, unknown>) => {
    try {
      const res = await axios.put(`/api/applications/${id}`, patch, { headers });
      setApps(prev => prev.map(a => a._id === id ? { ...a, ...res.data } : a));
      if (viewApp?._id === id) setViewApp((prev: any) => prev ? { ...prev, ...res.data } : prev);
      return res.data;
    } catch (err: any) {
      alert(err.response?.data?.error || 'Update failed');
      return null;
    }
  };

  const updateStatus = (id: string, status: string) => updateApp(id, { status });
  const handleDelete = async (id: string) => { if (confirm('Delete this application?')) { await axios.delete(`/api/applications/${id}`, { headers }); load(); } };

  const colleges = useMemo(() => {
    const set = new Map<string, string>();
    apps.forEach(a => { if (a.collegeName) set.set(a.collegeName, a.collegeName); });
    return Array.from(set.keys()).sort();
  }, [apps]);

  const filtered = apps.filter(a => {
    if (filter && a.status !== filter) return false;
    if (collegeFilter && a.collegeName !== collegeFilter) return false;
    if (search) {
      const q = search.toLowerCase();
      const hay = [a.studentName, a.phone, a.email, a.applicationNumber, a.course, a.collegeName].filter(Boolean).join(' ').toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });

  const openDetail = (a: any) => {
    setViewApp(a);
    setReviewNotes(a.reviewNotes || '');
  };

  const saveReview = async () => {
    if (!viewApp) return;
    setSaving(true);
    await updateApp(viewApp._id, { reviewNotes });
    setSaving(false);
  };

  const toggleDocument = async (docIndex: number) => {
    if (!viewApp?.documents) return;
    const docs = viewApp.documents.map((d: any, i: number) => i === docIndex ? { ...d, verified: !d.verified } : d);
    const updated = await updateApp(viewApp._id, { documents: docs });
    if (updated) setViewApp((prev: any) => ({ ...prev, ...updated }));
  };

  const setModalStatus = async (status: string) => {
    const updated = await updateApp(viewApp._id, { status });
    if (updated) setViewApp((prev: any) => ({ ...prev, ...updated }));
  };

  return (
    <AdminLayout title="Application Tracking">
      <div className="flex flex-col sm:flex-row gap-3 mb-4">
        <div className="relative flex-1">
          <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
          <input value={search} onChange={e => setSearch(e.target.value)}
            placeholder="Search name, phone, application #, course…"
            className="w-full border border-gray-200 rounded-xl pl-9 pr-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-green-400" />
        </div>
        <select value={collegeFilter} onChange={e => setCollegeFilter(e.target.value)}
          className="border border-gray-200 rounded-xl px-3 py-2 text-sm">
          <option value="">All colleges</option>
          {colleges.map(c => <option key={c} value={c}>{c}</option>)}
        </select>
      </div>

      <div className="flex flex-wrap gap-2 mb-4">
        <button onClick={() => setFilter('')} className={`px-3 py-1 rounded-lg text-xs font-medium ${!filter ? 'bg-green-600 text-white' : 'bg-gray-100 text-gray-600'}`}>All ({apps.length})</button>
        {STATUSES.map(s => {
          const count = apps.filter(a => a.status === s).length;
          if (!count) return null;
          return <button key={s} onClick={() => setFilter(s)} className={`px-3 py-1 rounded-lg text-xs font-medium ${filter === s ? 'bg-green-600 text-white' : STATUS_COLORS[s] || 'bg-gray-100 text-gray-600'}`}>{s} ({count})</button>;
        })}
      </div>

      <div className="space-y-2">
        {filtered.map(a => (
          <div key={a._id} className="bg-white rounded-xl shadow-sm border border-gray-100 p-4">
            <div className="flex items-center justify-between gap-3">
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-1 flex-wrap">
                  <span className="font-bold text-gray-800 text-sm">{a.studentName}</span>
                  <span className="text-xs text-gray-400 font-mono">{a.applicationNumber}</span>
                  <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${STATUS_COLORS[a.status] || 'bg-gray-100'}`}>{a.status}</span>
                  {a.reviewedBy && <span className="text-[10px] text-gray-400">by {a.reviewedBy}</span>}
                </div>
                <div className="flex items-center gap-3 text-xs text-gray-500 flex-wrap">
                  <span>📱 {a.phone}</span>
                  {a.collegeName && <span className="flex items-center gap-1"><Building2 size={11} /> {a.collegeName}</span>}
                  {a.course && <span>📚 {a.course}</span>}
                  <span className="flex items-center gap-1"><Clock size={11} /> {new Date(a.submittedAt || a.createdAt).toLocaleDateString()}</span>
                </div>
              </div>
              <div className="flex items-center gap-1 shrink-0">
                <select value={a.status} onChange={e => updateStatus(a._id, e.target.value)} className="text-xs border border-gray-200 rounded-lg px-2 py-1 bg-white">
                  {STATUSES.map(s => <option key={s}>{s}</option>)}
                </select>
                <button onClick={() => openDetail(a)} className="p-1.5 text-blue-500 hover:bg-blue-50 rounded-lg"><Eye size={14} /></button>
                <button onClick={() => handleDelete(a._id)} className="p-1.5 text-red-400 hover:bg-red-50 rounded-lg"><Trash2 size={14} /></button>
              </div>
            </div>
          </div>
        ))}
        {filtered.length === 0 && <p className="text-center text-gray-400 py-10 text-sm">No applications match the filters.</p>}
      </div>

      {/* Detail Modal */}
      {viewApp && (
        <div className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center p-4" onClick={() => setViewApp(null)}>
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-2xl p-6 max-h-[90vh] overflow-y-auto" onClick={e => e.stopPropagation()}>
            <div className="flex justify-between items-center mb-4">
              <h2 className="font-bold text-lg flex items-center gap-2"><FileText size={16} className="text-green-600" /> Application Details</h2>
              <button onClick={() => setViewApp(null)}><X size={18} className="text-gray-400" /></button>
            </div>

            {/* Status workflow */}
            <div className="flex items-center gap-2 mb-4 flex-wrap">
              <span className="text-xs font-bold text-gray-500">Status:</span>
              {STATUSES.filter(s => s !== viewApp.status).slice(0, 4).map(s => (
                <button key={s} onClick={() => setModalStatus(s)}
                  className="text-[11px] px-2.5 py-1 rounded-lg border border-gray-200 font-semibold text-gray-600 hover:bg-gray-50">
                  → {s}
                </button>
              ))}
              <select value={viewApp.status} onChange={e => setModalStatus(e.target.value)}
                className={`text-xs px-2 py-1 rounded-lg font-bold border-0 ${STATUS_COLORS[viewApp.status] || 'bg-gray-100'}`}>
                {STATUSES.map(s => <option key={s}>{s}</option>)}
              </select>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-2 text-sm mb-4">
              {[
                ['Application #', viewApp.applicationNumber],
                ['Name', viewApp.studentName],
                ['Phone', viewApp.phone],
                ['Email', viewApp.email],
                ['Father', viewApp.fatherName],
                ['DOB', viewApp.dateOfBirth ? new Date(viewApp.dateOfBirth).toLocaleDateString() : ''],
                ['College', viewApp.collegeName],
                ['Course', viewApp.course],
                ['Academic Year', viewApp.academicYear],
                ['Previous Qualification', viewApp.previousQualification],
                ['Percentage', viewApp.percentage],
                ['Entrance Exam', viewApp.entranceExam],
                ['Score', viewApp.entranceScore],
                ['Address', viewApp.address],
                ['Reviewed By', viewApp.reviewedBy],
                ['Submitted', new Date(viewApp.submittedAt || viewApp.createdAt).toLocaleString()],
                ['Last Updated', viewApp.updatedAt ? new Date(viewApp.updatedAt).toLocaleString() : ''],
              ].filter(([, v]) => v).map(([k, v]) => (
                <div key={String(k)} className="flex justify-between py-1 border-b border-gray-50 gap-3">
                  <span className="text-gray-500 shrink-0">{k}</span>
                  <span className="font-medium text-gray-800 text-right">{v}</span>
                </div>
              ))}
            </div>

            {/* Documents */}
            {viewApp.documents?.length > 0 && (
              <div className="mb-4">
                <h3 className="text-xs font-bold text-gray-500 uppercase mb-2">Documents ({viewApp.documents.filter((d: any) => d.verified).length}/{viewApp.documents.length} verified)</h3>
                <ul className="space-y-1.5">
                  {viewApp.documents.map((d: any, i: number) => (
                    <li key={i} className="flex items-center justify-between bg-gray-50 rounded-lg px-3 py-2 text-xs">
                      <span className="font-medium text-gray-700 truncate">{d.name || `Document ${i + 1}`}</span>
                      <div className="flex items-center gap-2 shrink-0">
                        {d.url && <a href={d.url} target="_blank" rel="noreferrer" className="text-blue-500 font-bold">View</a>}
                        <button onClick={() => toggleDocument(i)}
                          className={`px-2 py-1 rounded-lg font-bold ${d.verified ? 'bg-emerald-100 text-emerald-700' : 'bg-gray-200 text-gray-500'}`}>
                          {d.verified ? '✓ Verified' : 'Mark verified'}
                        </button>
                      </div>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {/* Review notes */}
            <div>
              <h3 className="text-xs font-bold text-gray-500 uppercase mb-2">Review Notes</h3>
              <textarea value={reviewNotes} onChange={e => setReviewNotes(e.target.value)} rows={3}
                placeholder="Internal review notes…"
                className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm" />
              <button onClick={saveReview} disabled={saving}
                className="mt-2 inline-flex items-center gap-1 px-4 py-2 bg-green-600 text-white text-xs font-bold rounded-lg hover:bg-green-700 disabled:opacity-50">
                <CheckCircle2 size={13} /> {saving ? 'Saving…' : 'Save Notes'}
              </button>
            </div>
          </div>
        </div>
      )}
    </AdminLayout>
  );
}
