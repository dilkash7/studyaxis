'use client';
import { ClipboardList, Search, Headset, ArrowRight } from 'lucide-react';

const STEPS = [
  {
    step: 'STEP 01',
    icon: ClipboardList,
    title: 'Share Your Preferences',
    description: 'Tell us about your interests, preferred location and course.',
  },
  {
    step: 'STEP 02',
    icon: Search,
    title: 'Discover Suitable Colleges',
    description: 'Explore colleges that match your academic interests and preferences.',
  },
  {
    step: 'STEP 03',
    icon: Headset,
    title: 'Get Admission Guidance',
    description: 'Connect with our counsellors for guidance throughout your admission journey.',
  },
];

export default function HowStudyAxisHelps() {
  return (
    <section
      id="how-studyaxis-helps"
      className="pt-6 pb-7 sm:pt-7 sm:pb-8 lg:pt-8 lg:pb-9 px-4 sm:px-6 bg-white border-b border-[#E5EAF1] relative"
    >
      <div className="max-w-6xl mx-auto">
        {/* Section Header */}
        <div className="text-center max-w-2xl mx-auto mb-5 sm:mb-6">
          <div className="inline-flex items-center gap-2 mb-1.5 sm:mb-2">
            <span className="w-1.5 h-4 sm:h-5 bg-[#EBA51B] rounded-full shrink-0" />
            <h2 className="text-xl sm:text-2xl lg:text-3xl font-black text-[#0D2348] tracking-tight">
              Your Admission Journey, Made Easier
            </h2>
          </div>
          <p className="text-xs sm:text-sm text-[#64748B] font-medium leading-relaxed">
            From choosing the right course to finding the right college, StudyAxis helps you make informed admission decisions.
          </p>
        </div>

        {/* 3 Step Cards in Horizontal Layout */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5 sm:gap-4 lg:gap-5 relative">
          {STEPS.map((s, idx) => {
            const Icon = s.icon;
            return (
              <div key={s.step} className="relative flex-1">
                {/* Horizontal Step Card (115–135px height range) */}
                <div className="h-full min-h-[110px] md:min-h-[120px] bg-white rounded-2xl p-4 sm:p-4.5 border border-[#E5EAF1] shadow-2xs hover:border-[#EBA51B]/50 hover:shadow-xs transition-all duration-200 flex flex-row items-center gap-3.5 group">
                  {/* LEFT: Compact Icon Container (~44-48px) */}
                  <div className="w-11 h-11 sm:w-12 sm:h-12 rounded-xl bg-[#FFF9EB] border border-[#F4E3BA] text-[#EBA51B] flex items-center justify-center group-hover:scale-105 transition-transform duration-200 shrink-0">
                    <Icon size={20} className="stroke-[2.2]" />
                  </div>

                  {/* RIGHT: Step Badge, Bold Title, Description */}
                  <div className="flex-1 min-w-0">
                    <span className="px-2 py-0.5 rounded-md bg-[#FFF9EB] border border-[#F4E3BA] text-[#A66E04] text-[9.5px] font-bold tracking-wider uppercase mb-1 inline-block leading-none">
                      {s.step}
                    </span>
                    <h3 className="text-xs sm:text-sm font-bold text-[#0D2348] mb-0.5 leading-snug truncate">
                      {s.title}
                    </h3>
                    <p className="text-[11px] sm:text-xs text-[#64748B] leading-relaxed line-clamp-2">
                      {s.description}
                    </p>
                  </div>
                </div>

                {/* Subtle Connecting Arrow between cards on Desktop */}
                {idx < STEPS.length - 1 && (
                  <div
                    aria-hidden="true"
                    className="hidden md:flex absolute -right-3 top-1/2 -translate-y-1/2 z-10 w-6 h-6 rounded-full bg-white border border-[#E5EAF1] text-[#EBA51B] items-center justify-center shadow-2xs"
                  >
                    <ArrowRight size={11} className="stroke-[2.5]" />
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
