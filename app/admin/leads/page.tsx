'use client';
import { useCallback, useEffect, useState } from 'react';
import axios from 'axios';
import AdminLayout from '@/components/admin/AdminLayout';
import ConfirmDialog from '@/components/ui/ConfirmDialog';
import {
  Trash2, Download, Search, Plus, X, ClipboardList,
  ChevronRight, CalendarClock, AlertTriangle, Pencil,
} from 'lucide-react';

const STATUSES = ['New', 'Contacted', 'Interested', 'Follow-Up', 'Negotiation', 'Paid', 'Admitted', 'Lost'];
const SOURCES = ['Website', 'Referral', 'Walk-in', 'Phone', 'WhatsApp', 'Social Media', 'Advertisement', 'Other'];
const PRIORITIES = ['low', 'medium', 'high', 'urgent'];

const STATUS_COLORS: Record<string, string> = {
  New: 'bg-blue-100 text-blue-700',
  Contacted: 'bg-indigo-100 text-indigo-700',
  Interested: 'bg-violet-100 text-violet-700',
  'Follow-Up': 'bg-amber-100 text-amber-700',
  Negotiation: 'bg-orange-100 text-orange-700',
  Paid: 'bg-emerald-100 text-emerald-700',
  Admitted: 'bg-green-100 text-green-700',
  Lost: 'bg-red-100 text-red-700',
};

const PRIORITY_COLORS: Record<string, string> = {
  low: 'bg-slate-100 text-slate-500',
  medium: 'bg-blue-100 text-blue-600',
  high: 'bg-amber-100 text-amber-700',
  urgent: 'bg-red-100 text-red-700',
};

const EMPTY_FORM = {
  name: '', phone: '', email: '', course: '', college: '', location: '',
  source: 'Website', priority: 'medium', notes: '', budget: '', preferredStream: '',
};

interface TeamMember { id: string; name: string; email: string; role: string }
interface FollowUpItem { _id: string; title: string; dueAt: string; status: string; priority: string }

