'use client';
import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { ChevronRight } from 'lucide-react';
import Navbar from '@/components/frontend/Navbar';
import Footer from '@/components/frontend/Footer';
import CollegeEnquiryModal from '@/components/college/CollegeEnquiryModal';
import MobileStickyBar from '@/components/college/MobileStickyBar';
import {
  CollegeData,
  CollegeDetailData,
  CourseData,
  FeeData,
  BrochureData,
} from '@/lib/collegeTypes';
import { cleanFeeNumber } from '@/lib/feeCalculator';

import CourseDetailHeader from './CourseDetailHeader';
import CourseTabNav, { CourseTabKey } from './CourseTabNav';
import CourseOverviewTab from './CourseOverviewTab';
import CourseFeeTab from './CourseFeeTab';
import CourseEligibilityTab from './CourseEligibilityTab';
import CourseAdmissionTab from './CourseAdmissionTab';
import CourseDocumentsTab from './CourseDocumentsTab';
import SimilarCoursesSection from './SimilarCoursesSection';
import ShareFeeModal from './ShareFeeModal';

export interface CourseDetailPageProps {
  collegeSlug: string;
  courseSlug: string;
  initialData?: {
    college: CollegeData;
    course: CourseData;
    fees: FeeData[];
    brochures: BrochureData[];
    collegeDetail: CollegeDetailData | null;
  };
}

