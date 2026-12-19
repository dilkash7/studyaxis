'use client';
import React from 'react';
import Link from 'next/link';
import {
  GraduationCap,
  Stethoscope,
  Laptop,
  HeartPulse,
  Building2,
} from 'lucide-react';
import { CourseData, FeeData } from '@/lib/collegeTypes';

interface CourseListItemProps {
  course: CourseData;
  collegeSlug: string;
  fee?: FeeData | null;
  onEnquire: (courseName: string) => void;
}

export function CourseCategoryIcon({
  name = '',
  category = '',
  size = 20,
}: {
  name?: string;
  category?: string;
  size?: number;
}) {
  const lower = `${name} ${category}`.toLowerCase();
  if (lower.includes('mbbs') || lower.includes('medical') || lower.includes('medicine') || lower.includes('doctor')) {
    return <Stethoscope size={size} />;
  }
  if (lower.includes('bds') || lower.includes('dental')) {
    return <HeartPulse size={size} />;
  }
  if (lower.includes('tech') || lower.includes('eng') || lower.includes('cs') || lower.includes('computer') || lower.includes('ai') || lower.includes('machine')) {
    return <Laptop size={size} />;
  }
  if (lower.includes('nurs') || lower.includes('pharm') || lower.includes('health') || lower.includes('mlt')) {
    return <HeartPulse size={size} />;
  }
  if (lower.includes('mba') || lower.includes('bba') || lower.includes('manage') || lower.includes('commerce')) {
    return <Building2 size={size} />;
  }
  return <GraduationCap size={size} />;
}

function parsePositiveFeeNumber(raw: unknown): number | null {
  if (raw === null || raw === undefined || raw === '') return null;
  const clean = String(raw).replace(/[^0-9.]/g, '');
  if (!clean) return null;
  const num = Number(clean);
  if (!Number.isFinite(num) || num <= 0) return null;
  return num;
}

function getMatrixYear1AnnualAmount(fee?: FeeData | null): number | null {
  if (!fee?.feeMatrixComponents || fee.feeMatrixComponents.length === 0) return null;
  let total = 0;
  for (const comp of fee.feeMatrixComponents) {
    if (comp.active === false) continue;
    if (comp.frequency === 'one-time') continue;
    const year1 = comp.yearWiseAmounts?.find(y => y.year === 1)?.amount ?? comp.yearWiseAmounts?.[0]?.amount;
    const parsed = parsePositiveFeeNumber(year1 ?? comp.amount);
    if (parsed !== null) total += parsed;
  }
  return total > 0 ? total : null;
}

export function formatFeeDisplay(fee?: FeeData | null, course?: CourseData) {
  const annualCandidates: Array<unknown> = [
    fee?.yearWiseFees?.[0]?.amount,
    fee?.annualFee,
    course?.annualFee,
  ];

  for (const candidate of annualCandidates) {
    const num = parsePositiveFeeNumber(candidate);
    if (num !== null) {
      return {
        text: `₹${num.toLocaleString('en-IN')}`,
        isAvailable: true,
        isAnnual: true,
      };
    }
  }

  const matrixYear1 = getMatrixYear1AnnualAmount(fee);
  if (matrixYear1 !== null) {
    return {
      text: `₹${matrixYear1.toLocaleString('en-IN')}`,
      isAvailable: true,
      isAnnual: true,
    };
  }

  const totalCandidates: Array<unknown> = [fee?.totalFee, course?.totalFee];
  for (const candidate of totalCandidates) {
    const num = parsePositiveFeeNumber(candidate);
    if (num !== null) {
      return {
        text: `₹${num.toLocaleString('en-IN')}`,
        isAvailable: true,
        isAnnual: false,
      };
    }
  }

  return { text: 'Contact for Fees', isAvailable: false, isAnnual: false };
}

export default function CourseListItem({
  course,
  collegeSlug,
  fee,
  onEnquire,
}: CourseListItemProps) {
  const feeInfo = formatFeeDisplay(fee, course);
  const courseSlug = course.slug || course._id;
  const courseHref = `/college/${collegeSlug}/courses/${courseSlug}`;

  const tags = [
    course.courseType,
    course.duration,
    course.eligibility,
  ].filter((value): value is string => Boolean(value?.trim()));

  return (
    <div className="bg-white rounded-2xl border border-slate-200/90 p-4 sm:p-5 hover:border-[#EBA51B]/60 hover:shadow-md transition duration-200 flex flex-col sm:flex-row sm:items-center justify-between gap-4 group">
      {/* Left side: Icon + Title + Tags */}
      <div className="flex items-start sm:items-center gap-3.5 sm:gap-4 min-w-0 flex-1">
        <Link
          href={courseHref}
          className="w-11 h-11 sm:w-12 sm:h-12 rounded-2xl bg-[#EBA51B]/15 text-[#916207] flex items-center justify-center shrink-0 border border-[#EBA51B]/30 group-hover:bg-[#EBA51B]/25 transition cursor-pointer"
        >
          <CourseCategoryIcon name={course.name} category={course.mainCategory} size={22} />
        </Link>

        <div className="min-w-0 flex-1 space-y-1">
          <Link href={courseHref} className="block group/title">
            <h3 className="text-base sm:text-lg font-bold text-[#10284B] group-hover/title:text-[#916207] transition leading-snug line-clamp-1">
              {course.name}
            </h3>
          </Link>

          <p className="text-[13px] text-slate-600 font-medium truncate flex items-center gap-1.5 flex-wrap">
            {tags.map((t, idx) => (
              <React.Fragment key={idx}>
                {idx > 0 && <span className="text-slate-500">•</span>}
                <span>{t}</span>
              </React.Fragment>
            ))}
          </p>
        </div>
      </div>

      {/* Right side: Fee + Action Buttons (Matching Reference Screen 2) */}
      <div className="flex items-center justify-between sm:justify-end gap-3 sm:gap-4 shrink-0 pt-2 sm:pt-0 border-t sm:border-t-0 border-slate-100">
        <div className="text-left sm:text-right">
          <span className="text-xs uppercase font-bold text-slate-600 block">
            {feeInfo.isAvailable ? (feeInfo.isAnnual ? 'Annual Fee' : 'Total Fee') : 'Fee'}
          </span>
          <div className="text-base sm:text-lg font-extrabold text-[#10284B]">
            {feeInfo.text}
          </div>
        </div>

        <div className="flex items-center gap-2">
          <Link
            href={courseHref}
            className="px-3.5 py-2 rounded-xl border border-slate-200 hover:border-slate-300 bg-slate-50 hover:bg-slate-100 text-xs font-bold text-[#0D2348] transition whitespace-nowrap"
          >
            View Details
          </Link>
          <button
            onClick={() => onEnquire(course.name)}
            className="px-4 py-2 rounded-xl bg-[#EBA51B] hover:bg-[#d99516] active:bg-[#c48410] text-xs font-black text-[#0D2348] shadow-2xs hover:shadow-xs transition whitespace-nowrap cursor-pointer"
          >
            Enquire Now
          </button>
        </div>
      </div>
    </div>
  );
}