export default function LeadsPage() {
  const [leads, setLeads] = useState<any[]>([]);
  const [team, setTeam] = useState<TeamMember[]>([]);
  const [search, setSearch] = useState('');
  const [filterStatus, setFilterStatus] = useState('');
  const [filterSource, setFilterSource] = useState('');
  const [filterPriority, setFilterPriority] = useState('');
  const [filterAssigned, setFilterAssigned] = useState('');
  const [deleteId, setDeleteId] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState<any>(EMPTY_FORM);
  const [editing, setEditing] = useState<any>(null);
  const [detail, setDetail] = useState<any>(null);
  const [detailFollowUps, setDetailFollowUps] = useState<FollowUpItem[]>([]);
  const [fuForm, setFuForm] = useState({ title: '', dueAt: '', priority: 'medium' });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const token = typeof window !== 'undefined' ? localStorage.getItem('token') : '';
  const headers = { Authorization: `Bearer ${token}` };

  const fetchLeads = useCallback(async () => {
    const params: any = {};
    if (filterStatus) params.status = filterStatus;
    if (filterSource) params.source = filterSource;
    if (filterPriority) params.priority = filterPriority;
    if (filterAssigned) params.assignedTo = filterAssigned;
    if (search) params.search = search;
    const res = await axios.get('/api/leads', { headers, params });
    setLeads(Array.isArray(res.data) ? res.data : []);
  }, [filterStatus, filterSource, filterPriority, filterAssigned, search, token]);

  useEffect(() => {
    const t = setTimeout(fetchLeads, 300);
    return () => clearTimeout(t);
  }, [fetchLeads]);

  useEffect(() => {
    axios.get('/api/admin/team', { headers }).then(r => setTeam(r.data.data || [])).catch(() => {});
  }, [token]);

  const openCreate = () => { setEditing(null); setForm(EMPTY_FORM); setShowForm(true); };
  const openEdit = (l: any) => {
    setEditing(l);
    setForm({
      name: l.name || '', phone: l.phone || '', email: l.email || '', course: l.course || '',
      college: l.college || '', location: l.location || '', source: l.source || 'Website',
      priority: l.priority || 'medium', notes: l.notes || '', budget: l.budget || '',
      preferredStream: l.preferredStream || '',
    });
    setShowForm(true);
  };

  const saveLead = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name || !form.phone) return setError('Name and phone are required');
    setSaving(true); setError('');
    try {
      if (editing) {
        await axios.put(`/api/leads/${editing._id}`, form, { headers });
      } else {
        await axios.post('/api/leads', form, { headers });
      }
      setShowForm(false);
      fetchLeads();
      if (detail?._id === editing?._id) openDetail({ ...detail, ...form });
    } catch (err: any) {
      setError(err.response?.data?.error || 'Could not save lead');
    } finally { setSaving(false); }
  };

  const handleDelete = async () => {
    await axios.delete(`/api/leads/${deleteId}`, { headers });
    setDeleteId('');
    setDetail(null);
    fetchLeads();
  };

  const updateField = async (id: string, patch: Record<string, unknown>) => {
    try {
      const res = await axios.put(`/api/leads/${id}`, patch, { headers });
      const updated = res.data.lead;
      setLeads(prev => prev.map(l => l._id === id ? { ...l, ...updated } : l));
      if (detail?._id === id) setDetail({ ...detail, ...updated });
    } catch { setError('Update failed'); }
  };

  const assignLead = async (lead: any, memberId: string) => {
    const member = team.find(t => t.id === memberId);
    await updateField(lead._id, {
      assignedTo: memberId || null,
      assignedToName: member?.name || '',
      assignedAt: memberId ? new Date().toISOString() : null,
    });
  };

  const openDetail = async (lead: any) => {
    setDetail(lead);
    try {
      const res = await axios.get('/api/follow-ups', { params: { leadId: lead._id, limit: 50 }, headers });
      setDetailFollowUps(res.data.data || []);
    } catch { setDetailFollowUps([]); }
  };

  const addFollowUp = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!fuForm.title || !fuForm.dueAt) return;
    try {
      await axios.post('/api/follow-ups', {
        title: fuForm.title,
        dueAt: new Date(fuForm.dueAt).toISOString(),
        priority: fuForm.priority,
        leadId: detail._id,
      }, { headers });
      setFuForm({ title: '', dueAt: '', priority: 'medium' });
      const res = await axios.get('/api/follow-ups', { params: { leadId: detail._id, limit: 50 }, headers });
      setDetailFollowUps(res.data.data || []);
      fetchLeads();
    } catch { setError('Could not create follow-up'); }
  };

  const convertToApplication = async (lead: any) => {
    try {
      await axios.post('/api/applications', {
        studentName: lead.name,
        phone: lead.phone,
        email: lead.email,
        collegeName: lead.college,
        course: lead.course,
        address: lead.location,
        source: 'Lead Conversion',
        status: 'Submitted',
      }, { headers });
      await updateField(lead._id, { status: 'Negotiation' });
      alert('Application created from lead.');
    } catch (err: any) {
      setError(err.response?.data?.error || 'Could not convert lead');
    }
  };

  const handleExport = () => { window.open('/api/export?module=leads&format=csv', '_blank'); };

  const inp = 'w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-green-400';

  return (
    <AdminLayout title="CRM / Leads">
      <div className="flex flex-wrap gap-3 mb-4 items-center justify-between">
        <div className="flex gap-2 flex-wrap items-center">
          <div className="relative">
            <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <input value={search} onChange={(e) => setSearch(e.target.value)}
              placeholder="Search name, phone, email…"
              className="pl-9 pr-4 py-2 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-green-400 w-56" />
          </div>
          <select value={filterStatus} onChange={(e) => setFilterStatus(e.target.value)} className="border border-gray-200 rounded-xl px-3 py-2 text-sm">
            <option value="">All statuses</option>
            {STATUSES.map(s => <option key={s}>{s}</option>)}
          </select>
          <select value={filterSource} onChange={(e) => setFilterSource(e.target.value)} className="border border-gray-200 rounded-xl px-3 py-2 text-sm">
            <option value="">All sources</option>
            {SOURCES.map(s => <option key={s}>{s}</option>)}
          </select>
          <select value={filterPriority} onChange={(e) => setFilterPriority(e.target.value)} className="border border-gray-200 rounded-xl px-3 py-2 text-sm">
            <option value="">All priorities</option>
            {PRIORITIES.map(p => <option key={p} value={p}>{p}</option>)}
          </select>
          <select value={filterAssigned} onChange={(e) => setFilterAssigned(e.target.value)} className="border border-gray-200 rounded-xl px-3 py-2 text-sm">
            <option value="">All assignees</option>
            <option value="unassigned">Unassigned</option>
            {team.map(t => <option key={t.id} value={t.id}>{t.name}</option>)}
          </select>
        </div>
        <div className="flex gap-2">
          <button onClick={handleExport} className="flex items-center gap-2 bg-white border border-gray-200 text-gray-700 px-4 py-2 rounded-xl text-sm font-medium hover:bg-gray-50 transition">
            <Download size={16} /> Export CSV
          </button>
          <button onClick={openCreate} className="flex items-center gap-2 bg-green-600 text-white px-4 py-2 rounded-xl text-sm font-bold hover:bg-green-700 transition">
            <Plus size={16} /> New Lead
          </button>
        </div>
      </div>

      {error && <div className="mb-3 rounded-xl border border-red-200 bg-red-50 px-4 py-2 text-xs text-red-700">{error}</div>}

      <div className="bg-white rounded-2xl shadow overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-gray-50 text-gray-600 uppercase text-xs">
              <tr>
                {['Lead', 'Contact', 'Interest', 'Source', 'Priority', 'Status', 'Assigned', 'Actions'].map(h => (
                  <th key={h} className="px-4 py-3 text-left font-semibold">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {leads.map((l: any) => (
                <tr key={l._id} className="hover:bg-gray-50">
                  <td className="px-4 py-3">
                    <button onClick={() => openDetail(l)} className="font-medium text-left hover:text-green-700 flex items-center gap-1">
                      {l.name} <ChevronRight size={13} className="text-gray-300" />
                    </button>
                    <p className="text-[11px] text-gray-400">{new Date(l.createdAt).toLocaleDateString('en-IN', { dateStyle: 'medium' })}</p>
                  </td>
                  <td className="px-4 py-3">
                    <p className="text-gray-700">{l.phone}</p>
                    {l.email && <p className="text-xs text-gray-400">{l.email}</p>}
                  </td>
                  <td className="px-4 py-3 text-xs text-gray-600">
                    {l.course || '-'}{l.college ? <span className="block text-gray-400">{l.college}</span> : null}
                  </td>
                  <td className="px-4 py-3 text-xs text-gray-500">{l.source || '-'}</td>
                  <td className="px-4 py-3">
                    <span className={`text-[10px] px-2 py-0.5 rounded-full font-bold uppercase ${PRIORITY_COLORS[l.priority] || PRIORITY_COLORS.medium}`}>{l.priority || 'medium'}</span>
                  </td>
                  <td className="px-4 py-3">
                    <select value={l.status} onChange={(e) => updateField(l._id, { status: e.target.value })}
                      className={`border-0 rounded-lg px-2 py-1 text-xs font-bold cursor-pointer ${STATUS_COLORS[l.status] || 'bg-gray-100 text-gray-600'}`}>
                      {STATUSES.map(s => <option key={s}>{s}</option>)}
                    </select>
                  </td>
                  <td className="px-4 py-3">
                    {l.assignedToName ? (
                      <span className="text-xs font-semibold text-gray-700">{l.assignedToName}</span>
                    ) : (
                      <span className="text-xs text-amber-600 font-semibold flex items-center gap-1"><AlertTriangle size={11} /> Unassigned</span>
                    )}
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-1">
                      <button onClick={() => openEdit(l)} className="p-1.5 text-blue-500 hover:bg-blue-50 rounded-lg" title="Edit"><Pencil size={15} /></button>
                      <button onClick={() => setDeleteId(l._id)} className="p-1.5 text-red-500 hover:bg-red-50 rounded-lg" title="Delete"><Trash2 size={15} /></button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {leads.length === 0 && <div className="text-center py-12 text-gray-400 text-sm">No leads found</div>}
        </div>
      </div>

      {/* Create / Edit modal */}
      {showForm && (
        <div className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-4" onClick={() => setShowForm(false)}>
          <form onClick={e => e.stopPropagation()} onSubmit={saveLead}
            className="bg-white rounded-2xl w-full max-w-2xl p-6 shadow-xl max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-lg font-bold text-gray-800">{editing ? 'Edit Lead' : 'New Lead'}</h3>
              <button type="button" onClick={() => setShowForm(false)} className="text-gray-400"><X size={18} /></button>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div><label className="text-xs font-bold text-gray-500">Name *</label><input required value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} className={inp} /></div>
              <div><label className="text-xs font-bold text-gray-500">Phone *</label><input required value={form.phone} onChange={e => setForm({ ...form, phone: e.target.value })} className={inp} /></div>
              <div><label className="text-xs font-bold text-gray-500">Email</label><input value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} className={inp} /></div>
              <div><label className="text-xs font-bold text-gray-500">Course</label><input value={form.course} onChange={e => setForm({ ...form, course: e.target.value })} className={inp} /></div>
              <div><label className="text-xs font-bold text-gray-500">College</label><input value={form.college} onChange={e => setForm({ ...form, college: e.target.value })} className={inp} /></div>
              <div><label className="text-xs font-bold text-gray-500">Location</label><input value={form.location} onChange={e => setForm({ ...form, location: e.target.value })} className={inp} /></div>
              <div><label className="text-xs font-bold text-gray-500">Source</label>
                <select value={form.source} onChange={e => setForm({ ...form, source: e.target.value })} className={inp}>
                  {SOURCES.map(s => <option key={s}>{s}</option>)}
                </select>
              </div>
              <div><label className="text-xs font-bold text-gray-500">Priority</label>
                <select value={form.priority} onChange={e => setForm({ ...form, priority: e.target.value })} className={inp}>
                  {PRIORITIES.map(p => <option key={p} value={p}>{p}</option>)}
                </select>
              </div>
              <div><label className="text-xs font-bold text-gray-500">Budget</label><input value={form.budget} onChange={e => setForm({ ...form, budget: e.target.value })} className={inp} placeholder="e.g. ₹2-3 LPA" /></div>
              <div><label className="text-xs font-bold text-gray-500">Preferred Stream</label><input value={form.preferredStream} onChange={e => setForm({ ...form, preferredStream: e.target.value })} className={inp} /></div>
              <div className="col-span-2"><label className="text-xs font-bold text-gray-500">Notes</label><textarea value={form.notes} onChange={e => setForm({ ...form, notes: e.target.value })} className={inp} rows={3} /></div>
            </div>
            <button type="submit" disabled={saving} className="w-full mt-4 bg-green-600 text-white py-2.5 rounded-xl font-bold text-sm hover:bg-green-700 transition disabled:opacity-50">
              {saving ? 'Saving…' : editing ? 'Update Lead' : 'Create Lead'}
            </button>
          </form>
        </div>
      )}

      {/* Detail drawer */}
      {detail && (
        <div className="fixed inset-0 z-50 bg-black/40 flex justify-end" onClick={() => setDetail(null)}>
          <div className="bg-white w-full max-w-xl h-full overflow-y-auto p-6 shadow-2xl" onClick={e => e.stopPropagation()}>
            <div className="flex justify-between items-start mb-4">
              <div>
                <h2 className="text-xl font-bold text-gray-900">{detail.name}</h2>
                <p className="text-xs text-gray-400">Lead · {new Date(detail.createdAt).toLocaleString('en-IN')}</p>
              </div>
              <button onClick={() => setDetail(null)} className="text-gray-400"><X size={20} /></button>
            </div>

            <div className="space-y-4">
              {/* Status + priority + assignment */}
              <div className="grid grid-cols-3 gap-2">
                <div>
                  <label className="text-[10px] font-bold uppercase text-gray-400">Status</label>
                  <select value={detail.status} onChange={e => updateField(detail._id, { status: e.target.value })}
                    className={`w-full border rounded-lg px-2 py-1.5 text-xs font-bold ${STATUS_COLORS[detail.status] || ''} border-gray-200`}>
                    {STATUSES.map(s => <option key={s}>{s}</option>)}
                  </select>
                </div>
                <div>
                  <label className="text-[10px] font-bold uppercase text-gray-400">Priority</label>
                  <select value={detail.priority || 'medium'} onChange={e => updateField(detail._id, { priority: e.target.value })}
                    className="w-full border border-gray-200 rounded-lg px-2 py-1.5 text-xs font-bold">
                    {PRIORITIES.map(p => <option key={p} value={p}>{p}</option>)}
                  </select>
                </div>
                <div>
                  <label className="text-[10px] font-bold uppercase text-gray-400">Assigned To</label>
                  <select value={detail.assignedTo || ''} onChange={e => assignLead(detail, e.target.value)}
                    className="w-full border border-gray-200 rounded-lg px-2 py-1.5 text-xs font-bold">
                    <option value="">Unassigned</option>
                    {team.map(t => <option key={t.id} value={t.id}>{t.name}</option>)}
                  </select>
                </div>
              </div>

              {/* Contact */}
              <div className="bg-gray-50 rounded-xl p-3 text-sm space-y-1">
                <p><span className="text-gray-400">Phone:</span> <a href={`tel:${detail.phone}`} className="font-semibold text-green-700">{detail.phone}</a></p>
                {detail.email && <p><span className="text-gray-400">Email:</span> {detail.email}</p>}
                {detail.location && <p><span className="text-gray-400">Location:</span> {detail.location}</p>}
                {detail.source && <p><span className="text-gray-400">Source:</span> {detail.source}</p>}
                {(detail.course || detail.college) && <p><span className="text-gray-400">Interest:</span> {[detail.course, detail.college].filter(Boolean).join(' · ')}</p>}
                {detail.budget && <p><span className="text-gray-400">Budget:</span> {detail.budget}</p>}
                {detail.entranceScore && <p><span className="text-gray-400">Entrance score:</span> {detail.entranceScore}</p>}
              </div>

              {detail.notes && (
                <div>
                  <label className="text-[10px] font-bold uppercase text-gray-400">Notes</label>
                  <textarea
                    defaultValue={detail.notes}
                    onBlur={(e) => e.target.value !== detail.notes && updateField(detail._id, { notes: e.target.value })}
                    className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm mt-1"
                    rows={3}
                  />
                </div>
              )}

              {/* Follow-ups */}
              <div>
                <label className="text-[10px] font-bold uppercase text-gray-400 flex items-center gap-1"><CalendarClock size={12} /> Follow-ups ({detailFollowUps.length})</label>
                <form onSubmit={addFollowUp} className="flex gap-2 mt-1 mb-2">
                  <input value={fuForm.title} onChange={e => setFuForm({ ...fuForm, title: e.target.value })} placeholder="Follow-up title" className="flex-1 border border-gray-200 rounded-lg px-2 py-1.5 text-xs" />
                  <input type="datetime-local" value={fuForm.dueAt} onChange={e => setFuForm({ ...fuForm, dueAt: e.target.value })} className="border border-gray-200 rounded-lg px-2 py-1.5 text-xs" />
                  <select value={fuForm.priority} onChange={e => setFuForm({ ...fuForm, priority: e.target.value })} className="border border-gray-200 rounded-lg px-1 py-1.5 text-xs">
                    {PRIORITIES.map(p => <option key={p} value={p}>{p}</option>)}
                  </select>
                  <button type="submit" className="bg-green-600 text-white px-3 py-1.5 rounded-lg text-xs font-bold">Add</button>
                </form>
                <ul className="space-y-1">
                  {detailFollowUps.map(f => (
                    <li key={f._id} className="flex items-center justify-between text-xs bg-gray-50 rounded-lg px-3 py-2">
                      <span className="font-medium text-gray-700">{f.title}</span>
                      <span className="text-gray-400">{new Date(f.dueAt).toLocaleDateString('en-IN')} · {f.status}</span>
                    </li>
                  ))}
                  {detailFollowUps.length === 0 && <li className="text-xs text-gray-400">No follow-ups yet.</li>}
                </ul>
              </div>

              {/* Actions */}
              <div className="flex gap-2 pt-2 border-t border-gray-100">
                <button onClick={() => openEdit(detail)} className="flex-1 border border-gray-200 rounded-xl py-2 text-xs font-bold text-gray-600 hover:bg-gray-50">Edit Details</button>
                <button onClick={() => convertToApplication(detail)} className="flex-1 bg-blue-600 text-white rounded-xl py-2 text-xs font-bold hover:bg-blue-700 flex items-center justify-center gap-1">
                  <ClipboardList size={13} /> Convert to Application
                </button>
                <button onClick={() => { setDetail(null); setDeleteId(detail._id); }} className="border border-red-200 text-red-500 rounded-xl px-3 py-2 text-xs font-bold hover:bg-red-50"><Trash2 size={14} /></button>
              </div>
            </div>
          </div>
        </div>
      )}

      <ConfirmDialog isOpen={!!deleteId} message="Delete this lead permanently?"
        onConfirm={handleDelete} onCancel={() => setDeleteId('')} />
    </AdminLayout>
  );
}

