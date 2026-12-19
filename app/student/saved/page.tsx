'use client';
import { useState, useEffect, Suspense } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import StudentLayout from '@/components/student/StudentLayout';
import {
  Bookmark,
  Building2,
  BookOpen,
  MapPin,
  Trash2,
  ArrowRight,
  Clock,
  Award,
} from 'lucide-react';
import axios from 'axios';

export default function SavedItemsPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[#F5F7FA] flex items-center justify-center p-4">
          <div className="animate-spin w-8 h-8 border-4 border-[#ECAA22] border-t-transparent rounded-full" />
        </div>
      }
    >
      <SavedItemsContent />
    </Suspense>
  );
}

function SavedItemsContent() {
  const searchParams = useSearchParams();
  const initialTab = searchParams.get('tab') === 'courses' ? 'courses' : 'colleges';

  const [activeTab, setActiveTab] = useState<'colleges' | 'courses'>(initialTab);
  const [savedColleges, setSavedColleges] = useState<any[]>([]);
  const [savedCourses, setSavedCourses] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = typeof window !== 'undefined' ? localStorage.getItem('studentToken') : null;
    if (!token) return;

    axios
      .get('/api/student/dashboard', { headers: { Authorization: `Bearer ${token}` } })
      .then((res) => {
        setSavedColleges(res.data.savedColleges || []);
        setSavedCourses(res.data.savedCourses || []);
        setLoading(false);
      })
      .catch(() => {
        setLoading(false);
      });
  }, []);

  const handleRemoveCollege = async (collegeId: string) => {
    const token = localStorage.getItem('studentToken');
    if (!token) return;

    setSavedColleges(savedColleges.filter((c: any) => c._id !== collegeId));

    try {
      await axios.post(
        '/api/student/colleges/save',
        { collegeId },
        { headers: { Authorization: `Bearer ${token}` } }
      );
    } catch {
      // Revert if error
    }
  };

  const handleRemoveCourse = async (courseId: string) => {
    const token = localStorage.getItem('studentToken');
    if (!token) return;

    setSavedCourses(savedCourses.filter((c: any) => c._id !== courseId));

    try {
      await axios.post(
        '/api/student/courses/save',
        { courseId },
        { headers: { Authorization: `Bearer ${token}` } }
      );
    } catch {
      // Revert if error
    }
  };

  return (
    <StudentLayout title="Saved Items">
      <div className="space-y-6">
        <div>
          <h2 className="text-xl sm:text-2xl font-black text-[#10264A] tracking-tight">Saved Items</h2>
          <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
            Your shortlisted colleges and courses for admission.
          </p>
        </div>

        {/* Tab Toggle */}
        <div className="flex gap-2 p-1.5 bg-slate-200/60 rounded-2xl w-fit">
          <button
            type="button"
            onClick={() => setActiveTab('colleges')}
            className={`px-5 py-2.5 rounded-xl text-xs font-extrabold transition ${
              activeTab === 'colleges'
                ? 'bg-[#10264A] text-white shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Colleges ({savedColleges.length})
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('courses')}
            className={`px-5 py-2.5 rounded-xl text-xs font-extrabold transition ${
              activeTab === 'courses'
                ? 'bg-[#10264A] text-white shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Courses ({savedCourses.length})
          </button>
        </div>

        {loading ? (
          <div className="py-20 flex flex-col items-center justify-center">
            <div className="w-10 h-10 border-4 border-[#ECAA22] border-t-transparent rounded-full animate-spin" />
            <p className="mt-3 text-xs font-bold text-slate-500">Loading shortlisted items...</p>
          </div>
        ) : activeTab === 'colleges' ? (
          savedColleges.length === 0 ? (
            <div className="bg-white rounded-3xl p-12 text-center border border-slate-100 shadow-xs">
              <Bookmark size={36} className="mx-auto text-slate-300 mb-2" />
              <h3 className="text-base font-bold text-slate-700">No colleges shortlisted yet</h3>
              <p className="text-xs text-slate-500 mt-1 mb-4">
                Explore colleges and tap the heart icon to save them for quick comparison.
              </p>
              <Link
                href="/student/colleges"
                className="inline-flex items-center gap-1.5 py-2 px-4 rounded-xl bg-[#ECAA22] text-[#10264A] text-xs font-extrabold"
              >
                Explore Colleges
              </Link>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {savedColleges.map((college: any) => (
                <div
                  key={college._id}
                  className="bg-white rounded-3xl border border-slate-200 overflow-hidden shadow-xs hover:border-[#ECAA22] transition flex flex-col justify-between"
                >
                  <div className="relative h-40 bg-slate-100">
                    <img
                      src={college.image || 'https://images.unsplash.com/photo-1541339907198-e08756dedf3f?auto=format&fit=crop&w=600&q=80'}
                      alt={college.name}
                      className="w-full h-full object-cover"
                    />
                    <button
                      type="button"
                      onClick={() => handleRemoveCollege(college._id)}
                      className="absolute top-3 right-3 w-8 h-8 rounded-full bg-white/90 text-red-500 flex items-center justify-center hover:bg-white shadow-xs"
                      title="Remove from saved"
                    >
                      <Trash2 size={15} />
                    </button>
                  </div>

                  <div className="p-4 flex flex-col flex-1 justify-between">
                    <div>
                      <h4 className="text-sm font-black text-[#10264A] line-clamp-1">{college.name}</h4>
                      <p className="text-xs text-slate-500 flex items-center gap-1 mt-1 font-medium">
                        <MapPin size={12} className="text-slate-400" />
                        {college.city}, {college.state || 'India'}
                      </p>
                    </div>

                    <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between">
                      <Link
                        href={`/college/${college.slug || college._id}`}
                        className="text-xs font-extrabold text-[#10264A] hover:text-[#ECAA22] transition flex items-center gap-1"
                      >
                        View Details <ArrowRight size={12} />
                      </Link>
                      <button
                        type="button"
                        onClick={() => handleRemoveCollege(college._id)}
                        className="text-[11px] font-bold text-red-500 hover:underline"
                      >
                        Remove
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )
        ) : (
          savedCourses.length === 0 ? (
            <div className="bg-white rounded-3xl p-12 text-center border border-slate-100 shadow-xs">
              <BookOpen size={36} className="mx-auto text-slate-300 mb-2" />
              <h3 className="text-base font-bold text-slate-700">No courses saved yet</h3>
              <p className="text-xs text-slate-500 mt-1 mb-4">
                Explore course curriculums and shortlist your preferred programmes.
              </p>
              <Link
                href="/student/courses"
                className="inline-flex items-center gap-1.5 py-2 px-4 rounded-xl bg-[#ECAA22] text-[#10264A] text-xs font-extrabold"
              >
                Explore Courses
              </Link>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {savedCourses.map((course: any) => (
                <div
                  key={course._id}
                  className="bg-white rounded-3xl border border-slate-200 p-5 shadow-xs flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <span className="text-[10px] font-black uppercase text-amber-600 bg-amber-50 px-2.5 py-0.5 rounded-full border border-amber-200">
                          {course.degreeType || 'Course'}
                        </span>
                        <h4 className="text-base font-black text-[#10264A] mt-1">{course.name}</h4>
                        <p className="text-xs text-slate-500 flex items-center gap-1 mt-0.5 font-medium">
                          <Building2 size={13} className="text-slate-400" />
                          {course.collegeName || 'Institution'}
                        </p>
                      </div>

                      <button
                        type="button"
                        onClick={() => handleRemoveCourse(course._id)}
                        className="w-8 h-8 rounded-full bg-slate-100 text-red-500 flex items-center justify-center hover:bg-red-50"
                        title="Remove"
                      >
                        <Trash2 size={15} />
                      </button>
                    </div>

                    <div className="grid grid-cols-2 gap-2 mt-4 pt-3 border-t border-slate-100 text-xs">
                      <div className="flex items-center gap-2 p-2 rounded-xl bg-slate-50">
                        <Clock size={15} className="text-[#ECAA22]" />
                        <span className="font-bold text-slate-700">{course.duration || '3 - 4 Yrs'}</span>
                      </div>
                      <div className="flex items-center gap-2 p-2 rounded-xl bg-slate-50">
                        <Award size={15} className="text-[#10264A]" />
                        <span className="font-bold text-slate-700 truncate">{course.eligibility || 'Eligible'}</span>
                      </div>
                    </div>
                  </div>

                  <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between">
                    <Link
                      href={course.collegeId ? `/college/${course.collegeId}` : '/student/courses'}
                      className="text-xs font-bold text-[#10264A] hover:text-[#ECAA22]"
                    >
                      View College Details
                    </Link>
                    <button
                      type="button"
                      onClick={() => handleRemoveCourse(course._id)}
                      className="text-[11px] font-bold text-red-500 hover:underline"
                    >
                      Remove from Saved
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )
        )}
      </div>
    </StudentLayout>
  );
}
