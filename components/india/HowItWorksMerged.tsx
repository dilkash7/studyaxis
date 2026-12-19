'use client';
import { Compass, GitCompare, Headphones } from 'lucide-react';

const STEPS = [
  {
    number: '01',
    icon: Compass,
    title: 'Explore',
    description: 'Discover colleges and undergraduate programmes across India based on your stream and city preference.',
  },
  {
    number: '02',
    icon: GitCompare,
    title: 'Compare',
    description: 'Review campus facilities, curriculum details, transparent fee structures, and admission eligibility.',
  },
  {
    number: '03',
    icon: Headphones,
    title: 'Get Guidance',
    description: 'Receive personalized, step-by-step guidance from our expert counselling team through to enrollment.',
  },
];

export default function HowItWorksMerged() {
  return (
    <section className="py-7 sm:py-10 px-4 sm:px-6 bg-[#F8FAFC] border-b border-[#E5E9F0]">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="text-center max-w-2xl mx-auto mb-6 sm:mb-8">
          <span className="text-[10px] font-bold text-[#D97706] uppercase tracking-wider block mb-1">
            HOW STUDYAXIS WORKS
          </span>
          <h2 className="text-lg sm:text-xl md:text-2xl font-black text-[#0B2348] tracking-tight mb-1">
            Your College Search, Made Simpler
          </h2>
          <p className="text-xs sm:text-sm text-[#53647D]">
            Explore, compare, and get expert guidance for your undergraduate admission journey.
          </p>
        </div>

        {/* 3 Sequential Steps: Compact Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3 sm:gap-4">
          {STEPS.map((s) => {
            const Icon = s.icon;
            return (
              <div
                key={s.number}
                className="bg-white rounded-2xl p-4 sm:p-5 border border-gray-200/80 shadow-2xs hover:shadow-sm hover:border-[#D97706]/30 transition-all flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between mb-3">
                    <span className="inline-block text-xs font-black text-[#D97706] bg-[#FFF9EB] px-2.5 py-0.5 rounded-md border border-[#F3E2BD]">
                      {s.number}
                    </span>
                    <div className="w-8 h-8 rounded-lg bg-gray-50 text-[#0B2348] flex items-center justify-center">
                      <Icon size={16} />
                    </div>
                  </div>

                  <h3 className="text-sm sm:text-base font-black text-[#0B2348] mb-1">
                    {s.title}
                  </h3>
                  <p className="text-xs text-[#53647D] leading-relaxed">
                    {s.description}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
