'use client';
import { useState, useEffect, useRef } from 'react';
import Image from 'next/image';
import {
  Users,
  Building2,
  Banknote,
  PlaneTakeoff,
  Headphones,
  Search,
  Bookmark,
  FileText,
  PhoneCall,
  Star,
  ChevronLeft,
  ChevronRight,
  Quote,
  ShieldCheck,
  GraduationCap,
  ReceiptText,
} from 'lucide-react';
import axios from 'axios';

interface TestimonialItem {
  _id?: string;
  name: string;
  content?: string;
  message?: string;
  photo?: string;
  avatar?: string;
  courseName?: string;
  college?: string;
  rating?: number;
  isActive?: boolean;
}

const WHY_CHOOSE_ITEMS = [
  {
    icon: Users,
    title: 'Personalised Career Guidance',
    desc: 'Understand your interests and explore suitable courses.',
  },
  {
    icon: Building2,
    title: 'College Shortlisting',
    desc: 'Explore available colleges based on your preferences.',
  },
  {
    icon: Banknote,
    title: 'Fee Transparency',
    desc: 'Review available fee structures before deciding.',
  },
  {
    icon: PlaneTakeoff,
    title: 'Study Abroad Guidance',
    desc: 'Explore international education opportunities.',
  },
  {
    icon: Headphones,
    title: 'End-to-End Support',
    desc: 'Assistance from course selection to admission.',
  },
];

const STEPS = [
  {
    step: '01',
    icon: Search,
    title: 'Explore Courses & Colleges',
    desc: 'Browse hundreds of verified undergraduate programmes across India and abroad.',
  },
  {
    step: '02',
    icon: Bookmark,
    title: 'Shortlist Your Preferred Options',
    desc: 'Filter by stream, location, budget and institutional accreditations.',
  },
  {
    step: '03',
    icon: FileText,
    title: 'Submit an Admission Enquiry',
    desc: 'Share your academic interests and target universities with our counselling team.',
  },
  {
    step: '04',
    icon: PhoneCall,
    title: 'Connect with StudyAxis for Guidance',
    desc: 'Receive personalised guidance, documentation support and direct seat booking.',
  },
];

// Verified Service Highlights (Factual metrics matching StudyAxis platform data)
const SERVICE_HIGHLIGHTS = [
  {
    icon: GraduationCap,
    stat: '200+ Courses',
    title: 'Verified Programmes',
    desc: 'Engineering, Medical, Allied Health, Management & Computer Applications.',
  },
  {
    icon: ShieldCheck,
    stat: '100% Free',
    title: 'Career Counselling',
    desc: 'Zero consultation charges for admission shortlisting and student guidance.',
  },
  {
    icon: Building2,
    stat: 'Direct Connect',
    title: 'Partner Institutions',
    desc: 'Premier institutions in Mangalore, Bangalore, Chennai and international hubs.',
  },
  {
    icon: ReceiptText,
    stat: 'Transparent',
    title: 'Approved Fee Structures',
    desc: 'Direct access to official fee structures, instalments and scholarship details.',
  },
];

