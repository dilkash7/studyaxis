'use client';
import React from 'react';
import { BookOpen, IndianRupee, Award, ClipboardCheck, Compass, FileText } from 'lucide-react';

export type CourseTabKey = 'overview' | 'fees' | 'eligibility' | 'admission' | 'documents' | 'similar';

interface CourseTabNavProps {
  activeTab: CourseTabKey;
  onTabChange: (tab: CourseTabKey) => void;
}

const TABS: { id: CourseTabKey; label: string; icon: React.ComponentType<{ size?: number; className?: string }> }[] = [
  { id: 'fees', label: 'Fee Structure', icon: IndianRupee },
  { id: 'overview', label: 'Overview', icon: BookOpen },
  { id: 'eligibility', label: 'Eligibility & Exams', icon: Award },
  { id: 'admission', label: 'Admission Process', icon: ClipboardCheck },
  { id: 'documents', label: 'Course Documents', icon: FileText },
  { id: 'similar', label: 'Similar Courses', icon: Compass },
];

export default function CourseTabNav({ activeTab, onTabChange }: CourseTabNavProps) {
  return (
    <nav
      aria-label="Course Tabs"
      className="sticky top-14 sm:top-[60px] lg:top-[70px] z-30 bg-white/95 backdrop-blur-md border-b border-slate-200 shadow-2xs"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar py-2.5">
          {TABS.map(tab => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => onTabChange(tab.id)}
                className={`flex items-center gap-1.5 px-4 py-2 text-xs sm:text-sm font-bold rounded-xl whitespace-nowrap transition cursor-pointer shrink-0 ${
                  isActive
                    ? 'bg-[#0D2348] text-white shadow-xs'
                    : 'text-slate-600 hover:text-[#0D2348] hover:bg-slate-100'
                }`}
              >
                <Icon
                  size={15}
                  className={isActive ? 'text-[#EBA51B]' : 'text-slate-400'}
                />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>
      </div>
    </nav>
  );
}
