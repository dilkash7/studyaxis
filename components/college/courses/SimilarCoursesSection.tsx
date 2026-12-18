'use client';
import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import axios from 'axios';
import { ArrowRight, MapPin, Building2, Compass, Clock } from 'lucide-react';
import { CollegeData, CourseData, FeeData } from '@/lib/collegeTypes';
import { formatFeeDisplay } from './CourseListItem';

interface SimilarCoursesSectionProps {
  courseId: string;
  collegeId: string;
  courseName?: string;
  onEnquire?: (courseName: string) => void;
}

interface SimilarCourseItem extends CourseData {
  college: CollegeData;
  fee?: FeeData | null;
}

export default function SimilarCoursesSection({
  courseId,
  collegeId,
}: SimilarCoursesSectionProps) {
  const [similarCourses, setSimilarCourses] = useState<SimilarCourseItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let ignore = false;
    if (!courseId) return;

    axios
      .get(`/api/courses/similar?courseId=${courseId}&collegeId=${collegeId}&limit=6`)
      .then(res => {
        if (!ignore) {
          setSimilarCourses(Array.isArray(res.data) ? res.data : []);
          setLoading(false);
        }
      })
      .catch(err => {
        if (!ignore) {
          console.error('Failed to load similar courses:', err);
          setSimilarCourses([]);
          setLoading(false);
        }
      });

    return () => {
      ignore = true;
    };
  }, [courseId, collegeId]);

  if (!loading && similarCourses.length === 0) {
    return (
      <section className="bg-white rounded-2xl p-6 sm:p-8 border border-slate-200/90 shadow-2xs space-y-4 text-center">
        <div className="w-12 h-12 rounded-2xl bg-slate-100 flex items-center justify-center mx-auto text-slate-400">
          <Compass size={24} />
        </div>
        <h3 className="text-base font-extrabold text-[#0D2348]">
          No Direct Alternative Courses Found
        </h3>
        <p className="text-xs sm:text-sm text-slate-500 max-w-md mx-auto">
          We couldn&apos;t find another partner college with an identical programme at this moment. You can browse all accredited institutions across India.
        </p>
        <div className="pt-2">
          <Link
            href="/india"
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#0D2348] hover:bg-[#133060] text-white text-xs font-bold transition"
          >
            <span>Browse All Colleges in India</span>
            <span>→</span>
          </Link>
        </div>
      </section>
    );
  }

  return (
    <section className="bg-white rounded-2xl p-3 sm:p-6 border border-slate-200/90 shadow-2xs space-y-4 sm:space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 border-b border-slate-100 pb-3 sm:pb-4">
        <div>
          <div className="flex items-center gap-2">
            <Compass size={20} className="text-[#0D2348]" />
            <h2 className="text-xl sm:text-2xl font-black text-[#0D2348] tracking-tight">
              Similar Courses at Other Colleges
            </h2>
          </div>
          <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
            Compare programme fees, locations, and intake criteria across top partner institutions.
          </p>
        </div>

        <Link
          href="/india"
          className="text-xs font-bold text-[#0D2348] hover:text-[#EBA51B] flex items-center gap-1 transition self-start sm:self-auto shrink-0"
        >
          <span>Explore All Institutions</span>
          <span>→</span>
        </Link>
      </div>

      {loading ? (
        <div className="py-12 flex justify-center text-xs text-slate-400 font-semibold">
          Finding alternative colleges...
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-5">
          {similarCourses.map(item => {
            const college = item.college;
            const collegeSlug = college.slug || college._id;
            const courseSlug = item.slug || item._id;
            const courseUrl = `/college/${collegeSlug}/courses/${courseSlug}`;
            const feeInfo = formatFeeDisplay(item.fee, item);

            const coverImage = college.featuredCardImage || college.banner || college.image || '/images/campus-india.jpg';
            const collegeLogo = college.featuredLogo || college.logo || college.image;

            return (
              <div
                key={item._id}
                className="group bg-white rounded-2xl border border-slate-200/90 hover:border-[#EBA51B]/60 hover:shadow-md transition duration-200 flex flex-col justify-between overflow-hidden"
              >
                <div>
                  {/* Photo Header */}
                  <div className="relative h-24 sm:h-36 w-full bg-slate-900 overflow-hidden">
                    <Image
                      src={coverImage}
                      alt={college.name}
                      fill
                      sizes="(max-width: 768px) 100vw, 33vw"
                      className="object-cover group-hover:scale-105 transition duration-500"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent" />

                    {/* Logo Overlay */}
                    <div className="absolute bottom-2 left-2.5 w-8 h-8 sm:bottom-2.5 sm:left-3 sm:w-9 sm:h-9 rounded-lg sm:rounded-xl bg-white p-1 shadow-md border border-slate-100 flex items-center justify-center overflow-hidden">
                      {collegeLogo ? (
                        <Image
                          src={collegeLogo}
                          alt="Logo"
                          width={32}
                          height={32}
                          className="object-contain w-full h-full"
                        />
                      ) : (
                        <Building2 size={16} className="text-slate-400" />
                      )}
                    </div>

                    {/* Quota / Level badge */}
                    {item.courseType && (
                      <span className="absolute top-2.5 right-2.5 bg-black/60 backdrop-blur-xs text-white text-[10px] font-bold px-2 py-0.5 rounded-full">
                        {item.courseType}
                      </span>
                    )}
                  </div>

                  {/* Card Content */}
                  <div className="p-2.5 sm:p-4 space-y-1 sm:space-y-2">
                    <Link href={`/college/${collegeSlug}`} className="block">
                      <span className="text-xs font-bold text-slate-500 hover:text-[#0D2348] line-clamp-1">
                        {college.name}
                      </span>
                    </Link>

                    <Link href={courseUrl} className="block">
                      <h3 className="text-sm font-black text-[#0D2348] group-hover:text-[#EBA51B] transition line-clamp-1 leading-snug">
                        {item.name}
                      </h3>
                    </Link>

                    {([college.city, college.state].filter(Boolean).join(', ')) && (
                      <div className="flex items-center gap-1 text-[11px] text-slate-500 font-medium">
                        <MapPin size={11} className="text-[#0D2348] shrink-0" />
                        <span>{[college.city, college.state].filter(Boolean).join(', ')}</span>
                      </div>
                    )}

                    {/* Duration & Fee Strip */}
                    <div className="flex items-center justify-between pt-1.5 sm:pt-2 border-t border-slate-100 text-xs">
                      {item.duration && (
                        <div className="flex items-center gap-1 text-slate-600 font-semibold">
                          <Clock size={12} className="text-slate-400" />
                          <span>{item.duration}</span>
                        </div>
                      )}
                      <div className="text-right">
                        <span className="text-[10px] text-slate-400 font-semibold block">Fee</span>
                        <span className="font-black text-[#0D2348]">{feeInfo.text}</span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Footer link */}
                <div className="p-2.5 sm:p-4 pt-0">
                  <Link
                    href={courseUrl}
                    className="w-full py-1.5 sm:py-2 px-2.5 sm:px-3 rounded-lg sm:rounded-xl bg-slate-50 hover:bg-[#0D2348] hover:text-white border border-slate-200 text-[#0D2348] font-bold text-[11px] sm:text-xs flex items-center justify-center gap-1.5 transition"
                  >
                    <span>View Programme</span>
                    <ArrowRight size={13} />
                  </Link>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}