export default function WhyChooseAndProcess() {
  const [testimonials, setTestimonials] = useState<TestimonialItem[]>([]);
  const [carouselIndex, setCarouselIndex] = useState(0);
  const [mobileIndex, setMobileIndex] = useState(0);
  const touchStartX = useRef<number | null>(null);

  useEffect(() => {
    axios
      .get<TestimonialItem[]>('/api/testimonials')
      .then((res) => {
        const raw = Array.isArray(res.data) ? res.data : [];
        // Strict filter: only genuine, active testimonials with meaningful content, excluding dev dummy entries
        const verified = raw.filter(
          (t) =>
            t.isActive !== false &&
            t.content &&
            typeof t.content === 'string' &&
            t.content.trim().length >= 15 &&
            t.name &&
            t.name.toLowerCase() !== 'tetmo'
        );
        setTestimonials(verified);
      })
      .catch(() => {});
  }, []);

  const handlePrev = () => {
    setCarouselIndex((prev) => (prev > 0 ? prev - 1 : 0));
  };

  const handleNext = () => {
    const maxIdx = Math.max(0, testimonials.length - 2);
    setCarouselIndex((prev) => (prev < maxIdx ? prev + 1 : prev));
  };

  const handleMobilePrev = () => {
    setMobileIndex((prev) => (prev > 0 ? prev - 1 : 0));
  };

  const handleMobileNext = () => {
    setMobileIndex((prev) => (prev < testimonials.length - 1 ? prev + 1 : prev));
  };

  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartX.current = e.touches[0].clientX;
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (touchStartX.current === null) return;
    const diff = touchStartX.current - e.changedTouches[0].clientX;
    if (diff > 45 && mobileIndex < testimonials.length - 1) {
      setMobileIndex((prev) => prev + 1);
    } else if (diff < -45 && mobileIndex > 0) {
      setMobileIndex((prev) => prev - 1);
    }
    touchStartX.current = null;
  };

  return (
    <section id="why-choose" className="pt-4 pb-4 sm:pt-5 sm:pb-5 lg:pt-6 lg:pb-6 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto">
        {/* ── ROW 1: TWO BALANCED COLUMNS ── */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 lg:gap-6 items-start">
          
          {/* LEFT COLUMN: Why Choose StudyAxis? (5 cols on lg) */}
          <div className="lg:col-span-5 bg-white rounded-2xl sm:rounded-3xl border border-[#E5E9F0] p-4 sm:p-5 lg:p-6 shadow-sm flex flex-col">
            <div>
              <h2 className="text-xl sm:text-2xl lg:text-3xl font-black text-[#0B2348] tracking-tight">
                Why Choose StudyAxis?
              </h2>
              {/* Gold Accent Bar */}
              <div className="w-10 sm:w-12 h-1 bg-[#D9A12E] rounded-full mt-1.5 mb-3 sm:mb-4" />

              <div className="space-y-2 sm:space-y-3">
                {WHY_CHOOSE_ITEMS.map((item) => {
                  const Icon = item.icon;
                  return (
                    <div
                      key={item.title}
                      className="flex items-start gap-3 sm:gap-3.5 group p-2 sm:p-2.5 rounded-xl hover:bg-[#F5F7FA] transition border border-transparent hover:border-gray-100"
                    >
                      <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-lg sm:rounded-xl bg-[#F5F7FA] border border-[#E5E9F0] flex items-center justify-center shrink-0 group-hover:bg-[#FFF0CC] group-hover:border-[#E9A21A] transition">
                        <Icon size={18} className="text-[#0B2348] group-hover:text-[#E9A21A] transition" />
                      </div>
                      <div className="min-w-0">
                        <h4 className="text-xs sm:text-sm font-bold text-[#172033] group-hover:text-[#0B2348] transition leading-tight">
                          {item.title}
                        </h4>
                        <p className="text-[11px] sm:text-xs text-[#687386] mt-0.5 leading-snug">
                          {item.desc}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* RIGHT COLUMN: How StudyAxis Works? (7 cols on lg) */}
          <div className="lg:col-span-7 bg-white rounded-2xl sm:rounded-3xl border border-[#E5E9F0] p-4 sm:p-5 lg:p-6 shadow-sm flex flex-col">
            <div>
              <h2 className="text-xl sm:text-2xl lg:text-3xl font-black text-[#0B2348] tracking-tight">
                How StudyAxis Works?
              </h2>
              {/* Gold Accent Bar */}
              <div className="w-10 sm:w-12 h-1 bg-[#D9A12E] rounded-full mt-1.5 mb-3 sm:mb-4" />

              {/* 2x2 Grid of 4 Steps (2-column on mobile & desktop) */}
              <div className="grid grid-cols-2 gap-2 sm:gap-3">
                {STEPS.map((s) => {
                  const Icon = s.icon;
                  return (
                    <div
                      key={s.step}
                      className="bg-[#F5F7FA] rounded-xl sm:rounded-2xl p-3 sm:p-4.5 flex flex-col justify-between border border-[#E5E9F0] hover:border-[#E9A21A]/60 hover:shadow-xs transition group"
                    >
                      <div>
                        <div className="flex items-center justify-between mb-2 sm:mb-3">
                          <span className="bg-[#E9A21A] text-white text-[9.5px] sm:text-[11px] font-extrabold px-2 sm:px-2.5 py-0.5 rounded-full shadow-2xs">
                            Step {s.step}
                          </span>
                          <div className="w-7 h-7 sm:w-9 sm:h-9 rounded-lg sm:rounded-xl bg-white flex items-center justify-center text-[#0B2348] shadow-2xs border border-gray-100 group-hover:scale-105 transition">
                            <Icon size={14} className="sm:w-[18px] sm:h-[18px]" />
                          </div>
                        </div>
                        <h4 className="text-[11.5px] sm:text-sm font-bold text-[#172033] leading-snug group-hover:text-[#0B2348] transition">
                          {s.title}
                        </h4>
                      </div>
                      <p className="text-[10px] sm:text-xs text-[#687386] mt-1.5 sm:mt-2 leading-relaxed line-clamp-3 sm:line-clamp-none">
                        {s.desc}
                      </p>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>

        {/* ── ROW 2: FULL-WIDTH SERVICE HIGHLIGHTS (Spanning complete content width) ── */}
        <div className="mt-5 sm:mt-6 lg:mt-7 bg-white rounded-2xl sm:rounded-3xl border border-[#E5E9F0] p-4 sm:p-5 lg:p-6 shadow-sm">
          <div className="mb-3.5 sm:mb-4">
            <span className="text-[10px] sm:text-[11px] font-black uppercase tracking-wider text-[#E9A21A] block mb-1">
              OFFICIAL ADMISSION METRICS
            </span>
            <h3 className="text-xl sm:text-2xl font-black text-[#0B2348] tracking-tight">
              Service Highlights
            </h3>
            <div className="w-10 sm:w-12 h-1 bg-[#D9A12E] rounded-full mt-1.5" />
          </div>

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5 sm:gap-4 lg:gap-5">
            {SERVICE_HIGHLIGHTS.map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.title}
                  className="bg-[#F5F7FA] rounded-xl sm:rounded-2xl border border-[#E5E9F0] p-3 sm:p-4.5 lg:p-5 flex flex-col justify-between hover:border-[#E9A21A]/50 hover:shadow-xs transition group"
                >
                  <div>
                    <div className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-3 mb-2 sm:mb-2.5">
                      <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-lg sm:rounded-xl bg-white flex items-center justify-center text-[#E9A21A] shadow-2xs border border-gray-100 shrink-0 group-hover:scale-105 transition">
                        <Icon size={16} className="sm:w-[20px] sm:h-[20px]" />
                      </div>
                      <div>
                        <span className="text-[9.5px] sm:text-[11px] font-black text-[#0B2348] bg-[#FFF0CC] px-2 py-0.5 rounded-md inline-block">
                          {item.stat}
                        </span>
                        <h4 className="text-[11px] sm:text-[13px] font-bold text-[#172033] mt-1 leading-tight">
                          {item.title}
                        </h4>
                      </div>
                    </div>
                  </div>
                  <p className="text-[10px] sm:text-xs text-[#687386] leading-relaxed mt-1 line-clamp-3 sm:line-clamp-none">
                    {item.desc}
                  </p>
                </div>
              );
            })}
          </div>
        </div>

        {/* ── ROW 3: INDEPENDENT TESTIMONIALS SECTION (Shown only when genuine active reviews exist) ── */}
        {testimonials.length > 0 && (
          <div className="mt-5 sm:mt-6 lg:mt-7 bg-white rounded-2xl sm:rounded-3xl border border-[#E5E9F0] p-4 sm:p-5 lg:p-6 shadow-sm">
            <div className="flex items-center justify-between mb-3 sm:mb-4">
              <div>
                <span className="text-[10px] sm:text-[11px] font-black uppercase tracking-wider text-[#E9A21A] block mb-1">
                  STUDENT EXPERIENCES
                </span>
                <h3 className="text-xl sm:text-2xl font-black text-[#0B2348] tracking-tight">
                  What Students Say?
                </h3>
                <div className="w-10 sm:w-12 h-1 bg-[#D9A12E] rounded-full mt-1.5" />
              </div>

              {/* Controls on desktop */}
              <div className="hidden md:flex items-center gap-2">
                <button
                  type="button"
                  onClick={handlePrev}
                  disabled={carouselIndex === 0}
                  aria-label="Previous testimonials"
                  className="w-9 h-9 rounded-full border border-[#E5E9F0] flex items-center justify-center text-[#172033] hover:bg-gray-100 disabled:opacity-30 disabled:pointer-events-none transition cursor-pointer"
                >
                  <ChevronLeft size={18} />
                </button>
                <button
                  type="button"
                  onClick={handleNext}
                  disabled={carouselIndex >= testimonials.length - 2}
                  aria-label="Next testimonials"
                  className="w-9 h-9 rounded-full border border-[#E5E9F0] flex items-center justify-center text-[#172033] hover:bg-gray-100 disabled:opacity-30 disabled:pointer-events-none transition cursor-pointer"
                >
                  <ChevronRight size={18} />
                </button>
              </div>

              {/* Controls on mobile */}
              <div className="flex md:hidden items-center gap-1.5">
                <button
                  type="button"
                  onClick={handleMobilePrev}
                  disabled={mobileIndex === 0}
                  aria-label="Previous testimonial"
                  className="w-7 h-7 rounded-full border border-[#E5E9F0] flex items-center justify-center text-[#172033] hover:bg-gray-100 disabled:opacity-30 disabled:pointer-events-none transition cursor-pointer"
                >
                  <ChevronLeft size={14} />
                </button>
                <button
                  type="button"
                  onClick={handleMobileNext}
                  disabled={mobileIndex >= testimonials.length - 1}
                  aria-label="Next testimonial"
                  className="w-7 h-7 rounded-full border border-[#E5E9F0] flex items-center justify-center text-[#172033] hover:bg-gray-100 disabled:opacity-30 disabled:pointer-events-none transition cursor-pointer"
                >
                  <ChevronRight size={14} />
                </button>
              </div>
            </div>

            {/* MOBILE: Single Card with Touch Swipe */}
            <div
              className="block md:hidden select-none"
              onTouchStart={handleTouchStart}
              onTouchEnd={handleTouchEnd}
            >
              {testimonials[mobileIndex] && (
                <div className="bg-[#F5F7FA] rounded-xl border border-[#E5E9F0] p-4 flex flex-col justify-between">
                  <div>
                    <Quote size={16} className="text-[#E9A21A] mb-2 fill-[#E9A21A]/20" />
                    <p className="text-xs text-[#172033] leading-relaxed line-clamp-3 mb-3">
                      &quot;{testimonials[mobileIndex].content || testimonials[mobileIndex].message}&quot;
                    </p>
                  </div>

                  <div className="pt-2.5 border-t border-gray-200/60 flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2 min-w-0">
                      {testimonials[mobileIndex].photo || testimonials[mobileIndex].avatar ? (
                        <Image
                          src={testimonials[mobileIndex].photo || testimonials[mobileIndex].avatar || ''}
                          alt={testimonials[mobileIndex].name}
                          width={32}
                          height={32}
                          className="w-8 h-8 rounded-full object-cover shrink-0"
                        />
                      ) : (
                        <div className="w-8 h-8 rounded-full bg-[#0B2348] text-white flex items-center justify-center text-xs font-bold shrink-0">
                          {testimonials[mobileIndex].name?.charAt(0)}
                        </div>
                      )}
                      <div className="min-w-0">
                        <p className="text-xs font-bold text-[#172033] truncate">
                          – {testimonials[mobileIndex].name}
                        </p>
                        <p className="text-[10px] text-[#687386] truncate">
                          {testimonials[mobileIndex].courseName || testimonials[mobileIndex].college || 'Student'}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center text-[#E9A21A] shrink-0">
                      {[...Array(testimonials[mobileIndex].rating || 5)].map((_, i) => (
                        <Star key={i} size={11} className="fill-[#E9A21A]" />
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {/* Mobile Indicator Dots */}
              <div className="flex items-center justify-center gap-1.5 mt-3">
                {testimonials.map((_, i) => (
                  <button
                    type="button"
                    key={i}
                    onClick={() => setMobileIndex(i)}
                    className={`h-1.5 rounded-full transition-all cursor-pointer ${
                      mobileIndex === i ? 'w-5 bg-[#E9A21A]' : 'w-1.5 bg-gray-300'
                    }`}
                    aria-label={`Go to slide ${i + 1}`}
                  />
                ))}
              </div>
            </div>

            {/* DESKTOP: 3 Cards Grid */}
            <div className="hidden md:grid md:grid-cols-2 lg:grid-cols-3 gap-4">
              {testimonials.slice(carouselIndex, carouselIndex + 3).map((t) => (
                <div
                  key={t._id || t.name}
                  className="bg-[#F5F7FA] rounded-2xl border border-[#E5E9F0] p-4.5 flex flex-col justify-between hover:border-[#E9A21A]/40 transition"
                >
                  <div>
                    <Quote size={18} className="text-[#E9A21A] mb-2 fill-[#E9A21A]/20" />
                    <p className="text-xs text-[#172033] leading-relaxed line-clamp-4 mb-3.5">
                      &quot;{t.content || t.message}&quot;
                    </p>
                  </div>

                  <div className="pt-2.5 border-t border-gray-200/60 flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2.5 min-w-0">
                      {t.photo || t.avatar ? (
                        <Image
                          src={t.photo || t.avatar || ''}
                          alt={t.name}
                          width={32}
                          height={32}
                          className="w-8 h-8 rounded-full object-cover shrink-0"
                        />
                      ) : (
                        <div className="w-8 h-8 rounded-full bg-[#0B2348] text-white flex items-center justify-center text-xs font-bold shrink-0">
                          {t.name?.charAt(0)}
                        </div>
                      )}
                      <div className="min-w-0">
                        <p className="text-xs font-bold text-[#172033] truncate">
                          – {t.name}
                        </p>
                        <p className="text-[10.5px] text-[#687386] truncate">
                          {t.courseName || t.college || 'Student'}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center text-[#E9A21A] shrink-0">
                      {[...Array(t.rating || 5)].map((_, i) => (
                        <Star key={i} size={11} className="fill-[#E9A21A]" />
                      ))}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
