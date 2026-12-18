'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import StudentLayout from '@/components/student/StudentLayout';
import {
  Bookmark,
  BookOpen,
  FileText,
  Clock,
  Building2,
  CheckCircle2,
  Circle,
  ArrowRight,
  Sparkles,
  MapPin,
  Heart,
  ChevronRight,
  Award,
  Calendar,
  AlertCircle,
} from 'lucide-react';
import axios from 'axios';

export default function StudentDashboard() {
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const token = typeof window !== 'undefined' ? localStorage.getItem('studentToken') : null;
    if (!token) return;

    axios
      .get('/api/student/dashboard', { headers: { Authorization: `Bearer ${token}` } })
      .then((res) => {
        setData(res.data);
        setLoading(false);
      })
      .catch((err) => {
        setError(err.response?.data?.error || 'Failed to load dashboard.');
        setLoading(false);
      });
  }, []);

  if (loading) {
    return (
      <StudentLayout title="Student Dashboard">
        <div className="py-20 flex flex-col items-center justify-center">
          <div className="w-10 h-10 border-4 border-[#ECAA22] border-t-transparent rounded-full animate-spin" />
          <p className="mt-3 text-xs font-bold text-slate-500">Loading your admission dashboard...</p>
        </div>
      </StudentLayout>
    );
  }

  if (error || !data) {
    return (
      <StudentLayout title="Student Dashboard">
        <div className="p-6 bg-red-50 rounded-2xl border border-red-200 text-red-600 text-sm font-medium">
          {error || 'Unable to load dashboard data.'}
        </div>
      </StudentLayout>
    );
  }

  const { student, stats, admissionJourney, recentActivity, recommendedColleges } = data;

  return (
    <StudentLayout title="Overview">
      <div className="space-y-6">
        {/* ─────────────────────────────────────────────────────────────
            TOP WELCOME BANNER (Personalized greeting with illustration)
        ───────────────────────────────────────────────────────────── */}
        <div className="bg-white rounded-3xl p-6 sm:p-7 border border-slate-100 shadow-xs flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            {/* Student Avatar Illustration */}
            <div className="relative w-16 h-16 sm:w-18 sm:h-18 rounded-2xl bg-amber-50 border-2 border-[#ECAA22] p-1 flex items-center justify-center shrink-0 shadow-inner">
              <span className="text-3xl">👩‍🎓</span>
              <span className="absolute -bottom-1 -right-1 w-5 h-5 rounded-full bg-emerald-500 text-white flex items-center justify-center text-[10px] shadow-xs">
                ✓
              </span>
            </div>

            <div>
              <h2 className="text-xl sm:text-2xl font-black text-[#10264A] tracking-tight">
                Welcome back, {student?.fullName?.split(' ')[0]}! 👋
              </h2>
              <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
                Continue your admission journey with StudyAxis.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <Link
              href="/student/colleges"
              className="py-2.5 px-4 rounded-xl bg-[#10264A] hover:bg-[#0c1e3a] text-white text-xs font-bold transition flex items-center gap-1.5 shadow-sm"
            >
              <Building2 size={14} /> Explore Colleges
            </Link>
            <Link
              href="/student/counselling"
              className="py-2.5 px-4 rounded-xl bg-[#ECAA22] hover:bg-[#d69919] text-[#10264A] text-xs font-bold transition flex items-center gap-1.5 shadow-sm"
            >
              Get Counselling
            </Link>
          </div>
        </div>

        {/* ─────────────────────────────────────────────────────────────
            4 COMPACT SUMMARY CARDS (Actual DB Metrics)
        ───────────────────────────────────────────────────────────── */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
          {/* Card 1: Saved Colleges */}
          <Link
            href="/student/saved?tab=colleges"
            className="bg-white p-4 sm:p-5 rounded-2xl border border-slate-100 shadow-xs hover:border-[#ECAA22] transition flex flex-col justify-between group"
          >
            <div className="flex items-center justify-between mb-3">
              <div className="w-10 h-10 rounded-xl bg-amber-50 text-[#ECAA22] flex items-center justify-center">
                <Bookmark size={20} />
              </div>
              <span className="text-2xl sm:text-3xl font-black text-[#10264A] group-hover:text-[#ECAA22] transition">
                {stats?.savedColleges || 0}
              </span>
            </div>
            <p className="text-xs font-bold text-slate-600">Saved Colleges</p>
          </Link>

          {/* Card 2: Saved Courses */}
          <Link
            href="/student/saved?tab=courses"
            className="bg-white p-4 sm:p-5 rounded-2xl border border-slate-100 shadow-xs hover:border-[#ECAA22] transition flex flex-col justify-between group"
          >
            <div className="flex items-center justify-between mb-3">
              <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center">
                <BookOpen size={20} />
              </div>
              <span className="text-2xl sm:text-3xl font-black text-[#10264A] group-hover:text-blue-600 transition">
                {stats?.savedCourses || 0}
              </span>
            </div>
            <p className="text-xs font-bold text-slate-600">Saved Courses</p>
          </Link>

          {/* Card 3: Active Enquiries */}
          <Link
            href="/student/enquiries"
            className="bg-white p-4 sm:p-5 rounded-2xl border border-slate-100 shadow-xs hover:border-[#ECAA22] transition flex flex-col justify-between group"
          >
            <div className="flex items-center justify-between mb-3">
              <div className="w-10 h-10 rounded-xl bg-orange-50 text-orange-600 flex items-center justify-center">
                <FileText size={20} />
              </div>
              <span className="text-2xl sm:text-3xl font-black text-[#10264A] group-hover:text-orange-600 transition">
                {stats?.activeEnquiries || 0}
              </span>
            </div>
            <p className="text-xs font-bold text-slate-600">Active Enquiries</p>
          </Link>

          {/* Card 4: Applications in Progress */}
          <Link
            href="/student/applications"
            className="bg-white p-4 sm:p-5 rounded-2xl border border-slate-100 shadow-xs hover:border-[#ECAA22] transition flex flex-col justify-between group"
          >
            <div className="flex items-center justify-between mb-3">
              <div className="w-10 h-10 rounded-xl bg-purple-50 text-purple-600 flex items-center justify-center">
                <Clock size={20} />
              </div>
              <span className="text-2xl sm:text-3xl font-black text-[#10264A] group-hover:text-purple-600 transition">
                {stats?.applicationsInProgress || 0}
              </span>
            </div>
            <p className="text-xs font-bold text-slate-600">Application in Progress</p>
          </Link>
        </div>

        {/* ─────────────────────────────────────────────────────────────
            MAIN SPLIT: ADMISSION JOURNEY + RECENT ACTIVITY
        ───────────────────────────────────────────────────────────── */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* LEFT: My Admission Journey (Vertical Stepper) */}
          <div className="lg:col-span-6 bg-white p-6 rounded-3xl border border-slate-100 shadow-xs">
            <div className="flex items-center justify-between mb-6 pb-3 border-b border-slate-100">
              <div>
                <h3 className="text-base font-black text-[#10264A]">My Admission Journey</h3>
                <p className="text-xs text-slate-500">Track your progress toward college enrollment</p>
              </div>
              <span className="text-[11px] font-bold text-amber-600 bg-amber-50 px-2.5 py-1 rounded-full border border-amber-200">
                Step {admissionJourney.filter((s: any) => s.completed).length} of 5
              </span>
            </div>

            <div className="relative pl-6 space-y-6 before:absolute before:left-3 before:top-2 before:bottom-2 before:w-0.5 before:bg-slate-200">
              {admissionJourney.map((step: any, idx: number) => {
                const isCompleted = step.completed;
                const isCurrent = !isCompleted && (idx === 0 || admissionJourney[idx - 1]?.completed);

                return (
                  <div key={step.id} className="relative group">
                    {/* Stepper Node Icon */}
                    <div
                      className={`absolute -left-6 top-0.5 w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold transition ${
                        isCompleted
                          ? 'bg-emerald-500 text-white shadow-xs'
                          : isCurrent
                          ? 'bg-[#ECAA22] text-[#10264A] ring-4 ring-amber-100'
                          : 'bg-slate-200 text-slate-400'
                      }`}
                    >
                      {isCompleted ? <CheckCircle2 size={16} /> : <span>{step.id}</span>}
                    </div>

                    <div className="pl-3">
                      <p
                        className={`text-sm font-extrabold ${
                          isCompleted
                            ? 'text-[#10264A]'
                            : isCurrent
                            ? 'text-[#10264A]'
                            : 'text-slate-400'
                        }`}
                      >
                        {step.label}
                      </p>
                      <p className="text-xs text-slate-500 mt-0.5">
                        {step.description || (isCompleted ? 'Completed' : 'Pending completion')}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* RIGHT: Recent Activity Card */}
          <div className="lg:col-span-6 bg-white p-6 rounded-3xl border border-slate-100 shadow-xs flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between mb-6 pb-3 border-b border-slate-100">
                <h3 className="text-base font-black text-[#10264A]">Recent Activity</h3>
                <Link
                  href="/student/applications"
                  className="text-xs font-bold text-[#ECAA22] hover:underline"
                >
                  View All
                </Link>
              </div>

              {recentActivity.length === 0 ? (
                <div className="py-12 text-center text-slate-400 text-xs">
                  <Clock size={28} className="mx-auto mb-2 text-slate-300" />
                  No recent activities recorded yet. Explore and save colleges to see your updates here!
                </div>
              ) : (
                <div className="space-y-4">
                  {recentActivity.map((act: any) => (
                    <div
                      key={act.id}
                      className="flex items-start gap-3 p-3 rounded-2xl bg-slate-50 hover:bg-slate-100/80 transition"
                    >
                      <div className="w-8 h-8 rounded-xl bg-white border border-slate-200 text-[#10264A] flex items-center justify-center shrink-0 mt-0.5">
                        {act.type === 'save' && <Bookmark size={15} className="text-[#ECAA22]" />}
                        {act.type === 'enquiry' && <FileText size={15} className="text-orange-500" />}
                        {act.type === 'application' && <Award size={15} className="text-blue-500" />}
                        {act.type === 'document' && <Sparkles size={15} className="text-purple-500" />}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-xs font-bold text-slate-800 truncate">{act.title}</p>
                        <p className="text-[11px] text-slate-500">{act.subtitle}</p>
                      </div>
                      <span className="text-[10px] font-medium text-slate-400 whitespace-nowrap">
                        {act.timestamp ? new Date(act.timestamp).toLocaleDateString() : ''}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Quick Profile Booster Banner */}
            <div className="mt-6 p-4 rounded-2xl bg-gradient-to-r from-[#10264A] to-[#1c3d70] text-white flex items-center justify-between">
              <div>
                <p className="text-xs font-bold text-[#ECAA22]">Boost Your Chances</p>
                <p className="text-xs text-slate-200 mt-0.5">Upload verified documents to expedite admission</p>
              </div>
              <Link
                href="/student/documents"
                className="py-1.5 px-3 rounded-lg bg-[#ECAA22] text-[#10264A] text-xs font-extrabold hover:bg-amber-400 transition"
              >
                Upload
              </Link>
            </div>
          </div>
        </div>

        {/* ─────────────────────────────────────────────────────────────
            BOTTOM: RECOMMENDED COLLEGES (Discovery preview)
        ───────────────────────────────────────────────────────────── */}
        {recommendedColleges && recommendedColleges.length > 0 && (
          <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-xs">
            <div className="flex items-center justify-between mb-5">
              <div>
                <h3 className="text-base font-black text-[#10264A]">Recommended Colleges</h3>
                <p className="text-xs text-slate-500">Top institutions matching your state and interests</p>
              </div>
              <Link
                href="/student/colleges"
                className="text-xs font-bold text-[#10264A] hover:text-[#ECAA22] flex items-center gap-1 transition"
              >
                Explore All Colleges <ArrowRight size={14} />
              </Link>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {recommendedColleges.map((college: any) => (
                <div
                  key={college._id}
                  className="rounded-2xl border border-slate-200 overflow-hidden hover:border-[#ECAA22] transition group flex flex-col justify-between"
                >
                  <div className="relative h-36 bg-slate-100">
                    <img
                      src={college.image || 'https://images.unsplash.com/photo-1562774053-701939374585?auto=format&fit=crop&w=600&q=80'}
                      alt={college.name}
                      className="w-full h-full object-cover group-hover:scale-105 transition duration-300"
                    />
                    <div className="absolute top-2.5 right-2.5">
                      <span className="px-2 py-0.5 rounded-md bg-white/90 backdrop-blur-xs text-[10px] font-bold text-[#10264A]">
                        {college.accreditation || 'NAAC A+'}
                      </span>
                    </div>
                  </div>

                  <div className="p-4 flex flex-col flex-1 justify-between">
                    <div>
                      <h4 className="text-sm font-extrabold text-[#10264A] line-clamp-1 group-hover:text-[#ECAA22] transition">
                        {college.name}
                      </h4>
                      <p className="text-xs text-slate-500 flex items-center gap-1 mt-1">
                        <MapPin size={12} className="text-slate-400" />
                        {college.city}, {college.state || 'India'}
                      </p>
                    </div>

                    <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between">
                      <Link
                        href={`/college/${college.slug || college._id}`}
                        className="text-xs font-bold text-[#10264A] hover:text-[#ECAA22] transition"
                      >
                        View Details →
                      </Link>
                      <Link
                        href={`/student/counselling?college=${encodeURIComponent(college.name)}`}
                        className="text-[11px] font-bold px-2.5 py-1 rounded-lg bg-amber-50 text-amber-700 hover:bg-amber-100 transition"
                      >
                        Enquire
                      </Link>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </StudentLayout>
  );
}
