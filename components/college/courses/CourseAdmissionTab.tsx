'use client';
import { ClipboardCheck, ChevronRight } from 'lucide-react';
import {
  AdmissionStepData,
  CollegeData,
  CourseData,
} from '@/lib/collegeTypes';

interface CourseAdmissionTabProps {
  course: CourseData;
  college: CollegeData;
  admissionSteps?: AdmissionStepData[];
  onEnquire: () => void;
}

export default function CourseAdmissionTab({
  course,
  college,
  admissionSteps = [],
  onEnquire,
}: CourseAdmissionTabProps) {
  const steps = admissionSteps
    .filter((step) => Boolean(step.title?.trim() && step.description?.trim()))
    .sort((a, b) => (a.stepNumber || 0) - (b.stepNumber || 0));

  return (
    <div className="space-y-8">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-8">
          <div className="bg-white rounded-2xl p-6 sm:p-8 border border-slate-200/90 shadow-2xs space-y-6">
            <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
              <ClipboardCheck size={20} className="text-[#0D2348]" />
              <h2 className="text-xl font-black text-[#0D2348]">
                Admission Process
              </h2>
            </div>

            {steps.length > 0 ? (
              <div className="space-y-4">
                {steps.map((step, index) => (
                  <div
                    key={step._id || `${step.stepNumber || index}-${step.title}`}
                    className="flex items-start gap-4 p-4 rounded-xl bg-slate-50 border border-slate-200"
                  >
                    <div className="w-9 h-9 rounded-xl bg-[#0D2348] text-[#EBA51B] font-black text-xs flex items-center justify-center shrink-0">
                      {step.stepNumber || index + 1}
                    </div>
                    <div>
                      <h3 className="text-base font-bold text-[#10284B]">{step.title}</h3>
                      <p className="text-sm text-slate-700 mt-1 leading-relaxed">
                        {step.description}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="rounded-xl border border-slate-200 bg-slate-50 p-4 text-sm text-slate-700">
                Admission instructions for this institution have not been published.
              </p>
            )}
          </div>
        </div>

        <aside className="lg:col-span-4">
          <div className="bg-white rounded-2xl p-6 border border-slate-200/90 shadow-2xs space-y-4">
            <h3 className="text-sm font-black text-[#0D2348] uppercase tracking-wide border-b border-slate-100 pb-2">
              Ask about admissions
            </h3>
            <p className="text-sm text-slate-700 leading-relaxed">
              Ask our team about {course.name} at {college.name}. We will help you locate the latest information available.
            </p>
            <button
              onClick={onEnquire}
              className="w-full py-3 px-4 rounded-xl bg-[#EBA51B] hover:bg-[#d99516] active:bg-[#c48410] text-[#0D2348] font-black text-xs shadow-xs transition cursor-pointer flex items-center justify-center gap-2"
            >
              <span>Ask about this course</span>
              <ChevronRight size={14} />
            </button>
          </div>
        </aside>
      </div>
    </div>
  );
}
