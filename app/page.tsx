import Navbar from '@/components/frontend/Navbar';
import HeroSection from '@/components/frontend/HeroSection';
import KeyBenefitsStrip from '@/components/frontend/KeyBenefitsStrip';
import ExploreDestinations from '@/components/frontend/ExploreDestinations';
import CourseCategories from '@/components/frontend/CourseCategories';
import CourseFinder from '@/components/frontend/CourseFinder';
import WhyChooseAndProcess from '@/components/frontend/WhyChooseAndProcess';
import EnquirySection from '@/components/frontend/EnquirySection';
import Footer from '@/components/frontend/Footer';

export const revalidate = 3600; // ISR: Rebuild homepage every hour

export default function Home() {
  return (
    <div className="min-h-screen bg-[#F5F7FA] text-[#172033] flex flex-col selection:bg-[#D9A12E]/20 selection:text-[#0B2348]">
      {/* SECTION 01: NAVIGATION BAR */}
      <Navbar />

      <main className="flex-1">
        {/* SECTION 02: HERO SECTION */}
        <HeroSection />

        {/* SECTION 03: KEY BENEFITS STRIP */}
        <KeyBenefitsStrip />

        {/* SECTION 04: EXPLORE INDIA AND ABROAD */}
        <ExploreDestinations />

        {/* SECTION 05: UNDERGRADUATE COURSES */}
        <CourseCategories />

        {/* SECTION 06: COURSE FINDER */}
        <CourseFinder />

        {/* SECTION 07, 08, 09: WHY CHOOSE STUDYAXIS, HOW IT WORKS & TESTIMONIALS */}
        <WhyChooseAndProcess />

        {/* SECTION 10: ENQUIRY SECTION */}
        <EnquirySection />
      </main>

      {/* SECTION 11: FOOTER */}
      <Footer />
    </div>
  );
}