'use client';
import { useState, useEffect } from 'react';
import StudentLayout from '@/components/student/StudentLayout';
import {
  FileText,
  Clock,
  CheckCircle2,
  XCircle,
  Building2,
  Calendar,
  AlertCircle,
  ArrowRight,
  ChevronRight,
} from 'lucide-react';
import axios from 'axios';

export default function MyApplicationsPage() {
  const [applications, setApplications] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'all' | 'in_progress' | 'completed'>('all');

  useEffect(() => {
    const token = typeof window !== 'undefined' ? localStorage.getItem('studentToken') : null;
    if (!token) return;

    axios
      .get('/api/student/applications', { headers: { Authorization: `Bearer ${token}` } })
      .then((res) => {
        setApplications(res.data.applications || []);
        setLoading(false);
      })
      .catch(() => {
        setLoading(false);
      });
  }, []);

  const stages = ['Applied', 'Under Review', 'Shortlisted', 'Final Decision'];

  const getStageIndex = (status: string) => {
    const s = status?.toLowerCase() || '';
    if (s.includes('submit') || s.includes('applied') || s.includes('draft')) return 0;
    if (s.includes('review') || s.includes('pending')) return 1;
    if (s.includes('shortlist') || s.includes('interview')) return 2;
    if (s.includes('accept') || s.includes('admit') || s.includes('confirm') || s.includes('reject') || s.includes('enrolled')) return 3;
    return 1;
  };

  const isCompleted = (status: string) => {
    const s = status?.toLowerCase() || '';
    return s.includes('accept') || s.includes('admit') || s.includes('enrolled') || s.includes('reject');
  };

  const filtered = applications.filter((app: any) => {
    if (activeTab === 'in_progress') return !isCompleted(app.status);
    if (activeTab === 'completed') return isCompleted(app.status);
    return true;
  });

  return (
    <StudentLayout title="My Applications">
      <div className="space-y-6">
        <div>
          <h2 className="text-xl sm:text-2xl font-black text-[#10264A] tracking-tight">My Applications</h2>
          <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
            Track and monitor the official admission review status of your college applications.
          </p>
        </div>

        {/* Status Filter Tabs */}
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
            All ({applications.length})
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('in_progress')}
            className={`px-4 py-2 rounded-xl text-xs font-extrabold transition ${
              activeTab === 'in_progress'
                ? 'bg-[#10264A] text-white shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            In Progress ({applications.filter(a => !isCompleted(a.status)).length})
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('completed')}
            className={`px-4 py-2 rounded-xl text-xs font-extrabold transition ${
              activeTab === 'completed'
                ? 'bg-[#10264A] text-white shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Completed ({applications.filter(a => isCompleted(a.status)).length})
          </button>
        </div>

        {loading ? (
          <div className="py-20 flex flex-col items-center justify-center">
            <div className="w-10 h-10 border-4 border-[#ECAA22] border-t-transparent rounded-full animate-spin" />
            <p className="mt-3 text-xs font-bold text-slate-500">Loading your applications...</p>
          </div>
        ) : filtered.length === 0 ? (
          <div className="bg-white rounded-3xl p-12 text-center border border-slate-100 shadow-xs">
            <FileText size={36} className="mx-auto text-slate-300 mb-2" />
            <h3 className="text-base font-bold text-slate-700">No applications found in this tab</h3>
            <p className="text-xs text-slate-500 mt-1">
              When an authorized counsellor prepares your college submission, it will appear here.
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {filtered.map((app: any) => {
              const currentStage = getStageIndex(app.status);
              const isAdmitted = app.status?.toLowerCase().includes('admit') || app.status?.toLowerCase().includes('accept');

              return (
                <div
                  key={app._id}
                  className="bg-white rounded-3xl border border-slate-200 p-6 shadow-xs flex flex-col justify-between"
                >
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-100">
                    <div className="flex items-center gap-3">
                      <div className="w-12 h-12 rounded-2xl bg-amber-50 text-[#10264A] flex items-center justify-center shrink-0 border border-amber-100">
                        <Building2 size={22} className="text-[#ECAA22]" />
                      </div>
                      <div>
                        <span className="font-mono text-[10px] font-bold text-slate-400">
                          {app.applicationNumber || `SA-${app._id.slice(-6).toUpperCase()}`}
                        </span>
                        <h3 className="text-base font-black text-[#10264A] leading-tight">
                          {app.collegeName || app.college?.name || 'Selected College'} – {app.course}
                        </h3>
                        <p className="text-xs text-slate-500 flex items-center gap-1 mt-0.5">
                          <Calendar size={12} className="text-slate-400" />
                          Applied on: {new Date(app.createdAt || app.submittedAt || Date.now()).toLocaleDateString()}
                        </p>
                      </div>
                    </div>

                    <div>
                      <span
                        className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-black ${
                          isAdmitted
                            ? 'bg-emerald-100 text-emerald-800'
                            : 'bg-amber-100 text-amber-800'
                        }`}
                      >
                        {isAdmitted ? <CheckCircle2 size={13} /> : <Clock size={13} />}
                        {app.status || 'Under Review'}
                      </span>
                    </div>
                  </div>

                  {/* Horizontal Progress Stepper */}
                  <div className="pt-6 pb-2">
                    <div className="grid grid-cols-4 relative">
                      {/* Connecting Line */}
                      <div className="absolute top-4 left-6 right-6 h-1 bg-slate-100 -z-0" />
                      <div
                        className="absolute top-4 left-6 h-1 bg-[#ECAA22] -z-0 transition-all duration-500"
                        style={{ width: `${(currentStage / (stages.length - 1)) * 100}%` }}
                      />

                      {stages.map((stage, idx) => {
                        const isDone = idx <= currentStage;
                        const isNodeCurrent = idx === currentStage;

                        return (
                          <div key={stage} className="flex flex-col items-center text-center z-10">
                            <div
                              className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-extrabold transition shadow-xs ${
                                isDone
                                  ? 'bg-[#10264A] text-[#ECAA22] ring-4 ring-slate-50'
                                  : 'bg-white border-2 border-slate-200 text-slate-400'
                              }`}
                            >
                              {idx < currentStage ? '✓' : idx + 1}
                            </div>
                            <span
                              className={`mt-2 text-[11px] font-bold ${
                                isNodeCurrent
                                  ? 'text-[#10264A]'
                                  : isDone
                                  ? 'text-slate-700'
                                  : 'text-slate-400'
                              }`}
                            >
                              {stage}
                            </span>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </StudentLayout>
  );
}
