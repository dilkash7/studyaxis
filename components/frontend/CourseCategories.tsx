'use client';
import Link from 'next/link';
import {
  Cpu,
  HeartPulse,
  Laptop,
  BarChart3,
  Coins,
  Pill,
  Compass,
  FlaskConical,
  BookOpen,
  ArrowRight,
} from 'lucide-react';

const CATEGORIES = [
  {
    title: 'Engineering',
    subtitle: 'B.E. / B.Tech & more',
    icon: Cpu,
    iconColor: 'text-[#2563EB]',
    cardBg: 'bg-[#EEF4FF] border-[#D6E4FF]',
    href: '/search?stream=Engineering',
  },
  {
    title: 'Medical & Allied Health',
    subtitle: 'Nursing, BPT, BASLP, MLT & more',
    icon: HeartPulse,
    iconColor: 'text-[#E11D48]',
    cardBg: 'bg-[#FFF0F2] border-[#FFE0E4]',
    href: '/search?stream=Medical',
  },
  {
    title: 'Computer Applications',
    subtitle: 'BCA, B.Sc. CS, IT & more',
    icon: Laptop,
    iconColor: 'text-[#7C3AED]',
    cardBg: 'bg-[#F4F0FF] border-[#E9E2FF]',
    href: '/search?stream=Computer%20Applications',
  },
  {
    title: 'Management',
    subtitle: 'BBA & related programmes',
    icon: BarChart3,
    iconColor: 'text-[#D97706]',
    cardBg: 'bg-[#FFF7ED] border-[#FED7AA]',
    href: '/search?stream=Management',
  },
  {
    title: 'Commerce',
    subtitle: 'B.Com & related programmes',
    icon: Coins,
    iconColor: 'text-[#059669]',
    cardBg: 'bg-[#ECFDF5] border-[#A7F3D0]',
    href: '/search?stream=Commerce',
  },
  {
    title: 'Pharmacy',
    subtitle: 'B.Pharm, Pharm D',
    icon: Pill,
    iconColor: 'text-[#DC2626]',
    cardBg: 'bg-[#FEF2F2] border-[#FECACA]',
    href: '/search?stream=Pharmacy',
  },
  {
    title: 'Architecture & Design',
    subtitle: 'B.Arch, B.Des & more',
    icon: Compass,
    iconColor: 'text-[#EA580C]',
    cardBg: 'bg-[#FFFBEB] border-[#FDE68A]',
    href: '/search?stream=Design',
  },
  {
    title: 'Science',
    subtitle: 'B.Sc. (Various Streams)',
    icon: FlaskConical,
    iconColor: 'text-[#4F46E5]',
    cardBg: 'bg-[#EEF2FF] border-[#E0E7FF]',
    href: '/search?stream=Science',
  },
  {
    title: 'Arts & Humanities',
    subtitle: 'BA & related programmes',
    icon: BookOpen,
    iconColor: 'text-[#CA8A04]',
    cardBg: 'bg-[#FEFCE8] border-[#FEF08A]',
    href: '/search?stream=Arts',
  },
];

export default function CourseCategories() {
  return (
    <section className="pt-3 pb-3 sm:pt-4 sm:pb-4 lg:pt-5 lg:pb-5 px-4 sm:px-6">
      <div className="max-w-6xl mx-auto">
        {/* Header Bar */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2.5 sm:gap-4 mb-3 sm:mb-5">
          <div>
            <span className="text-[10px] sm:text-[11px] font-black uppercase tracking-widest text-[#D9A12E] block mb-0.5 sm:mb-1">
              EXPLORE
            </span>
            <h2 className="text-xl sm:text-2xl lg:text-4xl font-black text-[#0B2348] tracking-tight">
              Undergraduate Courses
            </h2>
            <p className="text-xs sm:text-sm text-[#687386] mt-0.5 sm:mt-1">
              Discover courses and find the right academic path for your future.
            </p>
          </div>

          <Link
            href="/search"
            className="inline-flex items-center gap-1.5 self-start sm:self-auto border border-[#E5E9F0] bg-white hover:border-[#0B2348] text-[#172033] hover:text-[#0B2348] px-3.5 sm:px-4 py-1.5 sm:py-2 rounded-full text-xs sm:text-sm font-semibold transition-all duration-200 shadow-xs"
          >
            <span>View All Courses</span>
            <ArrowRight size={13} className="text-[#D9A12E]" />
          </Link>
        </div>

        {/* Categories Responsive Grid: 2 columns on mobile (with 10th slot 'View All Courses'), 5 columns on desktop */}
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-2 sm:gap-3.5">
          {CATEGORIES.map((cat) => {
            const Icon = cat.icon;
            return (
              <Link
                key={cat.title}
                href={cat.href}
                className={`group ${cat.cardBg} rounded-xl sm:rounded-2xl border p-2.5 sm:p-4 min-h-[74px] sm:min-h-[85px] lg:min-h-0 flex flex-col sm:flex-row items-start sm:items-center gap-2 sm:gap-3 hover:shadow-md hover:-translate-y-0.5 transition-all duration-200`}
              >
                <div className="w-7 h-7 sm:w-10 sm:h-10 rounded-lg sm:rounded-xl bg-white shadow-xs flex items-center justify-center shrink-0 group-hover:scale-105 transition">
                  <Icon size={15} className={`${cat.iconColor} sm:w-5 sm:h-5`} />
                </div>
                <div className="min-w-0 w-full">
                  <h3 className="text-[11.5px] sm:text-sm font-bold text-[#172033] group-hover:text-[#0B2348] transition truncate leading-tight">
                    {cat.title}
                  </h3>
                  <p className="text-[9.5px] sm:text-xs text-[#687386] truncate mt-0.5 leading-none">
                    {cat.subtitle}
                  </p>
                </div>
              </Link>
            );
          })}

          {/* 10th Slot on Mobile/Tablet: 'View All Courses' Card matching mobile screenshot */}
          <Link
            href="/search"
            className="lg:hidden group bg-white rounded-xl sm:rounded-2xl border border-[#E5E9F0] p-2.5 sm:p-4 min-h-[74px] sm:min-h-[85px] flex items-center justify-center text-center hover:border-[#0B2348] shadow-xs hover:shadow transition-all duration-200"
          >
            <div className="flex items-center gap-1.5 text-xs sm:text-sm font-bold text-[#172033] group-hover:text-[#0B2348]">
              <span>View All Courses</span>
              <ArrowRight size={13} className="text-[#D9A12E]" />
            </div>
          </Link>
        </div>
      </div>
    </section>
  );
}
