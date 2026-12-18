'use client';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import axios from 'axios';
import Link from 'next/link';
import Navbar from '@/components/frontend/Navbar';
import Footer from '@/components/frontend/Footer';
import { ChevronRight } from 'lucide-react';
import {
  CollegeData,
  CourseData,
  FeeData,
  MediaData,
  BrochureData,
  CampusData,
  CollegeDetailData,
} from '@/lib/collegeTypes';

import CollegeHero from '@/components/college/CollegeHero';
import FeaturedCollegesSection from '@/components/india/FeaturedCollegesSection';
import { isSuitableCollegeCampusImage } from '@/components/college/CollegeImage';
import QuickInfoBar from '@/components/college/QuickInfoBar';
import StickyCollegeNav from '@/components/college/StickyCollegeNav';
import CoursesSection from '@/components/college/CoursesSection';
import AdmissionSection from '@/components/college/AdmissionSection';
import CampusFacilitiesSection from '@/components/college/CampusFacilitiesSection';
import CampusGallerySection from '@/components/college/CampusGallerySection';
import BrochuresSection from '@/components/college/BrochuresSection';
import LocationSection from '@/components/college/LocationSection';
import CollegeFaqSection from '@/components/college/CollegeFaqSection';
import CollegeEnquiryModal from '@/components/college/CollegeEnquiryModal';
import MobileStickyBar from '@/components/college/MobileStickyBar';
import BackToTopButton from '@/components/college/BackToTopButton';

interface CollegeDetailInitialData {
  college: CollegeData;
  courses: CourseData[];
  fees: FeeData[];
  media: MediaData[];
  brochures: BrochureData[];
  campuses: CampusData[];
  detail: CollegeDetailData | null;
}

