'use client';
import { useState, useEffect, useMemo, useRef } from 'react';
import { SectionVisibilityData } from '@/lib/collegeTypes';

interface StickyCollegeNavProps {
  onEnquireClick?: () => void;
  sectionVisibility?: SectionVisibilityData;
  sectionOrder?: string[];
}

export default function StickyCollegeNav({
  sectionVisibility = {},
  sectionOrder,
}: StickyCollegeNavProps) {
  const [activeSection, setActiveSection] = useState(
    sectionVisibility.courses !== false ? 'courses' : 'overview'
  );
  const navRef = useRef<HTMLElement>(null);

  const baseItems = useMemo(
    () => [
      { key: 'courses', id: 'courses', label: 'Courses & Fees', visible: sectionVisibility.courses !== false },
      { key: 'admission', id: 'admissions', label: 'Admissions', visible: sectionVisibility.admission !== false },
      { key: 'campus', id: 'campuses', label: 'Campuses', visible: sectionVisibility.campus !== false },
      { key: 'facilities', id: 'facilities', label: 'Facilities', visible: sectionVisibility.facilities !== false },
      { key: 'gallery', id: 'gallery', label: 'Gallery', visible: sectionVisibility.gallery !== false },
      { key: 'brochures', id: 'brochures', label: 'Downloads', visible: sectionVisibility.brochures !== false },
      { key: 'location', id: 'location', label: 'Location', visible: sectionVisibility.location !== false },
      { key: 'faq', id: 'faqs', label: 'FAQs', visible: sectionVisibility.faq !== false },
    ],
    [sectionVisibility]
  );

  const navItems = useMemo(() => {
    const visibleItems = baseItems.filter((item) => item.visible);
    const priorityRank = (key: string) => {
      if (key === 'courses') return 0;
      return 1;
    };

    return [...visibleItems].sort((a, b) => {
      const rankDiff = priorityRank(a.key) - priorityRank(b.key);
      if (rankDiff !== 0) return rankDiff;
      if (!sectionOrder || sectionOrder.length === 0) return 0;
      const idxA = sectionOrder.indexOf(a.key);
      const idxB = sectionOrder.indexOf(b.key);
      if (idxA === -1 && idxB === -1) return 0;
      if (idxA === -1) return 1;
      if (idxB === -1) return -1;
      return idxA - idxB;
    });
  }, [baseItems, sectionOrder]);

  const getStickyBottomOffset = () => {
    if (typeof window === 'undefined') return 120;
    const isMobile = window.innerWidth < 768;
    const el = navRef.current;
    if (!el) return isMobile ? 104 : 118;

    const computedTop = parseFloat(window.getComputedStyle(el).top);
    const stickyTop = Number.isFinite(computedTop) ? computedTop : isMobile ? 56 : 70;
    const navHeight = el.offsetHeight || 44;
    return stickyTop + navHeight;
  };

  useEffect(() => {
    const handleScroll = () => {
      const threshold = getStickyBottomOffset() + 24;
      let currentActive = navItems[0]?.id || 'courses';

      for (const item of navItems) {
        const el = document.getElementById(item.id);
        if (el) {
          const rect = el.getBoundingClientRect();
          if (rect.top <= threshold && rect.bottom > threshold - 60) {
            currentActive = item.id;
          }
        }
      }
      setActiveSection(currentActive);
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    handleScroll();
    return () => window.removeEventListener('scroll', handleScroll);
  }, [navItems]);

  const scrollToSection = (id: string) => {
    setActiveSection(id);
    const target = document.getElementById(id);
    if (target) {
      const headerOffset = getStickyBottomOffset() + 12;
      const elementPosition = target.getBoundingClientRect().top;
      const offsetPosition = elementPosition + window.pageYOffset - headerOffset;
      window.scrollTo({
        top: Math.max(0, offsetPosition),
        behavior: 'smooth',
      });
    }
  };

  if (navItems.length === 0) return null;

  return (
    <nav
      ref={navRef}
      aria-label="College Section Navigation"
      className="sticky top-14 sm:top-[60px] lg:top-[70px] z-30 w-full bg-white/95 backdrop-blur-md border-b border-[#E5EAF0]"
    >
      <div className="max-w-[1240px] mx-auto px-4 sm:px-6 lg:px-8">
        {/* Horizontally scrollable on mobile & clean single row on desktop */}
        <div className="flex items-center gap-5 sm:gap-7 lg:gap-8 overflow-x-auto scrollbar-hide">
          {navItems.map((item) => {
            const isActive = activeSection === item.id;
            return (
              <button
                key={item.id}
                type="button"
                data-section-id={item.id}
                onClick={() => scrollToSection(item.id)}
                className={`py-2.5 sm:py-3 text-xs sm:text-[13px] whitespace-nowrap border-b-2 transition cursor-pointer shrink-0 ${
                  isActive
                    ? 'border-[#10284B] text-[#10284B] font-bold'
                    : 'border-transparent text-[#526174] hover:text-[#10284B] font-medium'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </div>
      </div>
    </nav>
  );
}
