'use client';
import React, { useState, useEffect, useMemo, useCallback } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import axios from 'axios';
import {
  Search,
  LayoutList,
  LayoutGrid,
  ArrowLeft,
  ChevronRight,
  ShieldCheck,
  MapPin,
  GraduationCap,
  Building2,
  SlidersHorizontal,
  X,
} from 'lucide-react';
import Navbar from '@/components/frontend/Navbar';
import Footer from '@/components/frontend/Footer';
import Loader from '@/components/ui/Loader';
import CollegeEnquiryModal from '@/components/college/CollegeEnquiryModal';
import { CollegeData, CourseData, FeeData } from '@/lib/collegeTypes';
import CourseListItem from './CourseListItem';
import CourseGridCard from './CourseGridCard';
import CoursePagination from './CoursePagination';
import CourseFilterSidebar, { FilterItemCount } from './CourseFilterSidebar';
import { resolveCourseLevel } from '@/lib/courseDiscovery';

interface CourseListingPageProps {
  college: CollegeData;
}

export default function CourseListingPage({ college }: CourseListingPageProps) {
  const [courses, setCourses] = useState<CourseData[]>([]);
  const [allCollegeCourses, setAllCollegeCourses] = useState<CourseData[]>([]);
  const [fees, setFees] = useState<FeeData[]>([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalCourses, setTotalCourses] = useState(0);

  // Filters & Controls
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedLevel, setSelectedLevel] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('');
  const [selectedDuration, setSelectedDuration] = useState('');
  const [selectedFeeRange, setSelectedFeeRange] = useState('');
  const [sortOption, setSortOption] = useState('popular');
  const [viewMode, setViewMode] = useState<'list' | 'grid'>('list');
  const [isMobileFilterOpen, setIsMobileFilterOpen] = useState(false);

  // Enquiry modal
  const [isEnquiryModalOpen, setIsEnquiryModalOpen] = useState(false);
  const [selectedCourseForEnquiry, setSelectedCourseForEnquiry] = useState('');

  // Initial fetch: Load all courses to compute multi-faceted filter counts & fees
  useEffect(() => {
    if (!college?._id) return;

    Promise.all([
      axios.get(`/api/courses?collegeId=${college._id}&limit=500`).catch(() => ({ data: [] })),
      axios.get(`/api/fees?collegeId=${college._id}&limit=500`).catch(() => ({ data: [] })),
    ]).then(([coursesRes, feesRes]) => {
      const all: CourseData[] = Array.isArray(coursesRes.data)
        ? coursesRes.data
        : coursesRes.data?.courses || [];
      setAllCollegeCourses(all);

      const allFees: FeeData[] = Array.isArray(feesRes.data) ? feesRes.data : [];
      setFees(allFees);
    });
  }, [college?._id]);

  // Compute filter item counts from all courses
  const { levelCounts, categoryCounts, durationCounts, feeRangeCounts } = useMemo(() => {
    const levelsMap = new Map<string, number>();
    const catsMap = new Map<string, number>();
    const durMap = new Map<string, number>();
    const feeRangeMap = new Map<string, number>([
      ['below-100k', 0],
      ['100k-200k', 0],
      ['200k-500k', 0],
      ['above-500k', 0],
    ]);

    allCollegeCourses.forEach(c => {
      // Level
      const lvl = resolveCourseLevel(c).toUpperCase();
      levelsMap.set(lvl, (levelsMap.get(lvl) || 0) + 1);

      // Category
      const cat = (c.mainCategory || c.stream || 'Other').trim();
      catsMap.set(cat, (catsMap.get(cat) || 0) + 1);

      // Duration
      if (c.duration?.trim()) {
        const dur = c.duration.trim();
        durMap.set(dur, (durMap.get(dur) || 0) + 1);
      }

      // Fee Range
      const cleanFee = Number(String(c.annualFee || c.totalFee || '0').replace(/[^0-9.]/g, ''));
      if (cleanFee > 0 && cleanFee < 100000) feeRangeMap.set('below-100k', (feeRangeMap.get('below-100k') || 0) + 1);
      else if (cleanFee >= 100000 && cleanFee <= 200000) feeRangeMap.set('100k-200k', (feeRangeMap.get('100k-200k') || 0) + 1);
      else if (cleanFee > 200000 && cleanFee <= 500000) feeRangeMap.set('200k-500k', (feeRangeMap.get('200k-500k') || 0) + 1);
      else if (cleanFee > 500000) feeRangeMap.set('above-500k', (feeRangeMap.get('above-500k') || 0) + 1);
    });

    const standardLevels = [
      { id: 'UG', label: 'Undergraduate (UG)', count: levelsMap.get('UG') || 0 },
      { id: 'PG', label: 'Postgraduate (PG)', count: levelsMap.get('PG') || 0 },
      { id: 'Diploma', label: 'Diploma', count: levelsMap.get('DIPLOMA') || 0 },
      { id: 'Doctoral', label: 'Doctoral', count: levelsMap.get('DOCTORAL') || 0 },
    ];

    const sortedCats: FilterItemCount[] = Array.from(catsMap.entries())
      .map(([cat, count]) => ({ id: cat, label: cat, count }))
      .sort((a, b) => b.count - a.count);

    const sortedDurs: FilterItemCount[] = Array.from(durMap.entries())
      .map(([dur, count]) => ({ id: dur, label: dur, count }))
      .sort((a, b) => b.count - a.count);

    const standardRanges: FilterItemCount[] = [
      { id: 'below-100k', label: 'Below ₹1,00,000', count: feeRangeMap.get('below-100k') || 0 },
      { id: '100k-200k', label: '₹1,00,000 - ₹2,00,000', count: feeRangeMap.get('100k-200k') || 0 },
      { id: '200k-500k', label: '₹2,00,000 - ₹5,00,000', count: feeRangeMap.get('200k-500k') || 0 },
      { id: 'above-500k', label: 'Above ₹5,00,000', count: feeRangeMap.get('above-500k') || 0 },
    ];

    return {
      levelCounts: standardLevels,
      categoryCounts: sortedCats,
      durationCounts: sortedDurs,
      feeRangeCounts: standardRanges,
    };
  }, [allCollegeCourses]);

  // Client-side filtering & pagination (guarantees instantaneous responsive filtering)
  const filteredAndSortedCourses = useMemo(() => {
    let result = [...allCollegeCourses];

    // Search filter
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase().trim();
      result = result.filter(
        c =>
          c.name.toLowerCase().includes(q) ||
          (c.specialization && c.specialization.toLowerCase().includes(q)) ||
          (c.degreeType && c.degreeType.toLowerCase().includes(q)) ||
          (c.mainCategory && c.mainCategory.toLowerCase().includes(q))
      );
    }

    // Level filter
    if (selectedLevel) {
      result = result.filter(c => resolveCourseLevel(c).toUpperCase() === selectedLevel.toUpperCase());
    }

    // Category filter
    if (selectedCategory) {
      result = result.filter(c => {
        const cat = (c.mainCategory || c.stream || '').trim().toLowerCase();
        return cat === selectedCategory.toLowerCase();
      });
    }

    // Duration filter
    if (selectedDuration) {
      result = result.filter(c => (c.duration || '').toLowerCase().includes(selectedDuration.toLowerCase()));
    }

    // Fee range filter
    if (selectedFeeRange) {
      result = result.filter(c => {
        const cleanFee = Number(String(c.annualFee || c.totalFee || '0').replace(/[^0-9.]/g, ''));
        if (selectedFeeRange === 'below-100k') return cleanFee > 0 && cleanFee < 100000;
        if (selectedFeeRange === '100k-200k') return cleanFee >= 100000 && cleanFee <= 200000;
        if (selectedFeeRange === '200k-500k') return cleanFee > 200000 && cleanFee <= 500000;
        if (selectedFeeRange === 'above-500k') return cleanFee > 500000;
        return true;
      });
    }

    // Sort
    if (sortOption === 'name-asc') {
      result.sort((a, b) => a.name.localeCompare(b.name));
    } else if (sortOption === 'fee-asc') {
      result.sort((a, b) => {
        const feeA = Number(String(a.annualFee || '0').replace(/[^0-9.]/g, '')) || 999999999;
        const feeB = Number(String(b.annualFee || '0').replace(/[^0-9.]/g, '')) || 999999999;
        return feeA - feeB;
      });
    } else if (sortOption === 'fee-desc') {
      result.sort((a, b) => {
        const feeA = Number(String(a.annualFee || '0').replace(/[^0-9.]/g, '')) || 0;
        const feeB = Number(String(b.annualFee || '0').replace(/[^0-9.]/g, '')) || 0;
        return feeB - feeA;
      });
    } else {
      // Default: Popular / Featured first
      result.sort((a, b) => (b.featured ? 1 : 0) - (a.featured ? 1 : 0));
    }

    return result;
  }, [allCollegeCourses, searchQuery, selectedLevel, selectedCategory, selectedDuration, selectedFeeRange, sortOption]);

  // Paginated slice: default 10 per page
  const PAGE_SIZE = 10;
  const paginatedCourses = useMemo(() => {
    const start = (page - 1) * PAGE_SIZE;
    return filteredAndSortedCourses.slice(start, start + PAGE_SIZE);
  }, [filteredAndSortedCourses, page]);

  useEffect(() => {
    setTotalCourses(filteredAndSortedCourses.length);
    setTotalPages(Math.max(1, Math.ceil(filteredAndSortedCourses.length / PAGE_SIZE)));
    setLoading(false);
  }, [filteredAndSortedCourses]);

  // Fee map for rapid O(1) resolution
  const feeMap = useMemo(() => {
    const map = new Map<string, FeeData>();
    fees.forEach(f => {
      if (f.courseId) map.set(String(f.courseId), f);
      if (f.courseName) map.set(f.courseName.toLowerCase().trim(), f);
    });
    return map;
  }, [fees]);

  const handleOpenEnquiry = (courseName?: string) => {
    setSelectedCourseForEnquiry(courseName || '');
    setIsEnquiryModalOpen(true);
  };

  const handleResetFilters = () => {
    setSelectedLevel('');
    setSelectedCategory('');
    setSelectedDuration('');
    setSelectedFeeRange('');
    setSearchQuery('');
    setPage(1);
  };

  const collegeSlug = college.slug || college._id;

  const hasActiveFilters = Boolean(
    selectedLevel || selectedCategory || selectedDuration || selectedFeeRange || searchQuery
  );

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 selection:bg-[#EBA51B]/20 selection:text-[#0D2348]">
      <Navbar />

      {/* ── BREADCRUMBS ── */}
      <nav aria-label="Breadcrumb" className="bg-white border-b border-slate-200/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-2.5">
          <ol className="flex items-center gap-1.5 text-[13px] text-slate-600 flex-wrap">
            <li>
              <Link href="/" className="hover:text-[#0D2348] transition">
                Home
              </Link>
            </li>
            <ChevronRight size={12} className="text-slate-300" />
            <li>
              <Link
                href={college.type === 'india' ? '/india' : '/abroad'}
                className="hover:text-[#0D2348] transition"
              >
                Colleges
              </Link>
            </li>
            <ChevronRight size={12} className="text-slate-300" />
            <li>
              <Link href={`/college/${collegeSlug}`} className="hover:text-[#0D2348] transition truncate max-w-[200px] sm:max-w-none">
                {college.name}
              </Link>
            </li>
            <ChevronRight size={12} className="text-slate-300" />
            <li className="font-bold text-slate-800">Courses & Fees</li>
          </ol>
        </div>
      </nav>

      {/* ── PAGE HEADER ── */}
      <header className="bg-white border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="flex items-center gap-3.5">
              <div className="w-11 h-11 rounded-2xl bg-[#0D2348]/10 text-[#0D2348] flex items-center justify-center shrink-0">
                <GraduationCap size={24} />
              </div>
              <div>
                <h1 className="sa-page-title">
                  Courses & Fees
                </h1>
                <p className="text-sm sm:text-[15px] text-slate-600 mt-1 leading-relaxed">
                  Explore all {allCollegeCourses.length || totalCourses} programmes, filter by level, stream, duration and fees.
                </p>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <Link
                href={`/college/${collegeSlug}`}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-sm font-bold border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 transition"
              >
                <ArrowLeft size={14} />
                <span>College Profile</span>
              </Link>

              <button
                onClick={() => handleOpenEnquiry()}
                className="inline-flex items-center gap-1 px-5 py-2.5 rounded-xl text-sm font-bold bg-[#EBA51B] hover:bg-[#d99516] text-[#0D2348] shadow-xs transition cursor-pointer"
              >
                <span>Enquire Now</span>
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* ── MAIN CONTENT WITH 2-COLUMN DESKTOP LAYOUT (Screen 2) ── */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex flex-col lg:flex-row items-start gap-8">

          {/* Left Sidebar Filters */}
          <CourseFilterSidebar
            levelCounts={levelCounts}
            categoryCounts={categoryCounts}
            durationCounts={durationCounts}
            feeRangeCounts={feeRangeCounts}
            selectedLevel={selectedLevel}
            selectedCategory={selectedCategory}
            selectedDuration={selectedDuration}
            selectedFeeRange={selectedFeeRange}
            onSelectLevel={lvl => {
              setSelectedLevel(lvl);
              setPage(1);
            }}
            onSelectCategory={cat => {
              setSelectedCategory(cat);
              setPage(1);
            }}
            onSelectDuration={dur => {
              setSelectedDuration(dur);
              setPage(1);
            }}
            onSelectFeeRange={range => {
              setSelectedFeeRange(range);
              setPage(1);
            }}
            onReset={handleResetFilters}
            isOpenMobile={isMobileFilterOpen}
            onCloseMobile={() => setIsMobileFilterOpen(false)}
          />

          {/* Right Main Content Area */}
          <div className="flex-1 w-full space-y-5">

            {/* Search Bar + Controls */}
            <div className="bg-white rounded-2xl p-4 border border-slate-200 shadow-2xs space-y-4">
              <div className="flex flex-col sm:flex-row items-center justify-between gap-3">

                {/* Search Input */}
                <div className="relative w-full sm:flex-1">
                  <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                  <input
                    type="text"
                    placeholder="Search courses (e.g. B.Tech, MBA, Nursing...)"
                    value={searchQuery}
                    onChange={e => {
                      setSearchQuery(e.target.value);
                      setPage(1);
                    }}
                    className="w-full pl-10 pr-4 py-2.5 text-base sm:text-sm bg-slate-50 hover:bg-white focus:bg-white border border-slate-200 rounded-xl text-slate-800 placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-[#EBA51B]/40 focus:border-[#EBA51B] transition shadow-2xs"
                  />
                </div>

                {/* View Mode Toggle & Mobile Filter Button */}
                <div className="flex items-center gap-2 w-full sm:w-auto justify-between sm:justify-end">
                  <button
                    onClick={() => setIsMobileFilterOpen(true)}
                    className="lg:hidden flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-sm font-bold bg-slate-100 text-slate-700 border border-slate-200"
                  >
                    <SlidersHorizontal size={14} />
                    <span>Filters</span>
                    {hasActiveFilters && <span className="w-2 h-2 rounded-full bg-[#EBA51B]" />}
                  </button>

                  <div className="flex items-center bg-slate-100 p-1 rounded-xl border border-slate-200">
                    <button
                      onClick={() => setViewMode('list')}
                      className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer ${viewMode === 'list'
                          ? 'bg-[#0D2348] text-white shadow-xs'
                          : 'text-slate-600 hover:text-slate-900'
                        }`}
                      aria-label="List view"
                    >
                      <LayoutList size={14} />
                      <span className="hidden sm:inline">List</span>
                    </button>
                    <button
                      onClick={() => setViewMode('grid')}
                      className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer ${viewMode === 'grid'
                          ? 'bg-[#0D2348] text-white shadow-xs'
                          : 'text-slate-600 hover:text-slate-900'
                        }`}
                      aria-label="Grid view"
                    >
                      <LayoutGrid size={14} />
                      <span className="hidden sm:inline">Grid</span>
                    </button>
                  </div>
                </div>
              </div>

              {/* Stats & Sort Dropdown Strip */}
              <div className="flex items-center justify-between pt-1 border-t border-slate-100 text-xs">
                <span className="font-bold text-slate-700">
                  {totalCourses} Programmes Found
                </span>

                <div className="flex items-center gap-2">
                  <span className="text-slate-600 font-semibold hidden sm:inline">Sort by:</span>
                  <select
                    value={sortOption}
                    onChange={e => setSortOption(e.target.value)}
                    className="bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-1 text-sm font-bold text-slate-700 focus:outline-none focus:ring-1 focus:ring-[#0D2348]"
                  >
                    <option value="popular">Popular</option>
                    <option value="name-asc">Course Name (A-Z)</option>
                    <option value="fee-asc">Lowest Fee</option>
                    <option value="fee-desc">Highest Fee</option>
                  </select>
                </div>
              </div>

              {/* Active Filter Chips */}
              {hasActiveFilters && (
                <div className="flex items-center gap-2 flex-wrap pt-1 text-xs">
                  {selectedLevel && (
                    <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-slate-100 text-slate-800 font-bold border border-slate-200">
                      <span>Level: {selectedLevel}</span>
                      <button onClick={() => setSelectedLevel('')} className="hover:text-red-600 cursor-pointer">
                        <X size={12} />
                      </button>
                    </span>
                  )}
                  {selectedCategory && (
                    <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-slate-100 text-slate-800 font-bold border border-slate-200">
                      <span>Stream: {selectedCategory}</span>
                      <button onClick={() => setSelectedCategory('')} className="hover:text-red-600 cursor-pointer">
                        <X size={12} />
                      </button>
                    </span>
                  )}
                  {selectedDuration && (
                    <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-slate-100 text-slate-800 font-bold border border-slate-200">
                      <span>Duration: {selectedDuration}</span>
                      <button onClick={() => setSelectedDuration('')} className="hover:text-red-600 cursor-pointer">
                        <X size={12} />
                      </button>
                    </span>
                  )}
                  {selectedFeeRange && (
                    <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-slate-100 text-slate-800 font-bold border border-slate-200">
                      <span>Fee: {selectedFeeRange}</span>
                      <button onClick={() => setSelectedFeeRange('')} className="hover:text-red-600 cursor-pointer">
                        <X size={12} />
                      </button>
                    </span>
                  )}
                  <button
                    onClick={handleResetFilters}
                    className="text-xs font-black text-[#EBA51B] hover:text-[#d99516] ml-1 cursor-pointer hover:underline"
                  >
                    Clear All
                  </button>
                </div>
              )}
            </div>

            {/* Course Cards / Rows */}
            {loading ? (
              <div className="bg-white rounded-2xl border border-slate-200 p-16 flex flex-col items-center justify-center">
                <Loader />
                <span className="text-xs font-semibold text-slate-500 mt-3">Loading courses...</span>
              </div>
            ) : paginatedCourses.length > 0 ? (
              <div className="space-y-4">
                {viewMode === 'list' ? (
                  <div className="space-y-3">
                    {paginatedCourses.map(course => {
                      const fee =
                        feeMap.get(String(course._id)) ||
                        feeMap.get(course.name?.toLowerCase().trim());
                      return (
                        <CourseListItem
                          key={course._id}
                          course={course}
                          collegeSlug={collegeSlug}
                          fee={fee}
                          onEnquire={courseName => handleOpenEnquiry(courseName)}
                        />
                      );
                    })}
                  </div>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-2 xl:grid-cols-3 gap-4">
                    {paginatedCourses.map(course => {
                      const fee =
                        feeMap.get(String(course._id)) ||
                        feeMap.get(course.name?.toLowerCase().trim());
                      return (
                        <CourseGridCard
                          key={course._id}
                          course={course}
                          collegeSlug={collegeSlug}
                          fee={fee}
                          onEnquire={courseName => handleOpenEnquiry(courseName)}
                        />
                      );
                    })}
                  </div>
                )}

                {/* 10-per-page Pagination */}
                <CoursePagination
                  page={page}
                  totalPages={totalPages}
                  onPageChange={newPage => {
                    setPage(newPage);
                    window.scrollTo({ top: 180, behavior: 'smooth' });
                  }}
                />
              </div>
            ) : (
              <div className="text-center py-16 bg-white rounded-3xl border border-dashed border-slate-200 p-8 space-y-3">
                <GraduationCap size={40} className="mx-auto text-slate-300" />
                <h3 className="text-base font-bold text-slate-800">No Programmes Found</h3>
                <p className="text-xs text-slate-500 max-w-sm mx-auto">
                  We could not find any courses matching your selected filters or search keyword.
                </p>
                <button
                  onClick={handleResetFilters}
                  className="px-5 py-2.5 rounded-xl bg-[#0D2348] text-white text-xs font-bold hover:bg-[#153466] transition cursor-pointer"
                >
                  Clear All Filters
                </button>
              </div>
            )}
          </div>
        </div>
      </main>

      <Footer />

      {/* Enquiry Modal */}
      <CollegeEnquiryModal
        isOpen={isEnquiryModalOpen}
        onClose={() => setIsEnquiryModalOpen(false)}
        collegeName={college.name}
        collegeCity={college.city}
        initialCourseName={selectedCourseForEnquiry}
        availableCourses={allCollegeCourses.map(c => c.name).filter(Boolean)}
      />
    </div>
  );
}
