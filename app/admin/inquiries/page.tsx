'use client';

import React, { useCallback, useEffect, useState } from 'react';
import axios from 'axios';
import AdminLayout from '@/components/admin/AdminLayout';
import {
  MessageSquare, Search, Phone, Mail, Clock, CheckCircle,
  School, BookOpen, UserPlus, ChevronDown, ChevronUp, Send,
} from 'lucide-react';

interface InquiryItem {
  _id: string;
  name: string;
  email?: string;
  phone: string;
  subject?: string;
  message: string;
  type?: string;
  college?: string;
  course?: string;
  preferredTime?: string;
  status: 'New' | 'In Progress' | 'Resolved' | 'Closed';
  assignedTo?: string;
  responseNotes?: string;
  source?: string;
  createdAt: string;
}

interface TeamMember { id: string; name: string; email: string; role: string }

const STATUS_FLOW: Record<string, string> = {
  New: 'In Progress',
  'In Progress': 'Resolved',
  Resolved: 'Closed',
};

const NEXT_LABEL: Record<string, string> = {
  'In Progress': 'Start Progress',
  Resolved: 'Mark Resolved',
  Closed: 'Close',
};

export default function InquiriesPage() {
  const [inquiries, setInquiries] = useState<InquiryItem[]>([]);
  const [team, setTeam] = useState<TeamMember[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [typeFilter, setTypeFilter] = useState('All');
  const [expanded, setExpanded] = useState<string | null>(null);
  const [responseDraft, setResponseDraft] = useState<Record<string, string>>({});
  const [error, setError] = useState('');

  const token = typeof window !== 'undefined' ? localStorage.getItem('token') : '';
  const headers = { Authorization: `Bearer ${token}` };

  const fetchInquiries = useCallback(async () => {
    setLoading(true);
    try {
      const res = await axios.get('/api/inquiries', { headers });
      setInquiries(Array.isArray(res.data) ? res.data : []);
    } catch {
      setError('Could not load enquiries');
    } finally {
      setLoading(false);
    }
  }, [token]);

  useEffect(() => { fetchInquiries(); }, [fetchInquiries]);
  useEffect(() => {
    axios.get('/api/admin/team', { headers }).then(r => setTeam(r.data.data || [])).catch(() => {});
  }, [token]);

  const update = async (id: string, patch: Record<string, unknown>) => {
    try {
      const res = await axios.put(`/api/inquiries/${id}`, patch, { headers });
      setInquiries(prev => prev.map(i => (i._id === id ? { ...i, ...res.data } : i)));
    } catch {
      setError('Update failed');
    }
  };

  const advanceStatus = (item: InquiryItem) => {
    const next = STATUS_FLOW[item.status];
    if (next) update(item._id, { status: next });
  };

  const saveResponse = (item: InquiryItem) => {
    const notes = responseDraft[item._id];
    if (notes !== undefined) update(item._id, { responseNotes: notes });
  };

  const convertToLead = async (item: InquiryItem) => {
    try {
      await axios.post('/api/leads', {
        name: item.name,
        phone: item.phone,
        email: item.email,
        course: item.course,
        college: item.college,
        location: item.preferredTime,
        source: item.source || 'Website',
        notes: `Converted from enquiry: ${item.subject || ''}\n${item.message}`,
      }, { headers });
      update(item._id, { status: 'In Progress' });
      alert('Enquiry converted to a lead.');
    } catch {
      setError('Could not convert enquiry');
    }
  };

  const filtered = inquiries.filter((item) => {
    const q = search.toLowerCase();
    const matchSearch =
      item.name?.toLowerCase().includes(q) ||
      item.phone?.toLowerCase().includes(q) ||
      item.email?.toLowerCase().includes(q) ||
      item.message?.toLowerCase().includes(q) ||
      item.course?.toLowerCase().includes(q) ||
      item.college?.toLowerCase().includes(q);
    const matchStatus = statusFilter === 'All' || item.status === statusFilter;
    const matchType = typeFilter === 'All' || item.type === typeFilter;
    return matchSearch && matchStatus && matchType;
  });

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'New':
        return 'bg-blue-100 dark:bg-blue-950/60 text-blue-700 dark:text-blue-300 border-blue-200 dark:border-blue-800';
      case 'In Progress':
        return 'bg-amber-100 dark:bg-amber-950/60 text-amber-700 dark:text-amber-300 border-amber-200 dark:border-amber-800';
      case 'Resolved':
        return 'bg-emerald-100 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800';
      case 'Closed':
        return 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 border-slate-200 dark:border-slate-700';
      default:
        return 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700';
    }
  };

  const TYPES = ['Inquiry', 'Callback', 'Complaint', 'Feedback', 'Support'];

  return (
    <AdminLayout title="Student Enquiries">
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white dark:bg-[#0B2348] p-4 sm:p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-2xs">
          <div>
            <h1 className="text-xl font-bold text-slate-900 dark:text-slate-100">Student Enquiries & Callbacks</h1>
            <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">
              Manage prospective student inquiries, questions, and callback requests
            </p>
          </div>
          <span className="text-xs font-semibold px-3 py-1.5 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300">
            Total: {inquiries.length}
          </span>
        </div>

        <div className="flex flex-col md:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="absolute left-3.5 top-3 text-slate-400" size={18} />
            <input
              type="text"
              placeholder="Search by name, phone, course, college or message..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 bg-white dark:bg-[#071832] border border-slate-200 dark:border-slate-800 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#0B2348] dark:focus:ring-[#D9A12E]"
            />
          </div>
          <div className="flex items-center gap-2 overflow-x-auto pb-1">
            {['All', 'New', 'In Progress', 'Resolved', 'Closed'].map((status) => (
              <button
                key={status}
                onClick={() => setStatusFilter(status)}
                className={`px-3.5 py-2 rounded-xl text-xs font-semibold transition shrink-0 cursor-pointer ${
                  statusFilter === status
                    ? 'bg-[#0B2348] text-white dark:bg-[#D9A12E] dark:text-[#071832]'
                    : 'bg-white dark:bg-[#071832] border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800'
                }`}
              >
                {status}
              </button>
            ))}
            <select
              value={typeFilter}
              onChange={(e) => setTypeFilter(e.target.value)}
              className="px-3 py-2 rounded-xl text-xs font-semibold bg-white dark:bg-[#071832] border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400"
            >
              <option value="All">All types</option>
              {TYPES.map((t) => <option key={t}>{t}</option>)}
            </select>
          </div>
        </div>

        {error && (
          <div className="rounded-xl border border-red-200 bg-red-50 dark:bg-red-950/40 px-4 py-3 text-xs text-red-700 dark:text-red-300">{error}</div>
        )}

        {loading ? (
          <div className="py-20 text-center text-slate-400 text-sm">Loading enquiries...</div>
        ) : filtered.length === 0 ? (
          <div className="py-20 text-center bg-white dark:bg-[#071832] rounded-2xl border border-slate-200 dark:border-slate-800 text-slate-400 text-sm">
            <MessageSquare size={32} className="mx-auto mb-2 text-slate-300 dark:text-slate-600" />
            <p>No enquiries found</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {filtered.map((item) => {
              const isOpen = expanded === item._id;
              return (
                <div
                  key={item._id}
                  className="bg-white dark:bg-[#071832] rounded-2xl border border-slate-200 dark:border-slate-800 p-5 shadow-2xs space-y-3 hover:border-slate-300 dark:hover:border-slate-700 transition"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <h3 className="font-bold text-slate-900 dark:text-slate-100 text-base">{item.name}</h3>
                      <div className="flex items-center gap-3 text-xs text-slate-500 dark:text-slate-400 mt-1 flex-wrap">
                        <span className="flex items-center gap-1">
                          <Phone size={13} className="text-slate-400" />
                          <a href={`tel:${item.phone}`} className="hover:underline">{item.phone}</a>
                        </span>
                        {item.email && (
                          <span className="flex items-center gap-1">
                            <Mail size={13} className="text-slate-400" />
                            <a href={`mailto:${item.email}`} className="hover:underline">{item.email}</a>
                          </span>
                        )}
                      </div>
                    </div>
                    <div className="flex flex-col items-end gap-1">
                      <span className={`text-[11px] px-2.5 py-0.5 rounded-full border font-bold uppercase tracking-wider ${getStatusBadge(item.status)}`}>
                        {item.status}
                      </span>
                      {item.type && item.type !== 'Inquiry' && (
                        <span className="text-[10px] px-2 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-500 font-bold">{item.type}</span>
                      )}
                    </div>
                  </div>

                  <div className="p-3 bg-slate-50 dark:bg-slate-900/40 rounded-xl text-xs sm:text-sm text-slate-700 dark:text-slate-300">
                    <p className="font-semibold text-slate-800 dark:text-slate-200 mb-1">{item.subject || 'Student Message'}:</p>
                    <p className="whitespace-pre-wrap">{item.message}</p>
                  </div>

                  <div className="flex items-center justify-between text-[11px] text-slate-400 dark:text-slate-500 pt-1 flex-wrap gap-2">
                    <div className="flex items-center gap-3 flex-wrap">
                      {item.course && <span className="flex items-center gap-1 text-slate-600 dark:text-slate-300 font-medium"><BookOpen size={12} /> {item.course}</span>}
                      {item.college && <span className="flex items-center gap-1 text-slate-600 dark:text-slate-300 font-medium"><School size={12} /> {item.college}</span>}
                      {item.assignedTo && <span className="text-slate-500">→ {item.assignedTo}</span>}
                    </div>
                    <span className="flex items-center gap-1"><Clock size={12} /> {item.createdAt ? new Date(item.createdAt).toLocaleDateString() : ''}</span>
                  </div>

                  {/* Actions */}
                  <div className="flex items-center gap-2 flex-wrap pt-1 border-t border-slate-100 dark:border-slate-800">
                    {STATUS_FLOW[item.status] && (
                      <button
                        onClick={() => advanceStatus(item)}
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#0B2348] text-white text-[11px] font-bold hover:bg-[#12305f] dark:bg-[#D9A12E] dark:text-[#071832]"
                      >
                        <CheckCircle size={12} /> {NEXT_LABEL[item.status]}
                      </button>
                    )}
                    <button
                      onClick={() => convertToLead(item)}
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-blue-50 text-blue-700 text-[11px] font-bold hover:bg-blue-100"
                    >
                      <UserPlus size={12} /> Convert to Lead
                    </button>
                    <select
                      value={item.assignedTo || ''}
                      onChange={(e) => update(item._id, { assignedTo: e.target.value || undefined })}
                      className="text-[11px] border border-slate-200 dark:border-slate-700 rounded-lg px-2 py-1.5 bg-white dark:bg-[#071832] text-slate-600 dark:text-slate-300"
                    >
                      <option value="">Assign to…</option>
                      {team.map((t) => <option key={t.id} value={t.name}>{t.name}</option>)}
                    </select>
                    <button
                      onClick={() => setExpanded(isOpen ? null : item._id)}
                      className="ml-auto inline-flex items-center gap-1 text-[11px] font-bold text-slate-500 hover:text-slate-700"
                    >
                      {isOpen ? <ChevronUp size={13} /> : <ChevronDown size={13} />} Response
                    </button>
                  </div>

                  {isOpen && (
                    <div className="pt-2 border-t border-slate-100 dark:border-slate-800 space-y-2">
                      <textarea
                        defaultValue={item.responseNotes || ''}
                        onChange={(e) => setResponseDraft({ ...responseDraft, [item._id]: e.target.value })}
                        placeholder="Internal response notes…"
                        rows={3}
                        className="w-full border border-slate-200 dark:border-slate-700 rounded-lg px-3 py-2 text-xs bg-white dark:bg-[#071832]"
                      />
                      <button
                        onClick={() => saveResponse(item)}
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-emerald-600 text-white text-[11px] font-bold hover:bg-emerald-700"
                      >
                        <Send size={12} /> Save Notes
                      </button>
                      {item.responseNotes && !responseDraft[item._id] && (
                        <p className="text-[11px] text-slate-400">Saved: {item.responseNotes}</p>
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </AdminLayout>
  );
}
