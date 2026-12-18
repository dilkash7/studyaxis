'use client';
import Link from 'next/link';
import { ArrowRight, MapPin, Globe } from 'lucide-react';

export default function ExploreDestinations() {
  return (
    <section className="pt-3 pb-3 sm:pt-4 sm:pb-4 lg:pt-5 lg:pb-5 px-4 sm:px-6">
      <div className="max-w-6xl mx-auto grid grid-cols-1 md:grid-cols-2 gap-3.5 sm:gap-4 md:gap-6">
        {/* CARD A: Explore Colleges in India */}
        <div className="group relative overflow-hidden rounded-2xl sm:rounded-3xl min-h-[150px] sm:min-h-[170px] md:min-h-[220px] lg:min-h-[240px] p-4 sm:p-5 md:p-6 lg:p-7 flex flex-col justify-between shadow-md hover:shadow-xl transition-all duration-300">
          {/* Background Image with Dark Navy Gradient */}
          <div
            className="absolute inset-0 bg-cover bg-center transition-transform duration-700 group-hover:scale-105"
            style={{ backgroundImage: `url('/images/campus-india.jpg')` }}
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#071832] via-[#0B2348]/85 to-[#0B2348]/75" />

          {/* Top Content */}
          <div className="relative z-10 text-white">
            <h3 className="text-lg sm:text-xl md:text-3xl font-black tracking-tight leading-tight mb-1 sm:mb-2">
              Explore Colleges <br className="hidden sm:inline" />
              in <span className="text-[#D9A12E]">India</span>
            </h3>
            <p className="text-gray-200 text-[11px] sm:text-xs md:text-sm font-normal max-w-sm leading-relaxed line-clamp-1 sm:line-clamp-2">
              Find colleges, courses, admission options and fee structures across different cities.
            </p>
          </div>

          {/* Bottom Controls */}
          <div className="relative z-10 flex flex-row items-center justify-between gap-2 sm:gap-3 pt-3 sm:pt-6">
            <Link
              href="/india"
              className="inline-flex items-center justify-center gap-1.5 sm:gap-2 bg-white text-[#0B2348] hover:bg-gray-100 px-4 sm:px-6 py-1.5 sm:py-2.5 rounded-full font-bold text-xs sm:text-sm shadow-md transition-all duration-200 group-hover:gap-2.5"
            >
              <span>Explore India</span>
              <ArrowRight size={14} className="text-[#D9A12E]" />
            </Link>

            <div className="inline-flex items-center gap-1.5 bg-white/95 backdrop-blur-md text-[#0B2348] text-[10.5px] sm:text-xs font-bold px-2.5 sm:px-3.5 py-1 sm:py-1.5 rounded-full shadow-md">
              <MapPin size={12} className="text-[#D9A12E]" />
              <span>Mangalore & Other Cities</span>
            </div>
          </div>
        </div>

        {/* CARD B: Explore Study Abroad Opportunities */}
        <div className="group relative overflow-hidden rounded-2xl sm:rounded-3xl min-h-[150px] sm:min-h-[170px] md:min-h-[220px] lg:min-h-[240px] p-4 sm:p-5 md:p-6 lg:p-7 flex flex-col justify-between shadow-md hover:shadow-xl transition-all duration-300">
          {/* Background Image with Dark Navy Gradient */}
          <div
            className="absolute inset-0 bg-cover bg-center transition-transform duration-700 group-hover:scale-105"
            style={{ backgroundImage: `url('/images/campus-abroad.jpg')` }}
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#071832] via-[#0B2348]/85 to-[#0B2348]/75" />

          {/* Top Content */}
          <div className="relative z-10 text-white">
            <h3 className="text-lg sm:text-xl md:text-3xl font-black tracking-tight leading-tight mb-1 sm:mb-2">
              Explore Study <br className="hidden sm:inline" />
              <span className="text-[#D9A12E]">Abroad</span> Opportunities
            </h3>
            <p className="text-gray-200 text-[11px] sm:text-xs md:text-sm font-normal max-w-sm leading-relaxed line-clamp-1 sm:line-clamp-2">
              Discover international universities, courses, eligibility and fee details.
            </p>
          </div>

          {/* Bottom Controls */}
          <div className="relative z-10 flex flex-row items-center justify-between gap-2 sm:gap-3 pt-3 sm:pt-6">
            <Link
              href="/abroad"
              className="inline-flex items-center justify-center gap-1.5 sm:gap-2 bg-white text-[#0B2348] hover:bg-gray-100 px-4 sm:px-6 py-1.5 sm:py-2.5 rounded-full font-bold text-xs sm:text-sm shadow-md transition-all duration-200 group-hover:gap-2.5"
            >
              <span>Explore Abroad</span>
              <ArrowRight size={14} className="text-[#D9A12E]" />
            </Link>

            <div className="inline-flex items-center gap-1.5 bg-white/95 backdrop-blur-md text-[#0B2348] text-[10.5px] sm:text-xs font-bold px-2.5 sm:px-3.5 py-1 sm:py-1.5 rounded-full shadow-md">
              <Globe size={12} className="text-[#D9A12E]" />
              <span>Multiple Countries</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
