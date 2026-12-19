'use client';
import React from 'react';
import Link from 'next/link';
import {
  Share2,
  MessageCircle,
  MapPin,
  ExternalLink,
} from 'lucide-react';
import { CollegeData, CourseData, FeeData } from '@/lib/collegeTypes';

interface CourseDetailHeaderProps {
  course: CourseData;
  college: CollegeData;
  fee?: FeeData | null;
  onShareClick: () => void;
  onEnquireClick: () => void;
}

export default function CourseDetailHeader({
  course,
  college,
  onShareClick,
  onEnquireClick,
}: CourseDetailHeaderProps) {
  const collegeSlug = college.slug || college._id;
  const logoSrc = college.logo || college.featuredLogo || college.image;
  const coverImage = college.banner || college.image || college.featuredCardImage;
  const locationText = [college.city, college.state].filter(Boolean).join(', ');

  const handleWhatsApp = () => {
    const number = process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || '919148528115';
    const text = encodeURIComponent(
      `Hello StudyAxis, I am interested in *${course.name}* at *${college.name}*. Please provide admission & fee details.`
    );
    window.open(`https://wa.me/${number}?text=${text}`, '_blank');
  };

  return (
    <div className="bg-white border-b border-slate-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-4">
        {coverImage && <div className="relative h-40 overflow-hidden rounded-2xl border border-slate-200 bg-slate-100 sm:h-56 lg:h-64">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={coverImage} alt={`${college.name} campus`} className="h-full w-full object-cover" />
          {college.verified && <span className="absolute left-4 top-4 inline-flex items-center rounded-full bg-white/95 px-3 py-1 text-xs font-black text-emerald-700 shadow-sm">✓ Verified University</span>}
        </div>}
        <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-6">
          <div className="space-y-3 max-w-3xl min-w-0">
            {/* College Logo + Name + Location */}
            <div className="flex items-center gap-3">
              <div className="w-11 h-11 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-center shrink-0 overflow-hidden">
                {logoSrc ? (
                  /* eslint-disable-next-line @next/next/no-img-element */
                  <img
                    src={logoSrc}
                    alt={college.name}
                    className="w-full h-full object-contain p-1"
                  />
                ) : (
                  <span className="text-base font-black text-[#0D2348]">
                    {college.name?.charAt(0) || 'C'}
                  </span>
                )}
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2 flex-wrap">
                  <Link
                    href={`/college/${collegeSlug}`}
                    className="text-sm font-bold text-[#10284B] hover:underline underline-offset-2 truncate"
                  >
                    {college.name}
                  </Link>
                  <Link
                    href={`/college/${collegeSlug}`}
                    className="inline-flex items-center gap-1 text-xs font-bold text-slate-600 hover:text-[#0D2348] transition shrink-0"
                  >
                    <span>View College</span>
                    <ExternalLink size={11} />
                  </Link>
                </div>
                {locationText && (
                  <div className="flex items-center gap-1 text-[13px] text-slate-600 font-medium mt-0.5">
                    <MapPin size={12} className="text-slate-500 shrink-0" />
                    <span className="truncate">{locationText}</span>
                  </div>
                )}
              </div>
            </div>

            {/* Course Title */}
            <h1 className="sa-page-title break-words">
              {course.name}
            </h1>

            {/* Badges Strip: Level, Degree, Duration, Eligibility, Stream */}
            <div className="flex items-center gap-2 flex-wrap pt-1">
              {course.courseType && (
                <span className="px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wide bg-[#0D2348] text-white">
                  {course.courseType}
                </span>
              )}
              {course.degreeType && (
                <span className="px-3 py-1 rounded-full text-xs font-bold bg-slate-100 text-[#0D2348] border border-slate-200">
                  {course.degreeType}
                </span>
              )}
              {course.duration && (
                <span className="px-3 py-1 rounded-full text-xs font-bold bg-slate-100 text-slate-700 border border-slate-200">
                  {course.duration}
                </span>
              )}
              {course.eligibility && (
                <span className="px-3 py-1 rounded-full text-xs font-bold bg-slate-100 text-slate-700 border border-slate-200">
                  {course.eligibility}
                </span>
              )}
              {(course.mainCategory || course.stream) && (
                <span className="px-3 py-1 rounded-full text-xs font-bold bg-[#EBA51B]/15 text-[#916207] border border-[#EBA51B]/30">
                  {course.mainCategory || course.stream}
                </span>
              )}
            </div>
          </div>

          {/* Top Right CTAs */}
          <div className="flex items-center gap-2.5 shrink-0 self-start sm:self-auto flex-wrap">
            <button
              onClick={handleWhatsApp}
              className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl border border-[#25D366] bg-white hover:bg-emerald-50 text-[#128C7E] font-bold text-xs sm:text-sm transition cursor-pointer"
            >
              <MessageCircle size={15} className="text-[#25D366]" />
              <span>WhatsApp Enquiry</span>
            </button>

            <button
              onClick={onShareClick}
              className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 font-bold text-xs sm:text-sm shadow-2xs transition cursor-pointer"
            >
              <Share2 size={15} className="text-[#0D2348]" />
              <span>Share Course</span>
            </button>

            <button
              onClick={onEnquireClick}
              className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-[#EBA51B] hover:bg-[#d99516] active:bg-[#c48410] text-[#0D2348] font-black text-xs sm:text-sm shadow-xs hover:shadow-md transition cursor-pointer"
            >
              <span>Enquire Now</span>
              <span className="text-base font-bold">→</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
