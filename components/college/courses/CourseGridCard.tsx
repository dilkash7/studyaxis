'use client';
import React from 'react';
import Link from 'next/link';
import { ChevronRight } from 'lucide-react';
import { CourseData, FeeData } from '@/lib/collegeTypes';
import { CourseCategoryIcon, formatFeeDisplay } from './CourseListItem';

interface CourseGridCardProps {
  course: CourseData;
  collegeSlug: string;
  fee?: FeeData | null;
  onEnquire: (courseName: string) => void;
}

export default function CourseGridCard({
  course,
  collegeSlug,
  fee,
  onEnquire,
}: CourseGridCardProps) {
  const feeInfo = formatFeeDisplay(fee, course);
  const courseSlug = course.slug || course._id;
  const courseHref = `/college/${collegeSlug}/courses/${courseSlug}`;

  return (
    <div className="bg-white rounded-2xl border border-slate-200/90 p-5 hover:border-[#EBA51B]/60 hover:shadow-md transition duration-200 flex flex-col justify-between">
      <div>
        {/* Top: Icon + Level Badge */}
        <div className="flex items-center justify-between mb-3">
          <div className="w-11 h-11 rounded-xl bg-[#EBA51B]/15 text-[#916207] flex items-center justify-center shrink-0 border border-[#EBA51B]/30">
            <CourseCategoryIcon name={course.name} category={course.mainCategory} size={20} />
          </div>
          {course.courseType && (
            <span className="px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider bg-slate-100 text-slate-700 border border-slate-200">
              {course.courseType}
            </span>
          )}
        </div>

        {/* Title */}
        <Link href={courseHref} className="block group mb-1">
          <h3 className="text-lg font-bold text-[#10284B] group-hover:text-[#916207] transition leading-snug line-clamp-2">
            {course.name}
          </h3>
        </Link>

        {(course.specialization || course.degreeType) && (
          <p className="text-[13px] text-slate-600 font-medium mb-3 line-clamp-1">
            {[course.degreeType, course.specialization].filter(Boolean).join(' • ')}
          </p>
        )}

        {/* Duration & Eligibility Box */}
        {(course.duration || course.eligibility) && (
          <div className={`grid ${course.duration && course.eligibility ? 'grid-cols-2' : 'grid-cols-1'} gap-2 py-2 px-3 border border-slate-100 bg-slate-50/70 rounded-xl my-3 text-xs`}>
            {course.duration && (
              <div>
                <span className="block text-xs uppercase font-bold text-slate-600">Duration</span>
                <span className="font-bold text-slate-800">{course.duration}</span>
              </div>
            )}
            {course.eligibility && (
              <div>
                <span className="block text-xs uppercase font-bold text-slate-600">Eligibility</span>
                <span className="font-bold text-slate-800 truncate block">{course.eligibility}</span>
              </div>
            )}
          </div>
        )}

        {/* Fee Line */}
        <div className="flex items-baseline justify-between mb-4">
          <div>
            <span className="text-xs uppercase font-bold text-slate-600 block">
              {feeInfo.isAnnual ? 'Annual Fee' : 'Course Fee'}
            </span>
            {feeInfo.isAvailable ? (
              <span className="text-sm font-black text-[#0D2348]">
                {feeInfo.text}{' '}
                {feeInfo.isAnnual && (
                  <span className="text-[11px] font-normal text-slate-500">/ yr</span>
                )}
              </span>
            ) : (
              <span className="text-xs font-bold text-slate-600">
                {feeInfo.text}
              </span>
            )}
          </div>

          <Link
            href={courseHref}
            className="text-[11px] font-bold text-[#0D2348] hover:text-[#EBA51B] underline underline-offset-2 transition"
          >
            Details →
          </Link>
        </div>
      </div>

      {/* Enquire Button */}
      <button
        onClick={() => onEnquire(course.name)}
        className="w-full py-2.5 px-4 rounded-xl bg-[#EBA51B] hover:bg-[#d99516] active:bg-[#c48410] text-[#0D2348] font-black text-xs shadow-xs hover:shadow-md transition cursor-pointer flex items-center justify-center gap-1.5"
      >
        <span>Enquire Now</span>
        <ChevronRight size={14} />
      </button>
    </div>
  );
}
