'use client';
import { useState, useEffect } from 'react';
import StudentLayout from '@/components/student/StudentLayout';
import {
  FileText,
  Plus,
  Clock,
  CheckCircle2,
  MessageCircle,
  Building2,
  Calendar,
  Send,
  User,
} from 'lucide-react';
import axios from 'axios';

export default function MyEnquiriesPage() {
  const [enquiries, setEnquiries] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'all' | 'replied' | 'pending'>('all');
  const [showNewModal, setShowNewModal] = useState(false);
  const [college, setCollege] = useState('');
  const [course, setCourse] = useState('');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const fetchEnquiries = () => {
    const token = typeof window !== 'undefined' ? localStorage.getItem('studentToken') : null;
    if (!token) return;

    axios
      .get('/api/student/enquiries', { headers: { Authorization: `Bearer ${token}` } })
      .then((res) => {
        setEnquiries(res.data.enquiries || []);
        setLoading(false);
      })
      .catch(() => {
        setLoading(false);
      });
  };

  useEffect(() => {
    fetchEnquiries();
  }, []);

  const handleCreateEnquiry = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);

    try {
      const token = localStorage.getItem('studentToken');
      await axios.post(
        '/api/student/enquiries',
        { college, course, message },
        { headers: { Authorization: `Bearer ${token}` } }
      );

      setShowNewModal(false);
      setCollege('');
      setCourse('');
      setMessage('');
      fetchEnquiries();
    } catch {
      alert('Failed to submit enquiry.');
    } finally {
      setSubmitting(false);
    }
  };

  const filtered = enquiries.filter((enq) => {
    if (activeTab === 'replied') return ['Contacted', 'Interested', 'Follow-Up', 'Admitted'].includes(enq.status);
    if (activeTab === 'pending') return enq.status === 'New';
    return true;
  });

  return (
    <StudentLayout title="My Enquiries">
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h2 className="text-xl sm:text-2xl font-black text-[#10264A] tracking-tight">My Enquiries</h2>
            <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
              Review your course and college enquiries and counsellor response notes.
            </p>
          </div>

          <button
            type="button"
            onClick={() => setShowNewModal(true)}
            className="inline-flex items-center gap-2 py-2.5 px-4 rounded-xl bg-[#ECAA22] hover:bg-[#d69919] text-[#10264A] font-extrabold text-xs shadow-md transition"
          >
            <Plus size={16} /> New Enquiry
          </button>
        </div>

        {/* Tab Filters */}
        <div className="flex gap-2 p-1.5 bg-slate-200/60 rounded-2xl w-fit">
          <button
            type="button"
            onClick={() => setActiveTab('all')}
            className={`px-4 py-2 rounded-xl text-xs font-extrabold transition ${
              activeTab === 'all'
                ? 'bg-[#10264A] text-white shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            All ({enquiries.length})
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('replied')}
            className={`px-4 py-2 rounded-xl text-xs font-extrabold transition ${
              activeTab === 'replied'
                ? 'bg-[#10264A] text-white shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Replied ({enquiries.filter(e => ['Contacted', 'Interested', 'Follow-Up', 'Admitted'].includes(e.status)).length})
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('pending')}
            className={`px-4 py-2 rounded-xl text-xs font-extrabold transition ${
              activeTab === 'pending'
                ? 'bg-[#10264A] text-white shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Pending ({enquiries.filter(e => e.status === 'New').length})
          </button>
        </div>

        {loading ? (
          <div className="py-20 flex flex-col items-center justify-center">
            <div className="w-10 h-10 border-4 border-[#ECAA22] border-t-transparent rounded-full animate-spin" />
            <p className="mt-3 text-xs font-bold text-slate-500">Loading your enquiries...</p>
          </div>
        ) : filtered.length === 0 ? (
          <div className="bg-white rounded-3xl p-12 text-center border border-slate-100 shadow-xs">
            <MessageCircle size={36} className="mx-auto text-slate-300 mb-2" />
            <h3 className="text-base font-bold text-slate-700">No enquiries found in this category</h3>
            <p className="text-xs text-slate-500 mt-1 mb-4">
              Have questions about college admission, cutoffs or fee breakdowns? Submit an enquiry now.
            </p>
            <button
              type="button"
              onClick={() => setShowNewModal(true)}
              className="py-2 px-4 rounded-xl bg-[#ECAA22] text-[#10264A] text-xs font-extrabold"
            >
              + Create Enquiry
            </button>
          </div>
        ) : (
          <div className="space-y-4">
            {filtered.map((enq) => {
              const isReplied = ['Contacted', 'Interested', 'Follow-Up', 'Admitted'].includes(enq.status);

              return (
                <div
                  key={enq._id}
                  className="bg-white rounded-3xl border border-slate-200 p-5 shadow-xs flex flex-col justify-between"
                >
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-slate-100">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-xl bg-amber-50 text-[#ECAA22] flex items-center justify-center shrink-0">
                        <FileText size={18} />
                      </div>
                      <div>
                        <h3 className="text-sm font-black text-[#10264A]">
                          {enq.course || 'Course Enquiry'} – {enq.college || 'General'}
                        </h3>
                        <p className="text-xs text-slate-400 flex items-center gap-1">
                          <Calendar size={12} />
                          Submitted on: {new Date(enq.createdAt).toLocaleDateString()}
                        </p>
                      </div>
                    </div>

                    <span
                      className={`inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-black ${
                        isReplied
                          ? 'bg-emerald-100 text-emerald-800'
                          : 'bg-amber-100 text-amber-800'
                      }`}
                    >
                      {isReplied ? '● Replied' : '● Pending'}
                    </span>
                  </div>

                  <div className="pt-3 text-xs text-slate-600">
                    <p className="font-semibold text-slate-700">Student Note:</p>
                    <p className="mt-0.5 text-slate-500">{enq.notes || 'No message attached.'}</p>
                  </div>

                  {enq.assignedToName && (
                    <div className="mt-4 pt-3 border-t border-slate-100 flex items-center gap-2 text-xs text-slate-500">
                      <User size={14} className="text-[#10264A]" />
                      <span>Assigned Counsellor: <strong className="text-[#10264A]">{enq.assignedToName}</strong></span>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}

        {/* Modal: New Enquiry */}
        {showNewModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
            <div className="w-full max-w-md bg-white rounded-3xl shadow-2xl p-6 border border-slate-100">
              <h3 className="text-lg font-black text-[#10264A]">Submit New Enquiry</h3>
              <p className="text-xs text-slate-500 mt-1">
                Our counsellors will get in touch with fee information and admission criteria.
              </p>

              <form onSubmit={handleCreateEnquiry} className="mt-4 space-y-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Target College (Optional)</label>
                  <input
                    type="text"
                    placeholder="e.g. Yenepoya University"
                    value={college}
                    onChange={(e) => setCollege(e.target.value)}
                    className="w-full px-3 py-2.5 rounded-xl border border-slate-200 text-xs text-slate-800 bg-slate-50"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Interested Course <span className="text-red-500">*</span></label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. B.Tech Computer Science / MBBS"
                    value={course}
                    onChange={(e) => setCourse(e.target.value)}
                    className="w-full px-3 py-2.5 rounded-xl border border-slate-200 text-xs text-slate-800 bg-slate-50"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Your Questions / Notes <span className="text-red-500">*</span></label>
                  <textarea
                    rows={3}
                    required
                    placeholder="Ask about fee structures, hostel accommodation, or cutoffs..."
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    className="w-full p-3 rounded-xl border border-slate-200 text-xs text-slate-800 bg-slate-50"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3 pt-2">
                  <button
                    type="button"
                    onClick={() => setShowNewModal(false)}
                    className="py-2.5 px-4 rounded-xl border border-slate-200 text-xs font-bold text-slate-600 hover:bg-slate-50"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={submitting}
                    className="py-2.5 px-4 rounded-xl bg-[#ECAA22] text-[#10264A] text-xs font-extrabold hover:bg-amber-400 transition"
                  >
                    {submitting ? 'Submitting...' : 'Send Enquiry'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    </StudentLayout>
  );
}
