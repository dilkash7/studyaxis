'use client';
import { Search, Compass, CheckSquare2, PhoneCall, ArrowRight } from 'lucide-react';

const STEPS = [
  {
    step: '01',
    icon: Search,
    title: 'Tell Us Your Interests',
    description: 'Share your desired course stream, preferred city, educational background, and budget expectations with our counsellors.',
  },
  {
    step: '02',
    icon: Compass,
    title: 'Discover Your Options',
    description: 'Explore matching colleges and universities with verified accreditation, campus facilities, and admission eligibility.',
  },
  {
    step: '03',
    icon: CheckSquare2,
    title: 'Compare & Decide',
    description: 'Review transparent fee structures, course curricula, and campus locations to confidently make the right choice.',
  },
  {
    step: '04',
    icon: PhoneCall,
    title: 'Get Admission Guidance',
    description: 'Receive personalized guidance with application documentation, seat confirmation, and orientation for enrollment.',
  },
];

export default function HowItWorksIndia() {
  return (
    <section className="py-12 sm:py-16 lg:py-20 px-4 sm:px-6 bg-[#F7F9FC]">
      <div className="max-w-7xl mx-auto">
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto mb-10 sm:mb-12">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#FFF0CC] text-[#0B2348] text-xs font-bold uppercase tracking-wider mb-2.5">
            <span>Simple 4-Step Process</span>
          </div>
          <h2 className="text-2xl sm:text-3xl lg:text-4xl font-black text-[#0B2348] tracking-tight mb-3">
            How StudyAxis Works
          </h2>
          <p className="text-xs sm:text-sm lg:text-base text-[#53647D] leading-relaxed">
            From initial college exploration to final admission assistance, here is how we help you find the right educational path.
          </p>
        </div>

        {/* Steps: Horizontal 4-column on desktop/tablet, Vertical stepper on mobile */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5 sm:gap-6 relative">
          {STEPS.map((item, idx) => {
            const Icon = item.icon;
            const isLast = idx === STEPS.length - 1;

            return (
              <div
                key={item.step}
                className="bg-white rounded-2xl p-5 sm:p-6 border border-[#E5E9F0] shadow-xs hover:border-[#E9A21A]/50 hover:shadow-md transition-all duration-300 relative flex flex-col justify-between"
              >
                <div>
                  {/* Step Header: Number Badge + Icon */}
                  <div className="flex items-center justify-between mb-4">
                    <span className="w-9 h-9 rounded-xl bg-[#FFF0CC] text-[#E9A21A] font-black text-sm flex items-center justify-center border border-[#E9A21A]/30">
                      {item.step}
                    </span>

                    <div className="w-9 h-9 rounded-xl bg-[#F5F7FA] text-[#0B2348] flex items-center justify-center">
                      <Icon size={18} />
                    </div>
                  </div>

                  {/* Title & Description */}
                  <h3 className="text-base font-black text-[#0B2348] mb-2">
                    {item.title}
                  </h3>
                  <p className="text-xs text-[#53647D] leading-relaxed">
                    {item.description}
                  </p>
                </div>

                {/* Desktop connecting arrow indicator */}
                {!isLast && (
                  <div className="hidden lg:block absolute -right-3.5 top-1/2 -translate-y-1/2 z-10 w-7 h-7 rounded-full bg-[#0B2348] text-white flex items-center justify-center shadow-xs">
                    <ArrowRight size={13} className="text-[#E9A21A]" />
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

