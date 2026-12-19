'use client';

import { useState } from 'react';
import Navbar from '@/components/frontend/Navbar';
import Footer from '@/components/frontend/Footer';
import IndiaHero from '@/components/india/IndiaHero';
import FeaturedCollegesSection, { CarouselSettings, College } from '@/components/india/FeaturedCollegesSection';
import HowStudyAxisHelps from '@/components/india/HowStudyAxisHelps';
import IndiaEnquirySection from '@/components/india/IndiaEnquirySection';
import IndiaFAQSection from '@/components/india/IndiaFAQSection';
import IndiaMobileBottomNav from '@/components/india/IndiaMobileBottomNav';

export default function IndiaPageClient({ initialColleges, initialCarouselSettings }: { initialColleges: College[]; initialCarouselSettings: CarouselSettings }) {
  const [prefilledCollege, setPrefilledCollege] = useState('');
  const [prefilledCity, setPrefilledCity] = useState('');
  const [filterCity, setFilterCity] = useState('');
  const [filterCourse, setFilterCourse] = useState('');

  const handleEnquireFromCard = (collegeName: string, city: string) => {
    setPrefilledCollege(collegeName);
    setPrefilledCity(city);
    const enquiry = document.getElementById('enquiry');
    if (enquiry) enquiry.scrollIntoView({ behavior: 'smooth', block: 'start' });
    else window.location.assign('/india#enquiry');
  };
  const handleResetFilters = () => { setFilterCity(''); setFilterCourse(''); };

  return (
    <div className="min-h-screen bg-white dark:bg-[#071832] text-[#17243B] dark:text-slate-100 flex flex-col font-sans selection:bg-[#EBA51B]/20 selection:text-[#0D2348] pb-16 lg:pb-0 transition-colors">
      <Navbar />
      <main className="flex-1">
        <IndiaHero currentCity={filterCity} currentCourse={filterCourse} onSearchChange={(filters) => { setFilterCity(filters.city); setFilterCourse(filters.course); }} onResetFilters={handleResetFilters} />
        <FeaturedCollegesSection initialColleges={initialColleges} initialSettings={initialCarouselSettings} filterCity={filterCity} filterCourse={filterCourse} onResetFilters={handleResetFilters} onEnquire={handleEnquireFromCard} />
        <HowStudyAxisHelps />
        <IndiaEnquirySection prefilledCollege={prefilledCollege} prefilledCity={prefilledCity} />
        <IndiaFAQSection />
      </main>
      <IndiaMobileBottomNav />
      <Footer />
    </div>
  );
}
