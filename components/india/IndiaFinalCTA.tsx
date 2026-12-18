'use client';
import Link from 'next/link';
import { ArrowRight, PhoneCall, Sparkles } from 'lucide-react';

export default function IndiaFinalCTA() {
  return (
    <section className="py-12 sm:py-16 px-4 sm:px-6 bg-white">
      <div className="max-w-5xl mx-auto">
        <div className="bg-gradient-to-br from-[#0B2348] via-[#091D3C] to-[#071832] rounded-3xl p-6 sm:p-10 lg:p-12 text-center text-white relative overflow-hidden shadow-2xl border border-[#1B365D]">
          {/* Subtle gold decorative glow */}
          <div className="absolute top-0 right-0 -mr-16 -mt-16 w-64 h-64 rounded-full bg-[#E9A21A]/15 blur-3xl pointer-events-none" />
          <div className="absolute bottom-0 left-0 -ml-16 -mb-16 w-64 h-64 rounded-full bg-white/5 blur-2xl pointer-events-none" />

          <div className="relative z-10 max-w-2xl mx-auto">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/10 text-[#E9A21A] text-xs font-bold uppercase tracking-wider mb-4 border border-white/10">
              <Sparkles size={13} />
              <span>Take the Next Step</span>
            </div>

            <h2 className="text-2xl sm:text-3xl lg:text-4xl font-black text-white tracking-tight leading-tight mb-3">
              Your Future Starts With the Right Choice.
            </h2>

            <p className="text-xs sm:text-sm lg:text-base text-gray-300 leading-relaxed mb-8">
              Explore accredited institutions, discover undergraduate courses, and get step-by-step guidance from our admission counsellors across India.
            </p>

            <div className="flex flex-wrap items-center justify-center gap-3.5">
              <Link
                href="/india/colleges"
                className="inline-flex items-center justify-center gap-2 bg-[#E9A21A] hover:bg-[#D9A12E] active:scale-95 text-[#071832] px-6 py-3.5 rounded-full font-black text-xs sm:text-sm shadow-lg transition"
              >
                <span>Explore Colleges in India</span>
                <ArrowRight size={15} />
              </Link>

              <a
                href="#enquiry"
                className="inline-flex items-center justify-center gap-2 bg-white/10 hover:bg-white/20 active:scale-95 text-white border border-white/20 px-6 py-3.5 rounded-full font-bold text-xs sm:text-sm transition"
              >
                <PhoneCall size={14} className="text-[#E9A21A]" />
                <span>Contact StudyAxis</span>
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

