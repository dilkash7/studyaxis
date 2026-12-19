'use client';
import React from 'react';
import {
  Clock,
  Award,
  Users,
  BookOpen,
  GraduationCap,
  Building2,
} from 'lucide-react';
import { CollegeData, CourseData } from '@/lib/collegeTypes';

interface CourseOverviewTabProps {
  course: CourseData;
  college: CollegeData;
  onEnquire: () => void;
  onViewFees?: () => void;
}

export default function CourseOverviewTab({
  course,
  college,
  onEnquire,
  onViewFees,
}: CourseOverviewTabProps) {
  const highlights = [
    ...(course.courseType ? [{ label: 'Programme Level', value: course.courseType, icon: GraduationCap }] : []),
    ...(course.degreeType ? [{ label: 'Degree Awarded', value: course.degreeType, icon: Award }] : []),
    ...(course.duration ? [{ label: 'Duration', value: course.duration, icon: Clock }] : []),
    ...(college.affiliation ? [{ label: 'Affiliation', value: college.affiliation, icon: Building2 }] : []),
    ...(course.seats ? [{ label: 'Approved Seats', value: `${course.seats} Seats`, icon: Users }] : []),
    ...(course.entranceExam ? [{ label: 'Entrance Requirement', value: course.entranceExam, icon: Award }] : []),
  ];

  return (
    <div className="space-y-8">
      {/* 2-Column Overview */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Column: Description & Course Highlights */}
        <div className="lg:col-span-8 space-y-6">
          {/* About Section */}
          <div className="bg-white rounded-2xl p-6 sm:p-8 border border-slate-200/90 shadow-2xs space-y-4">
            <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
              <BookOpen size={18} className="text-[#0D2348]" />
              <h2 className="text-xl font-bold text-[#10284B]">
                About {course.name}
              </h2>
            </div>

            <div className="text-[15px] sm:text-base text-slate-700 leading-relaxed space-y-3">
              {course.description ? (
                <p>{course.description}</p>
              ) : (
                <p>Course overview has not been published by the institution.</p>
              )}

              {course.specialization && (
                <div className="p-4 bg-slate-50 rounded-xl border border-slate-200 mt-4">
                  <h4 className="text-sm font-bold text-[#0D2348] uppercase tracking-wide mb-1">
                    Specialization Focus
                  </h4>
                  <p className="text-sm text-slate-700">
                    Listed specialization: <strong>{course.specialization}</strong>
                  </p>
                </div>
              )}
            </div>

            {onViewFees && (
              <div className="pt-4 border-t border-slate-100">
                <button
                  onClick={onViewFees}
                  className="w-full sm:w-auto flex items-center justify-center gap-2 py-3 px-6 rounded-xl bg-[#EBA51B] hover:bg-[#d99516] active:bg-[#c48410] text-[#0D2348] font-black text-xs sm:text-sm shadow-xs transition cursor-pointer"
                >
                  <span>View Fee Structure</span>
                  <span className="text-base font-bold">↓</span>
                </button>
              </div>
            )}
          </div>

          <div className="bg-[#0D2348] rounded-2xl p-6 sm:p-8 text-white shadow-md flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <span className="text-[10px] font-bold uppercase tracking-wider text-[#EBA51B]">
                StudyAxis
              </span>
              <h3 className="text-lg font-black mt-1">
                Questions about {course.name}?
              </h3>
              <p className="text-sm text-slate-200 mt-1 max-w-xl leading-relaxed">
                Contact our team for help finding the institution&apos;s published course and admission information.
              </p>
            </div>

            <button
              onClick={onEnquire}
              className="py-2.5 px-5 rounded-xl bg-[#EBA51B] hover:bg-[#d99516] active:bg-[#c48410] text-[#0D2348] font-black text-xs shrink-0 shadow-xs transition cursor-pointer"
            >
              Ask a Question →
            </button>
          </div>
        </div>

        {/* Right Column: Programme Details Grid */}
        <div className="lg:col-span-4 space-y-6">
          <div className="bg-white rounded-2xl p-6 border border-slate-200/90 shadow-2xs space-y-4">
            <h3 className="text-sm font-black text-[#0D2348] uppercase tracking-wide border-b border-slate-100 pb-3">
              Programme Details
            </h3>

            <div className="space-y-3.5">
              {highlights.map((h, idx) => {
                const Icon = h.icon;
                return (
                  <div key={idx} className="flex items-start gap-3">
                    <div className="w-8 h-8 rounded-lg bg-slate-100 text-[#0D2348] flex items-center justify-center shrink-0">
                      <Icon size={16} />
                    </div>
                    <div className="min-w-0 flex-1">
                      <span className="text-xs uppercase font-bold text-slate-600 block">
                        {h.label}
                      </span>
                      <span className="text-sm font-bold text-slate-800 break-words">
                        {h.value}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Institution Contact Card */}
          <div className="bg-white rounded-2xl p-6 border border-slate-200/90 shadow-2xs space-y-3 text-xs">
            <h4 className="font-black text-[#0D2348] uppercase tracking-wide">
              Offering Institution
            </h4>
            <div className="p-3 bg-slate-50 rounded-xl border border-slate-200">
              <p className="font-bold text-[#0D2348]">{college.name}</p>
              <p className="text-[13px] text-slate-600 mt-0.5">{[college.city, college.state].filter(Boolean).join(', ')}</p>
            </div>
            {(college.phoneNumber || college.email || college.website) && (
              <div className="space-y-1 text-slate-600 text-[13px]">
                {college.phoneNumber && <p>{college.phoneNumber}</p>}
                {college.email && <p>{college.email}</p>}
                {college.website && <p className="break-all">{college.website}</p>}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
