'use client';
import { useState, useEffect } from 'react';
import Link from 'next/link';
import StudentLayout from '@/components/student/StudentLayout';
import {
  Search,
  BookOpen,
  Clock,
  Award,
  ArrowRight,
  Heart,
  Building2,
  DollarSign,
  GraduationCap,
} from 'lucide-react';
import axios from 'axios';

export default function StudentCoursesDiscovery() {
  const [courses, setCourses] = useState<any[]>([]);
  const [savedCourseIds, setSavedCourseIds] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedType, setSelectedType] = useState('All');
  const [enquireCourse, setEnquireCourse] = useState<any>(null);
  const [enquiryNote, setEnquiryNote] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const levelPills = ['All', 'UG', 'PG', 'Diploma'];

  useEffect(() => {
    const token = typeof window !== 'undefined' ? localStorage.getItem('studentToken') : null;

    Promise.all([
      axios.get('/api/courses?limit=60'),
      token ? axios.get('/api/student/dashboard', { headers: { Authorization: `Bearer ${token}` } }) : Promise.resolve({ data: {} }),
    ])
      .then(([coursesRes, dashRes]) => {
        setCourses(coursesRes.data.data || coursesRes.data || []);
        if (dashRes.data?.savedCourses) {
          setSavedCourseIds(dashRes.data.savedCourses.map((c: any) => c._id.toString()));
        }
        setLoading(false);
      })
      .catch(() => {
        setLoading(false);
      });
  }, []);

  const handleToggleSaveCourse = async (courseId: string) => {
    const token = localStorage.getItem('studentToken');
    if (!token) return;

    const alreadySaved = savedCourseIds.includes(courseId);
    setSavedCourseIds(alreadySaved ? savedCourseIds.filter(id => id !== courseId) : [...savedCourseIds, courseId]);

    try {
      await axios.post(
        '/api/student/courses/save',
        { courseId },
        { headers: { Authorization: `Bearer ${token}` } }
      );
    } catch {
      setSavedCourseIds(alreadySaved ? [...savedCourseIds, courseId] : savedCourseIds.filter(id => id !== courseId));
    }
  };

  const handleSendCourseEnquiry = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!enquireCourse) return;
    setSubmitting(true);

    try {
      const token = localStorage.getItem('studentToken');
      await axios.post(
        '/api/student/enquiries',
        {
          college: enquireCourse.collegeName || 'Selected Institution',
          course: enquireCourse.name,
          message: enquiryNote || `Inquiry for ${enquireCourse.name} fees and admission criteria.`,
        },
        { headers: { Authorization: `Bearer ${token}` } }
      );

      alert(`Your enquiry for ${enquireCourse.name} has been submitted!`);
      setEnquireCourse(null);
      setEnquiryNote('');
    } catch {
      alert('Failed to submit enquiry.');
    } finally {
      setSubmitting(false);
    }
  };

  const filteredCourses = courses.filter((c: any) => {
    const matchesSearch =
      !searchTerm ||
      c.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      c.collegeName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      c.specialization?.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesType = selectedType === 'All' || c.courseType === selectedType;

    return matchesSearch && matchesType;
  });

  return (
    <StudentLayout title="Courses">
      <div className="space-y-6">
        <div>
          <h2 className="text-xl sm:text-2xl font-black text-[#10264A] tracking-tight">Courses</h2>
          <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
            Discover accredited degree programmes, durations, and eligibility criteria.
          </p>
        </div>

        {/* Search Bar */}
        <div className="bg-white p-4 rounded-3xl border border-slate-100 shadow-xs flex flex-col sm:flex-row items-center gap-3">
          <div className="relative flex-1 w-full">
            <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400">
              <Search size={18} />
            </span>
            <input
              type="text"
              placeholder="Search course title, specialization, or college..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 rounded-2xl border border-slate-200 text-xs sm:text-sm text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-[#ECAA22] bg-slate-50/50"
            />
          </div>
        </div>

        {/* Filter Pills */}
        <div className="flex items-center gap-2 overflow-x-auto pb-1 no-scrollbar">
          {levelPills.map((lvl) => (
            <button
              key={lvl}
              type="button"
              onClick={() => setSelectedType(lvl)}
              className={`px-4 py-2 rounded-xl text-xs font-bold transition whitespace-nowrap ${
                selectedType === lvl
                  ? 'bg-[#10264A] text-white shadow-xs'
                  : 'bg-white text-slate-600 border border-slate-200 hover:border-slate-300'
              }`}
            >
              {lvl}
            </button>
          ))}
        </div>

        {/* Courses List */}
        {loading ? (
          <div className="py-20 flex flex-col items-center justify-center">
            <div className="w-10 h-10 border-4 border-[#ECAA22] border-t-transparent rounded-full animate-spin" />
            <p className="mt-3 text-xs font-bold text-slate-500">Loading courses...</p>
          </div>
        ) : filteredCourses.length === 0 ? (
          <div className="bg-white rounded-3xl p-12 text-center border border-slate-100 shadow-xs">
            <BookOpen size={36} className="mx-auto text-slate-300 mb-2" />
            <h3 className="text-base font-bold text-slate-700">No courses match your filter</h3>
            <p className="text-xs text-slate-500 mt-1">Try searching for generic degrees like MBBS, B.Tech, or MBA.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {filteredCourses.map((course: any) => {
              const isSaved = savedCourseIds.includes(course._id.toString());

              return (
                <div
                  key={course._id}
                  className="bg-white rounded-3xl border border-slate-200 p-5 shadow-xs hover:border-[#ECAA22] transition flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <span className="text-[10px] font-black uppercase tracking-wider text-amber-600 bg-amber-50 px-2.5 py-0.5 rounded-full border border-amber-200">
                          {course.courseType || 'UG Programme'}
                        </span>
                        <h3 className="text-base font-black text-[#10264A] mt-1.5 leading-snug">
                          {course.name}
                        </h3>
                        <p className="text-xs font-semibold text-slate-500 flex items-center gap-1 mt-0.5">
                          <Building2 size={13} className="text-slate-400" />
                          {course.collegeName || 'Premier College'}
                        </p>
                      </div>

                      <button
                        type="button"
                        onClick={() => handleToggleSaveCourse(course._id.toString())}
                        className={`w-9 h-9 rounded-full flex items-center justify-center shrink-0 transition ${
                          isSaved ? 'bg-red-50 text-red-500' : 'bg-slate-50 text-slate-400 hover:text-red-500'
                        }`}
                        title={isSaved ? 'Remove from saved' : 'Save course'}
                      >
                        <Heart size={18} fill={isSaved ? 'currentColor' : 'none'} />
                      </button>
                    </div>

                    <div className="grid grid-cols-2 gap-2 mt-4 pt-3 border-t border-slate-100 text-xs">
                      <div className="flex items-center gap-2 p-2 rounded-xl bg-slate-50">
                        <Clock size={15} className="text-[#ECAA22] shrink-0" />
                        <div>
                          <p className="text-[10px] text-slate-400">Duration</p>
                          <p className="font-bold text-slate-700">{course.duration || '3 - 4 Years'}</p>
                        </div>
                      </div>

                      <div className="flex items-center gap-2 p-2 rounded-xl bg-slate-50">
                        <Award size={15} className="text-[#10264A] shrink-0" />
                        <div>
                          <p className="text-[10px] text-slate-400">Eligibility</p>
                          <p className="font-bold text-slate-700 truncate">{course.eligibility || '12th Pass (50%)'}</p>
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="mt-5 pt-3 border-t border-slate-100 flex items-center justify-between">
                    <button
                      type="button"
                      onClick={() => setEnquireCourse(course)}
                      className="py-2 px-4 rounded-xl bg-[#ECAA22] hover:bg-[#d69919] text-[#10264A] text-xs font-extrabold transition shadow-xs"
                    >
                      Enquire Now
                    </button>

                    <Link
                      href={course.collegeId ? `/college/${course.collegeId}` : '/student/colleges'}
                      className="text-xs font-bold text-[#10264A] hover:text-[#ECAA22] flex items-center gap-1 transition"
                    >
                      View College <ArrowRight size={13} />
                    </Link>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* Course Enquiry Modal */}
        {enquireCourse && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
            <div className="w-full max-w-md bg-white rounded-3xl shadow-2xl p-6 border border-slate-100">
              <h3 className="text-lg font-black text-[#10264A]">Course Enquiry</h3>
              <p className="text-xs text-slate-500 mt-1">
                Course: <span className="font-bold text-[#10264A]">{enquireCourse.name}</span>
              </p>

              <form onSubmit={handleSendCourseEnquiry} className="mt-4 space-y-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Your Questions / Notes</label>
                  <textarea
                    rows={3}
                    placeholder="Ask about fee structures, admission quotas, or start dates..."
                    value={enquiryNote}
                    onChange={(e) => setEnquiryNote(e.target.value)}
                    className="w-full p-3 rounded-xl border border-slate-200 text-xs text-slate-800 bg-slate-50 focus:outline-none focus:ring-2 focus:ring-[#ECAA22]"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3 pt-2">
                  <button
                    type="button"
                    onClick={() => setEnquireCourse(null)}
                    className="py-2.5 px-4 rounded-xl border border-slate-200 text-xs font-bold text-slate-600 hover:bg-slate-50"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={submitting}
                    className="py-2.5 px-4 rounded-xl bg-[#ECAA22] text-[#10264A] text-xs font-extrabold hover:bg-amber-400 transition"
                  >
                    {submitting ? 'Sending...' : 'Send Enquiry'}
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
