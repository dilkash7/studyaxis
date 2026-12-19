'use client';

import Image from 'next/image';
import Link from 'next/link';
import { ArrowRight, ExternalLink, MapPin, ShieldCheck, Star } from 'lucide-react';

export interface FeaturedCollegeCardData {
  _id: string; name: string; slug?: string; city?: string; state?: string; country?: string; image?: string; logo?: string;
  affiliation?: string; courses?: string[]; derivedCourses?: string[]; featuredDisplayName?: string; featuredSubtitle?: string;
  featuredCardImage?: string; featuredLogo?: string; featuredCourses?: string[]; featuredCardImageConfig?: { objectPosition?: string; scale?: number };
  isHighlighted?: boolean; verified?: boolean; showVerifiedBadge?: boolean; showLogo?: boolean; showLocation?: boolean; established?: string;
}
export interface FeaturedCollegeCardProps { college: FeaturedCollegeCardData; compact?: boolean; duplicate?: boolean; active?: boolean; onActivate?: () => void; onEnquire?: (collegeName: string, city: string) => void; }
export default function FeaturedCollegeCard({ college, duplicate = false, active = false, onActivate, onEnquire }: FeaturedCollegeCardProps) {
  const displayName = college.featuredDisplayName || college.name;
  const coverImage = college.featuredCardImage || college.image;
  const logo = college.featuredLogo || college.logo;
  const courses = (college.featuredCourses?.length ? college.featuredCourses : college.derivedCourses?.length ? college.derivedCourses : college.courses || []).slice(0, 3);
  const location = [college.city, college.state || college.country].filter(Boolean).join(', ') || 'India';
  const detailUrl = `/college/${college.slug || college._id}`;
  const objectPosition = college.featuredCardImageConfig?.objectPosition || '50% 50%';
  const scale = college.featuredCardImageConfig?.scale || 1;
  const openDetails = () => { if (typeof window !== 'undefined') window.location.assign(detailUrl); };
  const handleCardClick = () => { if (onActivate) onActivate(); else openDetails(); };
  return <article aria-hidden={duplicate} role={duplicate ? undefined : 'link'} tabIndex={duplicate ? undefined : 0} onClick={handleCardClick} onKeyDown={(event) => { if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); handleCardClick(); } }} className={`relative h-[250px] shrink-0 overflow-hidden rounded-[22px] border bg-white transition-[box-shadow,border-color] duration-500 sm:h-[290px] ${active || college.isHighlighted ? 'border-[#EBA51B] shadow-[0_18px_36px_rgba(235,165,27,0.22)]' : 'border-[#E5EAF1] shadow-[0_10px_24px_rgba(13,35,72,0.10)]'}`}>
    <div className="grid h-full grid-cols-1 grid-rows-[minmax(0,1fr)_minmax(0,1.25fr)]">
      <div className="relative min-h-0 overflow-hidden bg-[#EDF2F7]">{coverImage ? <Image src={coverImage} alt={displayName} fill unoptimized sizes="(max-width: 640px) 100vw, 30vw" className="object-cover" style={{ objectPosition, transform: `scale(${scale})` }} /> : <div className="flex h-full items-center justify-center bg-[linear-gradient(135deg,#E9EEF5,#D9E2ED)] text-center text-xs font-bold text-[#64748B]">Campus image unavailable</div>}{college.isHighlighted && <span className="absolute left-2 top-2 inline-flex items-center gap-1 rounded-full bg-[#EBA51B] px-2 py-0.5 text-[9px] font-black text-[#0D2348]"><Star size={10} fill="currentColor" />Featured</span>}</div>
      <div className="flex min-w-0 flex-col justify-between p-2.5 sm:p-3"><div className="min-w-0"><div className="mb-1 flex min-w-0 items-start gap-1.5 sm:gap-2">{college.showLogo !== false && (logo ? <div className="relative mt-0.5 h-7 w-7 shrink-0 rounded-lg border border-[#E5EAF1] bg-white p-1 sm:h-8 sm:w-8 sm:rounded-xl sm:p-1"><Image src={logo} alt="" fill unoptimized className="object-contain p-1" /></div> : <div className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-[#0D2348] text-[10px] font-black text-white sm:h-8 sm:w-8 sm:rounded-xl sm:text-sm">{displayName.charAt(0)}</div>)}<h3 className="min-w-0 flex-1 break-words text-[11px] font-black leading-[1.08] text-[#0D2348] sm:text-[13px]">{displayName}</h3></div>{college.showLocation !== false && <p className="mb-1 flex min-w-0 items-center gap-1 text-[9px] font-semibold text-[#52627A] sm:gap-1.5 sm:text-[10px]"><MapPin size={11} className="shrink-0 text-[#EBA51B]" />{location}</p>}{courses.length > 0 && <p className="mb-1 break-words text-[9px] font-semibold leading-tight text-[#0D2348] sm:text-[10px]">{courses.join(' · ')}</p>}{college.established && <p className="text-[9px] text-[#52627A] sm:text-[10px]">Established {college.established}</p>}{college.verified && college.showVerifiedBadge !== false && <p className="mt-1 inline-flex items-center gap-1 rounded-full bg-[#EAF7F2] px-1.5 py-0.5 text-[8px] font-bold text-[#075B46]"><ShieldCheck size={10} />Verified</p>}</div><div className="mt-2 grid min-w-0 grid-cols-2 gap-1.5 sm:gap-2"><Link href={detailUrl} tabIndex={duplicate ? -1 : undefined} onClick={(event) => event.stopPropagation()} className="inline-flex min-w-0 items-center justify-center gap-1 rounded-lg border border-[#D5DDE8] px-1 py-1.5 text-[9px] font-bold text-[#0D2348] transition hover:border-[#0D2348] sm:rounded-xl sm:px-1.5 sm:py-1.5 sm:text-[10px]"><span className="min-w-0 break-words">Details</span><ExternalLink size={10} className="shrink-0" /></Link><button type="button" tabIndex={duplicate ? -1 : undefined} onClick={(event) => { event.preventDefault(); event.stopPropagation(); const enquiry = document.getElementById('enquiry'); if (onEnquire) onEnquire(displayName, college.city || 'India'); else if (enquiry) enquiry.scrollIntoView({ behavior: 'smooth', block: 'start' }); else window.location.assign('/india#enquiry'); }} className="inline-flex min-w-0 items-center justify-center gap-1 rounded-lg bg-[#EBA51B] px-1 py-1.5 text-[9px] font-bold text-[#0D2348] transition hover:bg-[#D8920C] sm:rounded-xl sm:px-1.5 sm:py-1.5 sm:text-[10px]"><span className="min-w-0 break-words">Enquire Now</span><ArrowRight size={10} className="shrink-0" /></button></div></div>
    </div>
  </article>;
}
