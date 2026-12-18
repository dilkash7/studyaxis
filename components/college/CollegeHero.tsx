'use client';
import { useState } from 'react';
import {
  MapPin,
  ShieldCheck,
  MessageCircle,
  Bookmark,
  Share2,
  Check,
  ChevronDown,
  ChevronUp,
  Building2,
  Calendar,
} from 'lucide-react';
import { CollegeData, HeroConfigData } from '@/lib/collegeTypes';
import CollegeImage, { isSuitableCollegeCampusImage, selectAdminUploadedCollegeImage } from './CollegeImage';

interface CollegeHeroProps {
  college: CollegeData & { heroConfig?: HeroConfigData };
  coursesCount?: number;
  onEnquireClick: () => void;
  isSaved: boolean;
  onToggleSave: () => void;
  savingWishlist?: boolean;
}

export default function CollegeHero({
  college,
  onEnquireClick,
  isSaved,
  onToggleSave,
  savingWishlist = false,
}: CollegeHeroProps) {
  const [descExpanded, setDescExpanded] = useState(false);
  const [copiedShare, setCopiedShare] = useState(false);

  const nameLower = (college.name || '').toLowerCase();
  const coverImage = [
    college.heroConfig?.coverImage,
    college.image,
    college.featuredCardImage,
    college.banner,
  ].find(isSuitableCollegeCampusImage);
  const collegeLogo = selectAdminUploadedCollegeImage(college.logo, college.featuredLogo);

  const logoCfg = college.logoConfig || {
    border: false,
    background: 'transparent',
    padding: 0,
  };

  const imagePosition = college.imageConfig?.objectPosition || '50% 50%';

  const locationString =
    [college.city, college.state].filter(Boolean).join(', ') || college.city || 'India';

  const whatsappNumber = process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || '919148528115';
  const whatsappText = encodeURIComponent(
    `Hello StudyAxis, I am interested in admission at ${college.name}. Please share the admission details.`
  );
  const whatsappUrl = `https://wa.me/${whatsappNumber}?text=${whatsappText}`;

  const handleShareCollege = async () => {
    const shareUrl = typeof window !== 'undefined' ? window.location.href : '';
    const shareTitle = `${college.name} — Courses, Fees & Admissions | StudyAxis`;
    try {
      if (typeof navigator !== 'undefined' && navigator.share) {
        await navigator.share({
          title: shareTitle,
          text: `Explore courses, fees & admissions at ${college.name}`,
          url: shareUrl,
        });
        return;
      }
      if (typeof navigator !== 'undefined' && navigator.clipboard && shareUrl) {
        await navigator.clipboard.writeText(shareUrl);
        setCopiedShare(true);
        setTimeout(() => setCopiedShare(false), 2000);
      }
    } catch {
      // User cancelled or clipboard unavailable
    }
  };

  const getInstitutionType = () => {
    const affLower = (college.affiliation || '').toLowerCase();
    if (
      nameLower.includes('deemed to be university') ||
      nameLower.includes('deemed university') ||
      affLower.includes('deemed')
    ) {
      return 'Deemed University';
    }
    if (nameLower.includes('autonomous') || affLower.includes('autonomous')) {
      return 'Autonomous Institute';
    }
    if (nameLower.includes('university') || affLower.includes('university')) {
      return 'University';
    }
    if (nameLower.includes('medical') || nameLower.includes('hospital')) {
      return 'Medical Institute';
    }
    if (
      nameLower.includes('engineering') ||
      nameLower.includes('technology') ||
      nameLower.includes('polytechnic')
    ) {
      return 'Engineering & Tech';
    }
    if (college.type === 'abroad') {
      return 'International University';
    }
    if (college.affiliation) {
      return college.affiliation;
    }
    return null;
  };

  const institutionType = getInstitutionType();

  const renderLogo = (sizeClass: string) => {
    if (college.showLogo === false || college.heroConfig?.showLogo === false) return null;
    const bgClass =
      logoCfg.background === 'white'
        ? 'bg-white'
        : 'bg-transparent';
    const borderClass = logoCfg.border ? 'border border-[#E5EAF0]' : '';
    return (
      <div
        className={`relative ${sizeClass} rounded-xl ${bgClass} ${borderClass} flex items-center justify-center shrink-0 overflow-hidden`}
        style={{ padding: `${logoCfg.padding ?? 0}px` }}
      >
        <CollegeImage
          src={collegeLogo}
          name={college.name}
          alt={`${college.name} Logo`}
          variant="logo"
          sizes="56px"
        />
      </div>
    );
  };

  const renderGalleryFrame = (heightClass: string) => (
    <div
      className={`relative ${heightClass} w-full rounded-xl overflow-hidden border border-[#E5EAF0] bg-[#F7F9FC] group`}
    >
      <CollegeImage
        src={coverImage}
        name={college.name}
        alt={`${college.name} Campus`}
        priority
        sizes="(max-width: 1024px) 100vw, 45vw"
        objectPosition={imagePosition}
      />
    </div>
  );

  return (
    <section className="w-full bg-white border-b border-[#E5EAF0]">
      <div className="max-w-[1240px] mx-auto px-4 sm:px-6 lg:px-8 py-4 sm:py-5 lg:py-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 lg:gap-8 items-center">
          {/* LEFT (~55%): Identity, Metadata, Description & Actions */}
          <div className="lg:col-span-7 space-y-3">
            <div className="flex items-start gap-3.5">
              {renderLogo('w-12 h-12 sm:w-14 sm:h-14 mt-0.5')}

              <div className="min-w-0 flex-1">
                <h1 className="text-xl sm:text-2xl lg:text-[26px] font-extrabold text-[#10284B] tracking-tight leading-snug">
                  {college.name}
                </h1>

                <div className="flex flex-wrap items-center gap-x-3.5 gap-y-1 mt-1.5 text-xs sm:text-[13px] text-[#526174] font-medium">
                  <span className="inline-flex items-center gap-1 text-[#10284B] font-semibold">
                    <MapPin size={14} className="text-[#EBA51B] shrink-0" />
                    <span>{locationString}</span>
                  </span>

                  {institutionType && (
                    <span className="inline-flex items-center gap-1 text-[#526174]">
                      <Building2 size={14} className="text-[#687789] shrink-0" />
                      <span>{institutionType}</span>
                    </span>
                  )}

                  {college.established && (
                    <span className="inline-flex items-center gap-1 text-[#526174]">
                      <Calendar size={14} className="text-[#687789] shrink-0" />
                      <span>Est. {college.established}</span>
                    </span>
                  )}

                  {college.verified && (
                    <span className="inline-flex items-center gap-1 text-emerald-700 font-semibold">
                      <ShieldCheck size={14} className="text-emerald-600 shrink-0" />
                      <span>Verified</span>
                    </span>
                  )}
                </div>
              </div>
            </div>

            {college.heroConfig?.showDescription !== false && college.description && (
              <div className="max-w-2xl">
                <p
                  className={`text-xs sm:text-sm text-[#26364A] leading-relaxed ${
                    descExpanded ? '' : 'line-clamp-2'
                  }`}
                >
                  {college.description}
                </p>
                {college.description.length > 140 && (
                  <button
                    type="button"
                    onClick={() => setDescExpanded(!descExpanded)}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-[#10284B] hover:text-[#EBA51B] mt-1 cursor-pointer"
                  >
                    <span>{descExpanded ? 'Show less' : 'Read more'}</span>
                    {descExpanded ? <ChevronUp size={13} /> : <ChevronDown size={13} />}
                  </button>
                )}
              </div>
            )}

            {/* Mobile Compact Campus Image */}
            <div className="block lg:hidden pt-0.5">
              {renderGalleryFrame('aspect-video max-h-52')}
            </div>

            {/* Actions */}
            <div className="flex items-center justify-between sm:justify-start gap-2.5 pt-1 flex-wrap">
              <div className="flex items-center gap-2.5 flex-1 sm:flex-initial">
                {college.heroConfig?.showEnquireCTA !== false && (
                  <button
                    type="button"
                    onClick={onEnquireClick}
                    className="flex-1 sm:flex-initial inline-flex items-center justify-center gap-2 bg-[#EBA51B] hover:bg-[#d99516] active:bg-[#c48410] text-[#10284B] font-bold text-xs sm:text-sm px-5 py-2.5 rounded-lg transition cursor-pointer whitespace-nowrap"
                  >
                    <span>Enquire Now</span>
                    <span aria-hidden="true">→</span>
                  </button>
                )}

                {college.heroConfig?.showWhatsAppCTA !== false && (
                  <a
                    href={whatsappUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex-1 sm:flex-initial inline-flex items-center justify-center gap-1.5 bg-white hover:bg-[#F7F9FC] text-[#128C7E] border border-[#E5EAF0] hover:border-[#25D366] font-semibold text-xs sm:text-sm px-4 py-2.5 rounded-lg transition whitespace-nowrap"
                  >
                    <MessageCircle size={15} className="text-[#25D366] shrink-0" />
                    <span>Chat on WhatsApp</span>
                  </a>
                )}
              </div>

              <div className="flex items-center gap-1.5 shrink-0">
                <button
                  type="button"
                  onClick={handleShareCollege}
                  aria-label="Share College"
                  title={copiedShare ? 'Link copied' : 'Share College'}
                  className="w-9 h-9 rounded-lg border border-[#E5EAF0] bg-white hover:bg-[#F7F9FC] text-[#526174] hover:text-[#10284B] flex items-center justify-center transition cursor-pointer"
                >
                  {copiedShare ? (
                    <Check size={15} className="text-emerald-600" />
                  ) : (
                    <Share2 size={15} />
                  )}
                </button>

                <button
                  type="button"
                  onClick={onToggleSave}
                  disabled={savingWishlist}
                  aria-label={isSaved ? 'Remove from Saved' : 'Save College'}
                  title={isSaved ? 'Saved' : 'Save College'}
                  className="w-9 h-9 rounded-lg border border-[#E5EAF0] bg-white hover:bg-[#F7F9FC] text-[#526174] hover:text-[#10284B] flex items-center justify-center transition cursor-pointer disabled:opacity-50"
                >
                  <Bookmark
                    size={15}
                    className={isSaved ? 'text-[#EBA51B] fill-[#EBA51B]' : ''}
                  />
                </button>
              </div>
            </div>
          </div>

          {/* RIGHT (~45%): Campus Image Gallery */}
          <div className="hidden lg:block lg:col-span-5">
            {renderGalleryFrame('aspect-video')}
          </div>
        </div>
      </div>
    </section>
  );
}