export default function CollegeDetailPage({ slug, initialData }: { slug: string; initialData?: CollegeDetailInitialData }) {
  const router = useRouter();

  const [college] = useState<CollegeData | null>(initialData?.college || null);
  const [courses] = useState<CourseData[]>(initialData?.courses || []);
  const [fees] = useState<FeeData[]>(initialData?.fees || []);
  const [media] = useState<MediaData[]>(initialData?.media || []);
  const [brochures] = useState<BrochureData[]>(initialData?.brochures || []);
  const [campuses] = useState<CampusData[]>(initialData?.campuses || []);
  const [detail] = useState<CollegeDetailData | null>(initialData?.detail || null);

  const [isSaved, setIsSaved] = useState(false);
  const [savingWishlist, setSavingWishlist] = useState(false);

  const [isEnquiryModalOpen, setIsEnquiryModalOpen] = useState(false);
  const [selectedCourseForEnquiry, setSelectedCourseForEnquiry] = useState('');

  useEffect(() => {
    const studentToken = localStorage.getItem('studentToken');
    if (!studentToken || !college) return;
    axios.get('/api/student/dashboard', { headers: { Authorization: `Bearer ${studentToken}` } })
      .then((response) => {
        const saved = response.data.user?.savedColleges?.some((item: { _id: string }) => item._id === college._id);
        setIsSaved(Boolean(saved));
      })
      .catch(() => {});
  }, [college]);

  useEffect(() => {
    if (college) {
      document.title = `${college.metaTitle || college.name} — Courses, Fees & Admissions | StudyAxis`;
      const metaDesc = document.querySelector('meta[name="description"]');
      if (metaDesc) {
        metaDesc.setAttribute(
          'content',
          college.metaDescription ||
            `${college.name} undergraduate admissions, courses, fee structures, eligibility criteria, and campus facilities in ${college.city || 'India'}.`
        );
      }

      const canonicalUrl = `https://studyaxis.in/college/${college.slug || slug}`;
      let canonicalLink = document.querySelector('link[rel="canonical"]');
      if (!canonicalLink) {
        canonicalLink = document.createElement('link');
        canonicalLink.setAttribute('rel', 'canonical');
        document.head.appendChild(canonicalLink);
      }
      canonicalLink.setAttribute('href', canonicalUrl);
    }
  }, [college, slug]);

  const handleToggleSave = async () => {
    const studentToken = localStorage.getItem('studentToken');
    if (!studentToken || !college) {
      router.push('/student/login');
      return;
    }
    setSavingWishlist(true);
    try {
      await axios.post(
        '/api/student/save-college',
        {
          collegeId: college._id,
          action: isSaved ? 'remove' : 'save',
        },
        { headers: { Authorization: `Bearer ${studentToken}` } }
      );
      setIsSaved(!isSaved);
    } catch {
      alert('Failed to update wishlist. Please sign in again.');
      router.push('/student/login');
    } finally {
      setSavingWishlist(false);
    }
  };

  const handleOpenEnquiry = (courseName?: string) => {
    setSelectedCourseForEnquiry(courseName || '');
    setIsEnquiryModalOpen(true);
  };

  if (!college) {
    return (
      <div className="min-h-screen bg-[#F8FAFC] flex flex-col">
        <Navbar />
        <div className="flex-1 flex items-center justify-center px-4 py-20">
          <div className="max-w-md w-full bg-white rounded-2xl p-8 border border-slate-200 text-center space-y-4">
            <h1 className="text-xl font-extrabold text-[#0B2348]">Institution Not Found</h1>
            <p className="text-xs sm:text-sm text-slate-500 leading-relaxed">
              The college you requested could not be located or may have been updated. Explore top accredited colleges across India.
            </p>
            <div className="pt-2">
              <Link
                href="/india"
                className="inline-flex items-center justify-center bg-[#0B2348] hover:bg-[#071832] text-white font-bold text-xs py-2.5 px-6 rounded-lg transition"
              >
                Browse Colleges in India
              </Link>
            </div>
          </div>
        </div>
        <Footer />
      </div>
    );
  }

  const visibility = detail?.sectionVisibility || {
    hero: true,
    quickInfo: true,
    about: true,
    courses: true,
    admission: true,
    campus: true,
    gallery: true,
    brochures: true,
    location: true,
    faq: true,
    relatedColleges: true,
  };

  const headings = detail?.sectionHeadings || {};

  const isLogoLike = (url?: string) =>
    Boolean(url && (url.toLowerCase().includes('logo') || url.toLowerCase().includes('icon')));

  const hasGallery =
    visibility.gallery !== false &&
    (media.some((m) => {
      const u = m.mediaUrl || m.url;
      return Boolean(u && !isLogoLike(u));
    }) ||
      (Boolean(college.image) && !isLogoLike(college.image)) ||
      (Boolean(college.banner) && !isLogoLike(college.banner)));

  const hasPublishedFaqs =
    visibility.faq !== false &&
    (detail?.faqs || []).some((f) => f.enabled !== false && Boolean(f.question) && Boolean(f.answer));

  const publishedFacilitiesCount = (detail?.facilities || []).filter(
    (f) => f.enabled === true
  ).length;
  const activeCampuses = campuses.filter((c) => c.active !== false);
  const hasPublishedCampusOrFacilities =
    visibility.campus !== false &&
    (publishedFacilitiesCount > 0 || activeCampuses.length > 0);

  const navVisibility = {
    ...visibility,
    courses: visibility.courses !== false && courses.length > 0,
    campus: visibility.campus !== false && activeCampuses.length > 0,
    facilities: visibility.campus !== false && publishedFacilitiesCount > 0,
    gallery: hasGallery,
    faq: hasPublishedFaqs,
  };

  const heroGalleryImage = media
    .map((item) => item.mediaUrl || item.url)
    .find((url) => isSuitableCollegeCampusImage(url));

  const hasBrochures =
    visibility.brochures !== false &&
    ((brochures && brochures.length > 0) ||
      Boolean(college.brochureUrl) ||
      Boolean(college.prospectusUrl));

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'CollegeOrUniversity',
    name: college.name,
    url: college.website || `https://studyaxis.in/college/${college.slug || slug}`,
    address: {
      '@type': 'PostalAddress',
      addressLocality: college.city,
      addressRegion: college.state,
      addressCountry: college.country || 'IN',
    },
    ...(college.established ? { foundingDate: college.established } : {}),
    ...(college.image ? { image: college.image } : {}),
    ...(college.description ? { description: college.description.slice(0, 300) } : {}),
  };

  const availableCourseNames = courses.map((c) => c.name).filter(Boolean);

  return (
    <div className="min-h-screen bg-[#F5F7FA] text-[#172033] selection:bg-[#EBA51B]/20 selection:text-[#0B2348] pb-20 md:pb-0">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      {/* 1. Global Navbar */}
      <Navbar />

      {/* 2. Breadcrumb */}
      <nav aria-label="Breadcrumb" className="bg-white border-b border-slate-200/80">
        <div className="max-w-[1240px] mx-auto px-4 sm:px-6 lg:px-8 py-2">
          <ol
            className="flex items-center gap-1.5 text-xs text-slate-500 flex-wrap"
            itemScope
            itemType="https://schema.org/BreadcrumbList"
          >
            <li itemProp="itemListElement" itemScope itemType="https://schema.org/ListItem">
              <Link href="/" className="hover:text-[#0B2348] transition" itemProp="item">
                <span itemProp="name">Home</span>
              </Link>
              <meta itemProp="position" content="1" />
            </li>
            <ChevronRight size={12} className="text-slate-300" />
            <li itemProp="itemListElement" itemScope itemType="https://schema.org/ListItem">
              <Link
                href={college.type === 'india' ? '/india' : '/abroad'}
                className="hover:text-[#0B2348] transition"
                itemProp="item"
              >
                <span itemProp="name">
                  Study in {college.type === 'india' ? 'India' : 'Abroad'}
                </span>
              </Link>
              <meta itemProp="position" content="2" />
            </li>
            {college.city && (
              <>
                <ChevronRight size={12} className="text-slate-300" />
                <li itemProp="itemListElement" itemScope itemType="https://schema.org/ListItem">
                  <Link
                    href={`/search?city=${encodeURIComponent(college.city)}`}
                    className="hover:text-[#0B2348] transition"
                    itemProp="item"
                  >
                    <span itemProp="name">{college.city}</span>
                  </Link>
                  <meta itemProp="position" content="3" />
                </li>
              </>
            )}
            <ChevronRight size={12} className="text-slate-300" />
            <li className="font-semibold text-[#0B2348] truncate max-w-[210px] sm:max-w-none">
              {college.name}
            </li>
          </ol>
        </div>
      </nav>

      {/* 3. Compact College Hero */}
      {visibility.hero !== false && (
        <CollegeHero
          college={{ ...college, image: heroGalleryImage || college.image, heroConfig: detail?.heroConfig }}
          coursesCount={courses.length}
          onEnquireClick={() => handleOpenEnquiry()}
          isSaved={isSaved}
          onToggleSave={handleToggleSave}
          savingWishlist={savingWishlist}
        />
      )}

      {/* 4. Compact College Information Strip */}
      {visibility.quickInfo !== false && (
        <QuickInfoBar college={college} coursesCount={courses.length} courses={courses} />
      )}

      {/* Minimal Sticky Navigation */}
      <StickyCollegeNav
        onEnquireClick={() => handleOpenEnquiry()}
        sectionVisibility={navVisibility}
        sectionOrder={detail?.sectionOrder}
      />

      {/* Main Content */}
      <main className="max-w-[1240px] mx-auto px-4 sm:px-6 lg:px-8 py-5 sm:py-7 space-y-10 sm:space-y-12">
        {/* 5. Courses & Programmes: primary discovery task */}
        {visibility.courses !== false && courses.length > 0 && (
          <CoursesSection
            college={college}
            courses={courses}
            fees={fees}
            title={headings.coursesTitle}
            subtitle={headings.coursesSubtitle}
            initialCoursesCount={detail?.initialCoursesCount}
            onEnquireCourse={(courseName) => handleOpenEnquiry(courseName)}
          />
        )}

        {/* 6. Admissions */}
        {visibility.admission !== false && (
          <AdmissionSection
            college={college}
            detail={detail}
            title={headings.admissionTitle}
            subtitle={headings.admissionSubtitle}
            onEnquireClick={() => handleOpenEnquiry()}
          />
        )}

        {/* 9. Campus & Facilities (Only when Admin-published facilities or campuses exist) */}
        {hasPublishedCampusOrFacilities && (
          <CampusFacilitiesSection
            college={college}
            detail={detail}
            campuses={activeCampuses}
            title={headings.campusTitle}
            subtitle={headings.campusSubtitle}
          />
        )}

        {/* 10. Campus Gallery */}
        {hasGallery && (
          <CampusGallerySection
            college={college}
            media={media}
            title={headings.galleryTitle}
            subtitle={headings.gallerySubtitle}
          />
        )}

        {/* 11. Brochures & Downloads */}
        {hasBrochures && (
          <BrochuresSection
            college={college}
            brochures={brochures}
            title={headings.brochuresTitle}
            subtitle={headings.brochuresSubtitle}
          />
        )}

        {/* 12. Location & Contact */}
        {visibility.location !== false && (
          <LocationSection
            college={college}
            detail={detail}
            title={headings.locationTitle}
            campus={campuses[0]}
          />
        )}

        {/* 13. FAQs (Only when published FAQs exist) */}
        {hasPublishedFaqs && (
          <CollegeFaqSection
            college={college}
            detail={detail}
            title={headings.faqTitle}
            onEnquireClick={() => handleOpenEnquiry()}
          />
        )}

        {/* 14. Explore Other Colleges */}
        {visibility.relatedColleges !== false && (
          <FeaturedCollegesSection
            excludeCollegeId={college._id}
            heading={`Similar Colleges in ${college.city || 'India'}`}
            description="Explore other featured institutions and their programmes."
            onEnquire={(collegeName) => handleOpenEnquiry(collegeName)}
          />
        )}
      </main>

      {/* 15. Existing Footer */}
      <Footer />

      <CollegeEnquiryModal
        isOpen={isEnquiryModalOpen}
        onClose={() => setIsEnquiryModalOpen(false)}
        collegeName={college.name}
        collegeCity={college.city}
        initialCourseName={selectedCourseForEnquiry}
        availableCourses={availableCourseNames}
      />

      <MobileStickyBar
        collegeName={college.name}
        phoneNumber={college.phoneNumber}
        onEnquireClick={() => handleOpenEnquiry()}
      />

      <BackToTopButton />
    </div>
  );
}