export default function CourseDetailPage({ collegeSlug, initialData }: CourseDetailPageProps) {
  const initialCourseHasFees = Boolean(
    initialData && (
      initialData.fees.some(fee => fee.active !== false) ||
      cleanFeeNumber(initialData.course.annualFee) > 0 ||
      cleanFeeNumber(initialData.course.totalFee) > 0
    )
  );
  const college = initialData?.college || null;
  const collegeDetail = initialData?.collegeDetail || null;
  const course = initialData?.course || null;
  const fees = initialData?.fees || [];
  const brochures = initialData?.brochures || [];
  const [activeTab, setActiveTab] = useState<CourseTabKey>(initialData && !initialCourseHasFees ? 'overview' : 'fees');
  const [selectedFeeIndex, setSelectedFeeIndex] = useState(0);

  // Modals
  const [isShareModalOpen, setIsShareModalOpen] = useState(false);
  const [isEnquiryModalOpen, setIsEnquiryModalOpen] = useState(false);

  // SEO
  useEffect(() => {
    if (course && college) {
      document.title = `${course.name} at ${college.name} — Fees, Eligibility, Admissions | StudyAxis`;
      const metaDesc = document.querySelector('meta[name="description"]');
      if (metaDesc) {
        metaDesc.setAttribute(
          'content',
          `Course information for ${course.name} at ${college.name}, including published fees, eligibility and admission details.`
        );
      }
      // SEO canonical tag
      const canonicalUrl = `https://studyaxis.in/college/${college.slug || college._id}/courses/${course.slug || course._id}`;
      let canonicalLink = document.querySelector('link[rel="canonical"]');
      if (!canonicalLink) {
        canonicalLink = document.createElement('link');
        canonicalLink.setAttribute('rel', 'canonical');
        document.head.appendChild(canonicalLink);
      }
      canonicalLink.setAttribute('href', canonicalUrl);
    }
  }, [course, college]);

  if (!college || !course) {
    return (
      <div className="min-h-screen bg-slate-50 flex flex-col">
        <Navbar />
        <div className="flex-1 flex items-center justify-center px-4 py-20">
          <div className="max-w-md w-full bg-white rounded-3xl p-8 border border-slate-200 shadow-xl text-center space-y-4">
            <div className="w-16 h-16 rounded-2xl bg-slate-100 flex items-center justify-center mx-auto text-3xl">
              🎓
            </div>
            <h1 className="text-xl font-extrabold text-slate-900">
              Programme Not Found
            </h1>
            <p className="text-xs sm:text-sm text-slate-500 leading-relaxed">
              The course you requested could not be located or may have been modified.
            </p>
            <div className="pt-2">
              <Link
                href={`/college/${collegeSlug}/courses`}
                className="inline-flex items-center justify-center bg-[#0D2348] hover:bg-[#153466] text-white font-bold text-xs py-2.5 px-6 rounded-xl transition"
              >
                Browse All College Courses
              </Link>
            </div>
          </div>
        </div>
        <Footer />
      </div>
    );
  }

  const primaryFee = fees[selectedFeeIndex] || fees[0] || null;
  const canonicalCollegeSlug = college.slug || college._id;

  // Schema.org Course JSON-LD
  const courseJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Course',
    name: course.name,
    description: course.description || undefined,
    provider: {
      '@type': 'CollegeOrUniversity',
      name: college.name,
      sameAs: college.website || undefined,
    },
    educationalCredentialAwarded: course.degreeType || undefined,
    timeRequired: course.duration || undefined,
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 selection:bg-[#EBA51B]/20 selection:text-[#0D2348]">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(courseJsonLd) }}
      />

      <Navbar />

      {/* ── BREADCRUMBS ── */}
      <nav aria-label="Breadcrumb" className="bg-white border-b border-slate-200/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-2.5">
          <ol className="flex items-center gap-1.5 text-[13px] text-slate-600 flex-wrap">
            <li>
              <Link href="/" className="hover:text-[#0D2348] transition">
                Home
              </Link>
            </li>
            <ChevronRight size={12} className="text-slate-500" />
            <li>
              <Link
                href={college.type === 'india' ? '/india' : '/abroad'}
                className="hover:text-[#0D2348] transition"
              >
                Study in {college.type === 'india' ? 'India' : 'Abroad'}
              </Link>
            </li>
            {college.city && (
              <>
                <ChevronRight size={12} className="text-slate-300" />
                <li>
                  <Link
                    href={`/search?city=${encodeURIComponent(college.city)}`}
                    className="hover:text-[#0D2348] transition"
                  >
                    {college.city}
                  </Link>
                </li>
              </>
            )}
            <ChevronRight size={12} className="text-slate-300" />
            <li>
              <Link href={`/college/${canonicalCollegeSlug}`} className="hover:text-[#0D2348] transition truncate max-w-[150px] sm:max-w-none">
                {college.name}
              </Link>
            </li>
            <ChevronRight size={12} className="text-slate-300" />
            <li>
              <Link href={`/college/${canonicalCollegeSlug}/courses`} className="hover:text-[#0D2348] transition">
                Courses
              </Link>
            </li>
            <ChevronRight size={12} className="text-slate-300" />
            <li className="font-semibold text-slate-800 truncate max-w-[180px] sm:max-w-none">
              {course.name}
            </li>
          </ol>
        </div>
      </nav>

      {/* ── COURSE HEADER ── */}
      <CourseDetailHeader
        course={course}
        college={college}
        fee={primaryFee}
        onShareClick={() => setIsShareModalOpen(true)}
        onEnquireClick={() => setIsEnquiryModalOpen(true)}
      />

      {/* ── COURSE TAB NAVIGATION ── */}
      <CourseTabNav
        activeTab={activeTab}
        onTabChange={tab => {
          setActiveTab(tab);
          const el = document.getElementById('tab-content');
          if (el) {
            const offset = 120;
            const bodyRect = document.body.getBoundingClientRect().top;
            const elementRect = el.getBoundingClientRect().top;
            const elementPosition = elementRect - bodyRect;
            const offsetPosition = elementPosition - offset;
            window.scrollTo({ top: offsetPosition, behavior: 'smooth' });
          }
        }}
      />

      {/* ── TAB CONTENT ── */}
      <main id="tab-content" className={`mx-auto grid max-w-7xl gap-6 px-4 py-6 sm:px-6 lg:px-8 lg:py-8 ${activeTab === 'fees' ? 'lg:grid-cols-1' : 'lg:grid-cols-[minmax(0,1fr)_270px]'}`}>
        <div className="min-w-0 space-y-10">
        {activeTab === 'overview' && (
          <CourseOverviewTab
            course={course}
            college={college}
            onEnquire={() => setIsEnquiryModalOpen(true)}
            onViewFees={() => setActiveTab('fees')}
          />
        )}

        {activeTab === 'fees' && (
          <CourseFeeTab
            course={course}
            college={college}
            fees={fees}
            brochures={brochures}
            selectedFeeIndex={selectedFeeIndex}
            onSelectFeeIndex={setSelectedFeeIndex}
            onShareClick={() => setIsShareModalOpen(true)}
            onEnquire={() => setIsEnquiryModalOpen(true)}
          />
        )}

        {activeTab === 'eligibility' && (
          <CourseEligibilityTab
            course={course}
            onEnquire={() => setIsEnquiryModalOpen(true)}
          />
        )}

        {activeTab === 'admission' && (
          <CourseAdmissionTab
            course={course}
            college={college}
            admissionSteps={collegeDetail?.admissionSteps}
            onEnquire={() => setIsEnquiryModalOpen(true)}
          />
        )}

        {activeTab === 'documents' && <CourseDocumentsTab brochures={brochures} />}

        {activeTab === 'similar' && (
          <SimilarCoursesSection
            courseId={course._id}
            collegeId={college._id}
            courseName={course.name}
            onEnquire={() => setIsEnquiryModalOpen(true)}
          />
        )}

        {/* Always display Similar Courses recommendation section at the bottom of overview & fees tabs */}
        {activeTab !== 'similar' && (
          <div className="pt-6 border-t border-slate-200">
            <SimilarCoursesSection
              courseId={course._id}
              collegeId={college._id}
              courseName={course.name}
              onEnquire={() => setIsEnquiryModalOpen(true)}
            />
          </div>
        )}
        </div>

        {activeTab !== 'fees' && <aside className="hidden space-y-4 lg:block">
          <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <h2 className="text-base font-black text-[#10294F]">At a Glance</h2>
            <div className="mt-4 divide-y divide-slate-100 text-sm">
              {[
                ['Course Level', course.courseType],
                ['Degree Type', course.degreeType],
                ['Duration', course.duration],
                ['Stream', course.mainCategory || course.stream],
                ['Eligibility', course.eligibility],
              ].filter(([, value]) => value).map(([label, value]) => <div key={label} className="flex items-start justify-between gap-3 py-3"><span className="text-slate-500">{label}</span><span className="text-right font-bold text-[#10294F]">{value}</span></div>)}
            </div>
          </section>
          {(course.entranceExam || course.seats) && <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <h2 className="text-base font-black text-[#10294F]">Key Highlights</h2>
            <ul className="mt-4 space-y-3 text-sm text-slate-600">
              {course.entranceExam && <li>Entrance exam: <strong className="text-[#10294F]">{course.entranceExam}</strong></li>}
              {course.seats && <li>Approved seats: <strong className="text-[#10294F]">{course.seats}</strong></li>}
            </ul>
          </section>}
        </aside>}
      </main>

      <Footer />

      {/* Share Fee Modal */}
      <ShareFeeModal
        isOpen={isShareModalOpen}
        onClose={() => setIsShareModalOpen(false)}
        college={college}
        course={course}
        fee={primaryFee}
      />

      {/* Enquiry Modal */}
      <CollegeEnquiryModal
        isOpen={isEnquiryModalOpen}
        onClose={() => setIsEnquiryModalOpen(false)}
        collegeName={college.name}
        collegeCity={college.city}
        initialCourseName={course.name}
        availableCourses={[course.name]}
      />

      {/* Mobile Sticky CTA Bar */}
      <MobileStickyBar
        collegeName={college.name}
        phoneNumber={college.phoneNumber}
        onEnquireClick={() => setIsEnquiryModalOpen(true)}
      />
    </div>
  );
}
