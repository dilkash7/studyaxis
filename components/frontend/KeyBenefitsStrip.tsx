'use client';
import { GraduationCap, Layers, Award, Plane } from 'lucide-react';
import Link from 'next/link';

const BENEFITS = [
  {
    icon: GraduationCap,
    title: 'College Selection',
    description: 'Explore available colleges',
    href: '/india',
  },
  {
    icon: Layers,
    title: 'Course Guidance',
    description: 'Find suitable courses',
    href: '/search',
  },
  {
    icon: Award,
    title: 'Admission Support',
    description: 'Assistance throughout admission',
    href: '/#enquiry',
  },
  {
    icon: Plane,
    title: 'Study Abroad',
    description: 'Explore international opportunities',
    href: '/abroad',
  },
];

export default function KeyBenefitsStrip() {
  return (
    <div className="relative z-30 max-w-6xl mx-auto px-4 sm:px-6 -mt-4 sm:-mt-6 lg:-mt-8 mb-2 sm:mb-3 lg:mb-4">
      {/* Desktop: Elevated 4-Item Horizontal Pill Card */}
      <div className="hidden lg:block bg-white rounded-3xl shadow-lg border border-[#E5E9F0] p-5 lg:p-6 transition-all duration-300">
        <div className="grid grid-cols-4 divide-x divide-gray-100">
          {BENEFITS.map((item) => {
            const Icon = item.icon;
            return (
              <Link
                key={item.title}
                href={item.href}
                className="group flex items-center gap-3.5 px-5 first:pl-2 last:pr-2 transition-transform duration-200 hover:-translate-y-0.5"
              >
                <div className="w-12 h-12 rounded-2xl bg-[#FFF0CC] border border-[#E9A21A]/30 flex items-center justify-center shrink-0 group-hover:bg-[#FCE8B2] group-hover:border-[#E9A21A] transition-colors">
                  <Icon size={22} className="text-[#E9A21A] group-hover:scale-110 transition-transform" />
                </div>
                <div className="flex flex-col min-w-0">
                  <h3 className="text-[15px] font-bold text-[#0B2348] group-hover:text-[#E9A21A] transition-colors truncate">
                    {item.title}
                  </h3>
                  <p className="text-xs text-[#53647D] truncate mt-0.5">
                    {item.description}
                  </p>
                </div>
              </Link>
            );
          })}
        </div>
      </div>

      {/* Mobile & Tablet: Compact 2x2 Grid Layout */}
      <div className="grid grid-cols-2 lg:hidden gap-2.5 sm:gap-3">
        {BENEFITS.map((item) => {
          const Icon = item.icon;
          return (
            <Link
              key={item.title}
              href={item.href}
              className="bg-white rounded-xl sm:rounded-2xl p-2.5 sm:p-3.5 border border-[#E5E9F0] shadow-sm flex items-center gap-2.5 hover:border-[#E9A21A]/50 transition-colors"
            >
              <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-lg bg-[#FFF0CC] border border-[#E9A21A]/30 flex items-center justify-center shrink-0">
                <Icon size={16} className="text-[#E9A21A]" />
              </div>
              <div className="min-w-0 flex-1">
                <h3 className="text-[11.5px] sm:text-xs font-bold text-[#0B2348] truncate leading-tight">
                  {item.title}
                </h3>
                <p className="text-[10px] sm:text-[10.5px] text-[#53647D] truncate mt-0.5 leading-none">
                  {item.description}
                </p>
              </div>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
