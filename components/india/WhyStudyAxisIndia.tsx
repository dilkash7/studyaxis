'use client';
import {
  Compass,
  GraduationCap,
  Scale,
  UserCheck,
  FileCheck2,
  Headphones,
  CheckCircle2
} from 'lucide-react';

const REASONS = [
  {
    icon: Compass,
    title: 'Explore Multiple Colleges',
    description: 'Discover accredited universities across major academic hubs in India and compare suitable institutions side by side.',
  },
  {
    icon: GraduationCap,
    title: 'Course Guidance',
    description: 'Understand specializations in Allied Health, Tech, Engineering & Management to align with your career ambitions.',
  },
  {
    icon: Scale,
    title: 'Fee Transparency',
    description: 'Gain clear insights into estimated tuition fees, institutional payment terms, and living expenses before enrolling.',
  },
  {
    icon: UserCheck,
    title: 'Personalised Counselling',
    description: 'Receive objective counselling based on your 12th marks, preferred study location, and family budget considerations.',
  },
  {
    icon: FileCheck2,
    title: 'Admission Assistance',
    description: 'Get step-by-step assistance with eligibility verification, application document readiness, and seat availability.',
  },
  {
    icon: Headphones,
    title: 'Dedicated Student Support',
    description: 'Our counselling team stays available throughout your decision process to answer queries promptly and transparently.',
  },
];

export default function WhyStudyAxisIndia() {
  return (
    <section className="py-12 sm:py-16 lg:py-20 px-4 sm:px-6 bg-white border-b border-[#E5E9F0]">
      <div className="max-w-7xl mx-auto">
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto mb-10 sm:mb-12">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#FFF0CC] text-[#0B2348] text-xs font-bold uppercase tracking-wider mb-2.5">
            <CheckCircle2 size={13} className="text-[#E9A21A]" />
            <span>The StudyAxis Difference</span>
          </div>
          <h2 className="text-2xl sm:text-3xl lg:text-4xl font-black text-[#0B2348] tracking-tight mb-3">
            Your College Search, Made Simpler.
          </h2>
          <p className="text-xs sm:text-sm lg:text-base text-[#53647D] leading-relaxed">
            Making college admissions straightforward, objective, and stress-free for students and parents across India.
          </p>
        </div>

        {/* 6 Compact Cards Grid: 3 cols desktop, 2 cols tablet, 1-2 cols mobile */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {REASONS.map((reason) => {
            const Icon = reason.icon;
            return (
              <div
                key={reason.title}
                className="bg-[#F7F9FC] rounded-2xl p-5 sm:p-6 border border-[#E5E9F0] hover:border-[#E9A21A]/50 hover:bg-white hover:shadow-md transition-all duration-300 flex flex-col group"
              >
                <div className="w-10 h-10 sm:w-11 sm:h-11 rounded-xl bg-white border border-gray-200 group-hover:bg-[#FFF0CC] group-hover:border-[#E9A21A]/30 text-[#0B2348] group-hover:text-[#E9A21A] flex items-center justify-center mb-4 transition-colors shadow-2xs">
                  <Icon size={20} />
                </div>
                <h3 className="text-sm sm:text-base font-black text-[#0B2348] mb-2 group-hover:text-[#E9A21A] transition-colors">
                  {reason.title}
                </h3>
                <p className="text-xs text-[#53647D] leading-relaxed">
                  {reason.description}
                </p>
              </div>
            );
          })}
        </div>

      </div>
    </section>
  );
}

