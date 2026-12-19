'use client';
import { BookOpen, GraduationCap, MapPin } from 'lucide-react';
import { CollegeData, CourseData } from '@/lib/collegeTypes';
import { resolveCourseLevel } from '@/lib/courseDiscovery';

interface QuickInfoBarProps {
  college: CollegeData & { admissionStatus?: string };
  coursesCount: number;
  courses?: CourseData[];
}

export default function QuickInfoBar({ college, coursesCount, courses }: QuickInfoBarProps) {
  const items: Array<{
    icon: React.ComponentType<{ size?: number; className?: string }>;
    text: string;
  }> = [];

  // 1. Total Programmes
  if (coursesCount > 0) {
    items.push({
      icon: BookOpen,
      text: `${coursesCount} ${coursesCount === 1 ? 'Programme' : 'Programmes'}`,
    });
  }

  // 2. Academic Levels
  if (courses && courses.length > 0) {
    const types = new Set(
      courses
        .map((c) => resolveCourseLevel(c).trim().toUpperCase())
        .filter((t) => t === 'UG' || t === 'PG' || t === 'DIPLOMA')
    );
    const labelParts = (['UG', 'PG', 'DIPLOMA'] as const)
      .filter((t) => types.has(t))
      .map((t) => (t === 'DIPLOMA' ? 'Diploma' : t));
    if (labelParts.length > 0) {
      items.push({
        icon: GraduationCap,
        text: `${labelParts.join(' & ')} Courses`,
      });
    }
  }

  // 3. Campus Location
  if (college.city) {
    items.push({
      icon: MapPin,
      text: `${college.city} Campus`,
    });
  }

  if (items.length === 0) return null;

  return (
    <div className="w-full bg-[#F7F9FC] border-b border-[#E5EAF0]">
      <div className="max-w-[1240px] mx-auto px-4 sm:px-6 lg:px-8 py-3 sm:py-0 sm:min-h-[64px] flex items-center">
        <div className="w-full grid grid-cols-2 sm:flex sm:flex-wrap sm:items-center gap-x-5 gap-y-2 text-xs sm:text-[13px] font-semibold text-[#10284B]">
          {items.map((item, idx) => {
            const Icon = item.icon;
            return (
              <div key={idx} className="flex items-center gap-2 min-w-0">
                {idx > 0 && (
                  <span className="hidden sm:inline-block h-4 w-px bg-[#E5EAF0] mr-3" />
                )}
                <Icon size={15} className="text-[#EBA51B] shrink-0" />
                <span className="truncate">{item.text}</span>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
