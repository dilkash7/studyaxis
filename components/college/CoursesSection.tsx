'use client';
import React, { useState, useMemo } from 'react';
import Link from 'next/link';
import { ArrowRight, Search, Clock, X, GraduationCap } from 'lucide-react';
import { CollegeData, CourseData, FeeData } from '@/lib/collegeTypes';
import { formatFeeDisplay } from './courses/CourseListItem';
import {
  CourseLevelFilter,
  clampInitialCoursesCount,
  matchesCourseLevel,
  matchesCourseSearch,
  resolveCourseLevel,
  sortCollegeCourses,
} from '@/lib/courseDiscovery';

interface CoursesSectionProps {
  college: CollegeData;
  courses: CourseData[];
  fees: FeeData[];
  title?: string;
  subtitle?: string;
  initialCoursesCount?: number;
  onEnquireCourse?: (courseName: string) => void;
}

export default function CoursesSection({
  college,
  courses,
  fees,
  title = 'Courses & Programmes',
  subtitle = 'Explore available courses, duration and annual fees.',
  initialCoursesCount = 5,
}: CoursesSectionProps) {
  const [selectedLevel, setSelectedLevel] = useState<CourseLevelFilter>('ALL');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const collegeSlug = college.slug || college._id;
  const maxInitial = clampInitialCoursesCount(initialCoursesCount);

  const feeMap = useMemo(() => {
    const map = new Map<string, FeeData>();
    fees.forEach((f) => {
      if (f.courseId) map.set(String(f.courseId), f);
      if (f.courseName) map.set(f.courseName.toLowerCase().trim(), f);
    });
    return map;
  }, [fees]);

  const sortedCourses = useMemo(() => sortCollegeCourses(courses), [courses]);

  // Dynamic level counts from actual active courses
  const levelCounts = useMemo(() => {
    let ug = 0;
    let pg = 0;
    let diploma = 0;
    sortedCourses.forEach((c) => {
      const lvl = resolveCourseLevel(c).toLowerCase();
      if (lvl === 'ug') ug += 1;
      else if (lvl === 'pg') pg += 1;
      else if (lvl === 'diploma') diploma += 1;
    });
    return {
      ALL: sortedCourses.length,
      UG: ug,
      PG: pg,
      Diploma: diploma,
    };
  }, [sortedCourses]);

  const levelFilters: Array<{ value: CourseLevelFilter; label: string; count: number }> = [
    { value: 'ALL', label: 'All', count: levelCounts.ALL },
    { value: 'UG', label: 'UG', count: levelCounts.UG },
    { value: 'PG', label: 'PG', count: levelCounts.PG },
    { value: 'Diploma', label: 'Diploma', count: levelCounts.Diploma },
  ];

  const filteredCourses = useMemo(() => {
    return sortedCourses.filter((c) => {
      if (!matchesCourseLevel(c, selectedLevel)) return false;
      if (!matchesCourseSearch(c, searchQuery)) return false;
      return true;
    });
  }, [sortedCourses, selectedLevel, searchQuery]);

  if (!courses || courses.length === 0) return null;

  const visibleCourses = filteredCourses;
  const totalMatching = filteredCourses.length;
  const showingEnd = Math.min(maxInitial, visibleCourses.length);
  const hasActiveFilter = selectedLevel !== 'ALL' || searchQuery.trim().length > 0;

  return (
    <section id="courses" className="scroll-mt-28 sm:scroll-mt-32 space-y-4">
      {/* Header: Title + Active Count + Supporting Text */}
      {/* A. SECTION HEADER: Heading on Left, Search on Right (Same Row on Desktop) */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3.5">
        <div>
          <h2 className="sa-section-title">
            {title}{' '}
            <span className="text-slate-600 font-semibold text-base sm:text-lg">
              ({courses.length})
            </span>
          </h2>
          <p className="text-sm sm:text-[15px] text-slate-600 leading-relaxed mt-1">{subtitle}</p>
        </div>

        {/* Search + Compact Level & Stream Filters */}
        <div className="relative w-full md:w-[380px] lg:w-[440px] shrink-0">
          <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
            <Search size={15} />
          </div>
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search courses by name or degree..."
            aria-label="Search courses by name or degree"
            className="w-full pl-9 pr-9 py-2 bg-white border border-slate-200 rounded-lg text-base sm:text-sm text-slate-800 placeholder-slate-500 focus:outline-hidden focus:ring-2 focus:ring-[#0B2348]/15 focus:border-[#0B2348] transition"
          />
          {searchQuery && (
            <button
              onClick={() => setSearchQuery('')}
              className="absolute inset-y-0 right-0 pr-3 flex items-center text-slate-400 hover:text-slate-600 cursor-pointer"
              aria-label="Clear search"
            >
              <X size={14} />
            </button>
          )}
        </div>
      </div>

      {/* B. COUNT-BASED FILTERS: All (N) | UG (N) | PG (N) | Diploma (N) */}
      <div
        className="flex items-center gap-2 overflow-x-auto scrollbar-hide pb-0.5"
        role="group"
        aria-label="Filter by degree level"
      >
        {levelFilters.map((filter) => {
          const isActive = selectedLevel === filter.value;
          return (
            <button
              key={filter.value}
              type="button"
              onClick={() => setSelectedLevel(filter.value)}
              className={`px-3.5 py-1.5 rounded-lg text-[13px] font-semibold transition cursor-pointer whitespace-nowrap border shrink-0 ${isActive
                ? 'bg-[#0B2348] text-white border-[#0B2348]'
                : 'bg-slate-50 text-[#0B2348] border-slate-200 hover:bg-slate-100'
                }`}
            >
              {filter.label} ({filter.count})
            </button>
          );
        })}
      </div>

      {/* C & D. COURSE LISTING: 5-Column Structured Table on Desktop, Compact Stack on Mobile */}
      {/* Line-by-Line Course Listing */}
      {visibleCourses.length === 0 ? (
        <div className="py-8 px-4 text-center bg-white rounded-lg border border-slate-200/90 space-y-2">
          <p className="text-xs sm:text-sm font-medium text-slate-600">
            No programmes match your current search or filter.
          </p>
          {hasActiveFilter && (
            <button
              type="button"
              onClick={() => {
                setSelectedLevel('ALL');
                setSearchQuery('');
              }}
              className="text-xs font-semibold text-[#0B2348] hover:text-[#EBA51B] underline cursor-pointer"
            >
              Reset filters
            </button>
          )}
        </div>
      ) : (
        <div className="bg-white border border-slate-200/90 rounded-lg overflow-hidden">
          {/* Desktop 5-Column Table Header */}
          <div className="hidden md:flex items-center bg-slate-50/95 border-b border-slate-200/80 px-4 h-10 text-xs font-bold uppercase tracking-wide text-slate-600">
            <div className="w-[36%] pr-3">Course / Programme</div>
            <div className="w-[10%] px-2">Level</div>
            <div className="w-[13%] px-2">Duration</div>
            <div className="w-[21%] px-2">Stream</div>
            <div className="w-[20%] pl-2 text-right pr-6">Annual Fee</div>
          </div>

          {/* Rows */}
          <div
            className="divide-y divide-slate-200/80 overflow-y-auto overscroll-contain pr-1 [scrollbar-color:#CBD5E1_transparent] [scrollbar-width:thin]"
            style={{ maxHeight: `${Math.max(300, maxInitial * 68)}px` }}
          >
            {visibleCourses.map((course) => {
              const fee =
                feeMap.get(String(course._id)) ||
                feeMap.get(course.name?.toLowerCase().trim());
              const feeInfo = formatFeeDisplay(fee, course);
              const courseSlug = course.slug || course._id;
              const courseUrl = `/college/${collegeSlug}/courses/${courseSlug}`;
              const levelLabel = resolveCourseLevel(course);
              const streamLabel = (course.mainCategory || course.stream || '').trim();

              return (
                <Link
                  key={course._id}
                  href={courseUrl}
                  className="group block hover:bg-slate-50/90 active:bg-slate-100/70 transition-colors"
                >
                  {/* Desktop 5-Column Row */}
                  <div className="hidden md:flex items-center px-4 py-3 min-h-[52px]">
                    {/* Col 1: Course / Programme (36%) */}
                    <div className="w-[36%] pr-3 flex items-center gap-2.5 min-w-0">
                      <GraduationCap
                        size={16}
                        className="text-[#EBA51B] shrink-0"
                        aria-hidden="true"
                      />
                      <span className="text-sm font-semibold text-[#0B2348] group-hover:text-[#76500A] transition-colors leading-snug break-words">
                        {course.name}
                      </span>
                    </div>

                    {/* Right: Duration | Annual Fee | Arrow */}
                    {/* Col 2: Level (10%) */}
                    <div className="w-[10%] px-2 shrink-0">
                      <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-bold bg-[#0B2348]/8 text-[#0B2348]">
                        {levelLabel}
                      </span>
                    </div>

                    {/* Col 3: Duration (13%) */}
                    <div className="w-[13%] px-2 text-[13px] font-medium text-slate-700 flex items-center gap-1.5 min-w-0">
                      {course.duration ? (
                        <>
                          <Clock size={13} className="text-slate-400 shrink-0" />
                          <span className="truncate">{course.duration}</span>
                        </>
                      ) : (
                        <span className="text-slate-500">—</span>
                      )}
                    </div>

                    {/* Col 4: Stream (21%) */}
                    <div className="w-[21%] px-2 text-[13px] font-medium text-slate-700 min-w-0">
                      <span className="line-clamp-2 leading-snug">
                        {streamLabel || '—'}
                      </span>
                    </div>

                    {/* Col 5: Annual Fee + Far-right Arrow (20%) */}
                    <div className="w-[20%] pl-2 flex items-center justify-end gap-2.5 shrink-0">
                      <div className="text-right text-sm whitespace-nowrap">
                        {feeInfo.isAvailable ? (
                          <span className="font-bold text-[#0B2348]">
                            {feeInfo.text}
                            {feeInfo.isAnnual && (
                              <span className="text-xs font-medium text-slate-600">
                                {' '}
                                / year
                              </span>
                            )}
                          </span>
                        ) : (
                          <span className="font-semibold text-slate-600">
                            Contact for Fees
                          </span>
                        )}
                      </div>
                      <ArrowRight
                        size={15}
                        aria-hidden="true"
                        className="text-slate-400 group-hover:text-[#0B2348] group-hover:translate-x-0.5 transition-all shrink-0"
                      />
                    </div>
                  </div>

                  {/* Mobile Compact Row (< md) */}
                  <div className="flex md:hidden flex-col gap-2 px-3.5 py-3">
                    <div className="flex items-start gap-2">
                      <GraduationCap
                        size={15}
                        className="text-[#EBA51B] shrink-0 mt-0.5"
                        aria-hidden="true"
                      />
                      <span className="text-sm font-bold text-[#0B2348] leading-snug break-words flex-1">
                        {course.name}
                      </span>
                    </div>

                    <div className="flex items-center flex-wrap gap-2 pl-5 text-[13px] text-slate-700">
                      <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-bold bg-[#0B2348]/8 text-[#0B2348]">
                        {levelLabel}
                      </span>
                      {course.duration && (
                        <span className="inline-flex items-center gap-1 font-medium">
                          <Clock size={12} className="text-slate-500 shrink-0" />
                          {course.duration}
                        </span>
                      )}
                      {streamLabel && (
                        <span className="text-slate-600 truncate max-w-[180px]">
                          · {streamLabel}
                        </span>
                      )}
                    </div>

                    <div className="flex items-center justify-between pl-5 pt-1 border-t border-slate-100">
                      <div className="text-sm">
                        {feeInfo.isAvailable ? (
                          <span className="font-bold text-[#0B2348]">
                            {feeInfo.text}
                            {feeInfo.isAnnual && (
                              <span className="text-xs font-medium text-slate-600">
                                {' '}
                                / year
                              </span>
                            )}
                          </span>
                        ) : (
                          <span className="font-semibold text-slate-600">
                            Contact for Fees
                          </span>
                        )}
                      </div>
                      <ArrowRight size={15} className="text-slate-400 shrink-0" />
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>
        </div>
      )}

      {/* G. BOTTOM BAR: Showing 1-5 of Total & View All Programmes -> */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-0.5">
        <p className="text-[13px] font-medium text-slate-600">
          {totalMatching === 0
            ? 'Showing 0 of 0 programmes'
            : `Showing ${showingEnd} visible of ${totalMatching}${totalMatching !== courses.length ? ` (filtered from ${courses.length})` : ''
            }`}
        </p>

        <Link
          href={`/college/${collegeSlug}/courses`}
          className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-lg bg-[#0B2348] hover:bg-[#071832] text-white text-xs sm:text-sm font-semibold transition self-stretch sm:self-auto"
        >
          <span>View All Programmes</span>
          <ArrowRight size={15} />
        </Link>
      </div>
    </section>
  );
}
