'use client';
import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import Image from 'next/image';
import axios from 'axios';
import {
  Search,
  MapPin,
  GraduationCap,
  ArrowRight,
  Headphones,
  RotateCcw,
} from 'lucide-react';

const DEFAULT_CITIES = [
  { value: '', label: 'Select City (All India)' },
  { value: 'mangalore', label: 'Mangalore' },
  { value: 'bangalore', label: 'Bangalore' },
  { value: 'mysore', label: 'Mysore' },
  { value: 'manipal', label: 'Manipal' },
  { value: 'chennai', label: 'Chennai' },
  { value: 'coimbatore', label: 'Coimbatore' },
  { value: 'kochi', label: 'Kochi' },
  { value: 'hyderabad', label: 'Hyderabad' },
  { value: 'delhi', label: 'Delhi NCR' },
  { value: 'pune', label: 'Pune' },
];

const STREAMS = [
  { value: '', label: 'Select Course / Stream' },
  { value: 'engineering', label: 'Engineering & Technology (B.Tech)' },
  { value: 'medical', label: 'Medical (MBBS / BDS)' },
  { value: 'allied', label: 'Allied Health Sciences & Nursing' },
  { value: 'computer', label: 'Computer Applications (BCA / MCA)' },
  { value: 'management', label: 'Management & Commerce (BBA / B.Com)' },
  { value: 'pharmacy', label: 'Pharmacy (B.Pharm / Pharm.D)' },
  { value: 'science', label: 'Arts, Science & Humanities' },
];

interface IndiaHeroProps {
  currentCity?: string;
  currentCourse?: string;
  onSearchChange?: (filters: { city: string; course: string }) => void;
  onResetFilters?: () => void;
}

