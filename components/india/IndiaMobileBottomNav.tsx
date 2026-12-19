'use client';
import { useState } from 'react';
import { Compass, GraduationCap, FileText } from 'lucide-react';

export default function IndiaMobileBottomNav() {
  const [activeTab, setActiveTab] = useState<'discover' | 'courses' | 'admissions'>('discover');

  const handleDiscover = () => {
    setActiveTab('discover');
    const el = document.getElementById('featured-colleges') || document.getElementById('hero-search');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const handleCourses = () => {
    setActiveTab('courses');
    const el = document.getElementById('hero-search') || document.getElementById('hero-section');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const handleAdmissions = () => {
    setActiveTab('admissions');
    const el = document.getElementById('enquiry');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <div className="lg:hidden">
      {/* Fixed Mobile Bottom Navigation Bar */}
      <nav
        aria-label="StudyAxis Mobile Quick Navigation"
        className="fixed bottom-0 left-0 right-0 z-40 bg-white/95 dark:bg-[#0B2348]/95 backdrop-blur-md border-t border-[#E5EAF1] dark:border-[#1E3A66] shadow-md py-1.5 px-6 flex items-center justify-around transition-colors"
      >
        <button
          type="button"
          onClick={handleDiscover}
          className={`flex flex-col items-center gap-1 text-[11px] font-bold transition-colors cursor-pointer py-1 px-3 ${
            activeTab === 'discover'
              ? 'text-[#0D2348] dark:text-[#EBA51B]'
              : 'text-[#64748B] dark:text-slate-300 hover:text-[#0D2348] dark:hover:text-white'
          }`}
        >
          <Compass
            size={18}
            className={activeTab === 'discover' ? 'text-[#EBA51B]' : 'text-[#64748B] dark:text-slate-400'}
          />
          <span>Discover</span>
        </button>

        <button
          type="button"
          onClick={handleCourses}
          className={`flex flex-col items-center gap-1 text-[11px] font-bold transition-colors cursor-pointer py-1 px-3 ${
            activeTab === 'courses'
              ? 'text-[#0D2348] dark:text-[#EBA51B]'
              : 'text-[#64748B] dark:text-slate-300 hover:text-[#0D2348] dark:hover:text-white'
          }`}
        >
          <GraduationCap
            size={18}
            className={activeTab === 'courses' ? 'text-[#EBA51B]' : 'text-[#64748B] dark:text-slate-400'}
          />
          <span>Courses</span>
        </button>

        <button
          type="button"
          onClick={handleAdmissions}
          className={`flex flex-col items-center gap-1 text-[11px] font-bold transition-colors cursor-pointer py-1 px-3 ${
            activeTab === 'admissions'
              ? 'text-[#0D2348] dark:text-[#EBA51B]'
              : 'text-[#64748B] dark:text-slate-300 hover:text-[#0D2348] dark:hover:text-white'
          }`}
        >
          <FileText
            size={18}
            className={activeTab === 'admissions' ? 'text-[#EBA51B]' : 'text-[#64748B] dark:text-slate-400'}
          />
          <span>Admissions</span>
        </button>
      </nav>
    </div>
  );
}
