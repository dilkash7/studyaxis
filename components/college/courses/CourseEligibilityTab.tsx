'use client';
import { Award } from 'lucide-react';
import { CourseData } from '@/lib/collegeTypes';

interface CourseEligibilityTabProps {
  course: CourseData;
  onEnquire: () => void;
}

export default function CourseEligibilityTab({
  course,
  onEnquire,
}: CourseEligibilityTabProps) {
  const hasPublishedCriteria = Boolean(
    course.eligibility || course.entranceExam || course.minCutoff
  );

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      <div className="lg:col-span-8">
        <div className="bg-white rounded-2xl p-6 sm:p-8 border border-slate-200/90 shadow-2xs space-y-5">
          <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
            <Award size={20} className="text-[#0D2348]" />
            <h2 className="text-xl font-black text-[#0D2348]">
              Eligibility &amp; Entrance Exams
            </h2>
          </div>

          {hasPublishedCriteria ? (
            <div className="space-y-4">
              {course.eligibility && (
                <div className="space-y-2">
                  <h3 className="text-xs font-black uppercase tracking-wider text-slate-600">
                    Eligibility
                  </h3>
                  <p className="p-4 bg-slate-50 rounded-xl border border-slate-200 text-[15px] sm:text-base text-slate-700 leading-relaxed">
                    {course.eligibility}
                  </p>
                </div>
              )}
              {course.entranceExam && (
                <div className="space-y-2">
                  <h3 className="text-xs font-black uppercase tracking-wider text-slate-600">
                    Entrance examination
                  </h3>
                  <p className="p-4 bg-slate-50 rounded-xl border border-slate-200 text-sm text-slate-700">
                    {course.entranceExam}
                  </p>
                </div>
              )}
              {course.minCutoff !== undefined && course.minCutoff !== null && course.minCutoff !== '' && (
                <div className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-700">
                  <span className="font-semibold text-[#0D2348]">Published cutoff:</span>
                  <span>{course.minCutoff}</span>
                </div>
              )}
            </div>
          ) : (
            <p className="rounded-xl border border-slate-200 bg-slate-50 p-4 text-sm text-slate-700">
              Eligibility requirements and entrance exam information have not been published for this course.
            </p>
          )}
        </div>
      </div>

      <aside className="lg:col-span-4">
        <div className="bg-[#0D2348] text-white rounded-2xl p-6 shadow-md space-y-4">
          <h3 className="text-base font-black text-white">
            Need eligibility information?
          </h3>
          <p className="text-sm text-slate-200 leading-relaxed">
            Send an enquiry about this course and ask for the institution&apos;s current requirements.
          </p>
          <button
            onClick={onEnquire}
            className="w-full py-3 rounded-xl bg-[#EBA51B] hover:bg-[#d99516] text-[#0D2348] font-black text-xs shadow-xs transition cursor-pointer"
          >
            Ask about eligibility
          </button>
        </div>
      </aside>
    </div>
  );
}