export default function IndiaHero({
  currentCity = '',
  currentCourse = '',
  onSearchChange,
  onResetFilters,
}: IndiaHeroProps) {
  const router = useRouter();
  const [selectedCity, setSelectedCity] = useState(currentCity);
  const [selectedStream, setSelectedStream] = useState(currentCourse);
  const [cityOptions, setCityOptions] = useState(DEFAULT_CITIES);

  // Sync state if props change externally
  useEffect(() => {
    setSelectedCity(currentCity);
  }, [currentCity]);

  useEffect(() => {
    setSelectedStream(currentCourse);
  }, [currentCourse]);

  // Load cities dynamically from database
  useEffect(() => {
    axios
      .get<Array<{ name: string }>>('/api/locations')
      .then((res) => {
        if (Array.isArray(res.data) && res.data.length > 0) {
          const dbCities = res.data
            .map((loc) => ({
              value: loc.name.toLowerCase().trim(),
              label: loc.name.charAt(0).toUpperCase() + loc.name.slice(1).trim(),
            }))
            .filter((c) => c.value);

          const existingValues = new Set(dbCities.map((c) => c.value));
          const merged = [
            { value: '', label: 'Select City (All India)' },
            ...dbCities,
            ...DEFAULT_CITIES.slice(1).filter((c) => !existingValues.has(c.value)),
          ];
          setCityOptions(merged);
        }
      })
      .catch(() => {});
  }, []);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (onSearchChange) {
      onSearchChange({ city: selectedCity, course: selectedStream });
      const target = document.getElementById('featured-colleges');
      if (target) {
        target.scrollIntoView({ behavior: 'smooth' });
      }
    } else {
      const params = new URLSearchParams();
      if (selectedCity) params.set('city', selectedCity);
      if (selectedStream) params.set('course', selectedStream);
      router.push(`/india/colleges${params.toString() ? `?${params.toString()}` : ''}`);
    }
  };

  const handleReset = () => {
    setSelectedCity('');
    setSelectedStream('');
    if (onResetFilters) {
      onResetFilters();
    } else if (onSearchChange) {
      onSearchChange({ city: '', course: '' });
    }
  };

  const hasActiveFilters = Boolean(selectedCity || selectedStream);

  return (
    <section
      id="hero-section"
      className="relative overflow-hidden bg-white dark:bg-[#071832] pt-7 pb-6 sm:pt-9 sm:pb-8 lg:pt-12 lg:pb-10 transition-colors"
    >
      {/* 
        1. CAMPUS BACKGROUND IMAGE:
        Confined strictly to this Hero Section with proper padding.
        Natural colors on the right, balanced soft overlay on the left, seamless vertical fade into Featured Colleges at the bottom.
      */}
      <div className="absolute inset-0 z-0 pointer-events-none select-none overflow-hidden">
        <Image
          src="/images/india-campus-hero-v2.jpg"
          alt="Modern Indian University Academic Campus"
          fill
          preload
          unoptimized
          sizes="100vw"
          className="object-cover object-top lg:object-[right_center]"
        />

        {/* Desktop Gradient (Light): 88% white on left -> transparent on right */}
        <div
          className="hidden lg:block dark:hidden absolute inset-0 pointer-events-none"
          style={{
            background:
              'linear-gradient(to right, rgba(255, 255, 255, 0.88) 0%, rgba(255, 255, 255, 0.82) 26%, rgba(255, 255, 255, 0.52) 50%, rgba(255, 255, 255, 0.15) 74%, transparent 100%)',
          }}
        />

        {/* Desktop Gradient (Dark): Deep navy veil on left -> transparent on right */}
        <div
          className="hidden lg:dark:block absolute inset-0 pointer-events-none"
          style={{
            background:
              'linear-gradient(to right, rgba(7, 24, 50, 0.94) 0%, rgba(7, 24, 50, 0.86) 28%, rgba(7, 24, 50, 0.58) 54%, rgba(7, 24, 50, 0.22) 76%, transparent 100%)',
          }}
        />

        {/* Desktop Bottom Fade (Light) */}
        <div
          className="hidden lg:block dark:hidden absolute inset-x-0 bottom-0 h-36 pointer-events-none"
          style={{
            background:
              'linear-gradient(to bottom, transparent 0%, rgba(255, 255, 255, 0.45) 55%, rgba(255, 255, 255, 0.85) 80%, #FFFFFF 100%)',
          }}
        />

        {/* Desktop Bottom Fade (Dark) */}
        <div
          className="hidden lg:dark:block absolute inset-x-0 bottom-0 h-36 pointer-events-none"
          style={{
            background:
              'linear-gradient(to bottom, transparent 0%, rgba(7, 24, 50, 0.5) 55%, rgba(7, 24, 50, 0.88) 80%, #071832 100%)',
          }}
        />

        {/* Mobile & Tablet Gradient (Light) */}
        <div
          className="block lg:hidden dark:hidden absolute inset-0 pointer-events-none"
          style={{
            background:
              'linear-gradient(to bottom, rgba(255, 255, 255, 0.88) 0%, rgba(255, 255, 255, 0.78) 40%, rgba(255, 255, 255, 0.90) 75%, #FFFFFF 100%)',
          }}
        />

        {/* Mobile & Tablet Gradient (Dark) */}
        <div
          className="hidden dark:block lg:dark:hidden absolute inset-0 pointer-events-none"
          style={{
            background:
              'linear-gradient(to bottom, rgba(7, 24, 50, 0.90) 0%, rgba(7, 24, 50, 0.82) 40%, rgba(7, 24, 50, 0.92) 75%, #071832 100%)',
          }}
        />
      </div>

      {/* 2. HERO CONTENT & NORMAL-FLOW SEARCH BAR */}
      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 z-10">
        
        {/* HERO TEXT CONTENT */}
        <div className="max-w-xl text-left mb-3.5 sm:mb-4 lg:mb-5">
          {/* Small Pill Badge: IN STUDY IN INDIA with clean SVG tricolor */}
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/95 dark:bg-[#0B2348]/90 backdrop-blur-md border border-[#E5EAF1] dark:border-[#1E3A66] text-[#0D2348] dark:text-white text-xs font-bold mb-2.5 shadow-2xs">
            <svg width="15" height="10" viewBox="0 0 15 10" fill="none" className="rounded-2xs overflow-hidden shrink-0 shadow-2xs">
              <rect width="15" height="3.33" fill="#FF9933" />
              <rect y="3.33" width="15" height="3.33" fill="#FFFFFF" />
              <rect y="6.66" width="15" height="3.34" fill="#138808" />
              <circle cx="7.5" cy="5" r="1.2" fill="#000080" />
            </svg>
            <span className="tracking-wide uppercase font-extrabold text-[10.5px] text-[#0D2348] dark:text-white">
              IN STUDY IN INDIA
            </span>
          </div>

          {/* Main Headline: Navy first line, StudyAxis Gold second line */}
          <h1 className="text-3xl sm:text-4xl lg:text-[42px] font-extrabold text-[#10284B] dark:text-white tracking-tight leading-[1.1] mb-2.5">
            Find the Right College.<br />
            <span className="text-[#916207] dark:text-[#EBA51B]">Build Your Future.</span>
          </h1>

          {/* Description */}
          <p className="text-[15px] sm:text-base lg:text-[15px] text-[#475569] dark:text-slate-300 font-medium leading-relaxed max-w-[480px] mb-3.5 sm:mb-4">
            Explore undergraduate courses and discover colleges that match your interests, location and budget.
          </p>

          {/* CTA Buttons */}
          <div className="flex flex-wrap items-center gap-2.5 sm:gap-3">
            <Link
              href="/india/colleges"
              className="inline-flex items-center justify-center gap-2 bg-[#0D2348] hover:bg-[#071832] dark:bg-[#0B2348] dark:hover:bg-[#103063] dark:border dark:border-[#EBA51B]/40 active:scale-95 text-white h-10 sm:h-10.5 px-4 sm:px-6 rounded-full font-bold text-xs sm:text-sm shadow-xs hover:shadow transition shrink-0"
            >
              <span>Explore Colleges</span>
              <ArrowRight size={14} className="text-[#EBA51B]" />
            </Link>

            <a
              href="#enquiry"
              className="inline-flex items-center justify-center gap-2 bg-white/95 hover:bg-white dark:bg-[#0B2348]/90 dark:hover:bg-[#0B2348] active:scale-95 text-[#0D2348] dark:text-white border border-[#0D2348]/25 dark:border-white/20 hover:border-[#0D2348] dark:hover:border-[#EBA51B]/60 h-10 sm:h-10.5 px-4 sm:px-5 rounded-full font-bold text-xs sm:text-sm transition shadow-2xs shrink-0"
            >
              <Headphones size={14} className="text-[#0D2348] dark:text-[#EBA51B]" />
              <span>Free Counselling</span>
            </a>
          </div>
        </div>

        {/* 
          3. SEARCH BAR (Normal Document Flow — No Negative Margin Overlap):
          Stacked vertically at full width on mobile & tablet (<1024px); aligned horizontal row on desktop (lg+).
        */}
        <div id="hero-search" className="w-full relative z-10 mt-5 sm:mt-6 lg:mt-7">
          <div className="bg-white dark:bg-[#0B2348] rounded-2xl shadow-lg shadow-slate-900/5 dark:shadow-black/30 border border-[#E5EAF1] dark:border-[#1E3A66] p-2.5 sm:p-3">
            <form
              onSubmit={handleSearch}
              className="flex flex-col lg:flex-row items-stretch lg:items-center gap-2.5"
            >
              {/* Field 1: Select City */}
              <div className="relative w-full lg:flex-1 min-w-0">
                <MapPin size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#EBA51B] pointer-events-none" />
                <select
                  value={selectedCity}
                  onChange={(e) => setSelectedCity(e.target.value)}
                  aria-label="Select City"
                  className="w-full pl-9 pr-8 h-11 bg-[#F6F8FC] dark:bg-[#0F203C] hover:bg-gray-100/80 dark:hover:bg-[#13294D] border border-[#E5EAF1] dark:border-[#1E3A66] rounded-xl text-base sm:text-sm font-semibold text-[#17243B] dark:text-slate-100 focus:outline-hidden focus:border-[#EBA51B] transition cursor-pointer appearance-none truncate"
                >
                  {cityOptions.map((c) => (
                    <option key={c.value} value={c.value}>
                      {c.label}
                    </option>
                  ))}
                </select>
                <div className="absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none text-gray-400 dark:text-slate-400 text-xs">
                  ▼
                </div>
              </div>

              {/* Field 2: Select Course / Stream */}
              <div className="relative w-full lg:flex-1 min-w-0">
                <GraduationCap size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#0D2348] dark:text-[#EBA51B] pointer-events-none" />
                <select
                  value={selectedStream}
                  onChange={(e) => setSelectedStream(e.target.value)}
                  aria-label="Select Course / Stream"
                  className="w-full pl-9 pr-8 h-11 bg-[#F6F8FC] dark:bg-[#0F203C] hover:bg-gray-100/80 dark:hover:bg-[#13294D] border border-[#E5EAF1] dark:border-[#1E3A66] rounded-xl text-base sm:text-sm font-semibold text-[#17243B] dark:text-slate-100 focus:outline-hidden focus:border-[#EBA51B] transition cursor-pointer appearance-none truncate"
                >
                  {STREAMS.map((s) => (
                    <option key={s.value} value={s.value}>
                      {s.label}
                    </option>
                  ))}
                </select>
                <div className="absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none text-gray-400 dark:text-slate-400 text-xs">
                  ▼
                </div>
              </div>

              {/* Action Buttons: Search Colleges & optional Reset Filters */}
              <div className="flex flex-col lg:flex-row items-stretch lg:items-center gap-2 w-full lg:w-auto shrink-0">
                <button
                  type="submit"
                  className="h-11 px-5 lg:px-6 bg-[#EBA51B] hover:bg-[#d99413] active:scale-95 text-[#0D2348] font-bold rounded-xl text-xs sm:text-sm transition shadow-2xs hover:shadow flex items-center justify-center gap-2 cursor-pointer w-full lg:w-auto whitespace-nowrap"
                >
                  <Search size={15} className="text-[#0D2348] stroke-[2.5]" />
                  <span>Search Colleges</span>
                </button>

                {hasActiveFilters && (
                  <button
                    type="button"
                    onClick={handleReset}
                    title="Reset to All India"
                    className="h-11 px-4 lg:px-3.5 bg-[#F6F8FC] dark:bg-[#0F203C] hover:bg-gray-200/80 dark:hover:bg-[#13294D] active:scale-95 text-[#64748B] dark:text-slate-300 hover:text-[#0D2348] dark:hover:text-white border border-[#E5EAF1] dark:border-[#1E3A66] rounded-xl text-xs font-semibold transition flex items-center justify-center gap-1.5 cursor-pointer w-full lg:w-auto whitespace-nowrap"
                  >
                    <RotateCcw size={13} />
                    <span>Reset</span>
                  </button>
                )}
              </div>
            </form>
          </div>
        </div>
      </div>
    </section>
  );
}
