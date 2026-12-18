'use client';
import { useParams } from 'next/navigation';
import { useEffect, useState } from 'react';
import axios from 'axios';
import Link from 'next/link';
import Navbar from '@/components/frontend/Navbar';
import Footer from '@/components/frontend/Footer';
import Loader from '@/components/ui/Loader';
import CourseListingPage from '@/components/college/courses/CourseListingPage';
import { CollegeData } from '@/lib/collegeTypes';

export default function CollegeCoursesRoute() {
  const params = useParams();
  const slug = (params?.slug as string) || '';
  const [college, setCollege] = useState<CollegeData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!slug) return;
    axios
      .get(`/api/colleges/${slug}`)
      .then(res => {
        setCollege(res.data);
      })
      .catch(err => {
        console.error('Failed to load college for courses page:', err);
      })
      .finally(() => setLoading(false));
  }, [slug]);

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 flex flex-col">
        <Navbar />
        <div className="flex-1 flex items-center justify-center">
          <Loader />
        </div>
        <Footer />
      </div>
    );
  }

  if (!college) {
    return (
      <div className="min-h-screen bg-slate-50 flex flex-col">
        <Navbar />
        <div className="flex-1 flex items-center justify-center px-4 py-20">
          <div className="max-w-md w-full bg-white rounded-3xl p-8 border border-slate-200 shadow-xl text-center space-y-4">
            <div className="w-16 h-16 rounded-2xl bg-slate-100 flex items-center justify-center mx-auto text-3xl">
              🏫
            </div>
            <h1 className="text-xl font-extrabold text-slate-900">
              Institution Not Found
            </h1>
            <p className="text-xs text-slate-500">
              The college you requested could not be located.
            </p>
            <div className="pt-2">
              <Link
                href="/india"
                className="inline-block bg-[#0D2348] hover:bg-[#153466] text-white text-xs font-bold py-2.5 px-6 rounded-xl transition"
              >
                Browse Colleges
              </Link>
            </div>
          </div>
        </div>
        <Footer />
      </div>
    );
  }

  return <CourseListingPage college={college} />;
}
