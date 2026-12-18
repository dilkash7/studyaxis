'use client';
import Image from 'next/image';
import {
  LibraryBig,
  FlaskConical,
  BedDouble,
  Trophy,
  Utensils,
  Bus,
  Wifi,
  HeartPulse,
  Monitor,
  Presentation,
  Building2,
  ShieldCheck,
  MapPin,
  LucideIcon,
} from 'lucide-react';
import { CollegeData, CollegeDetailData, FacilityData, CampusData } from '@/lib/collegeTypes';

interface CampusFacilitiesSectionProps {
  college?: CollegeData | null;
  detail?: CollegeDetailData | null;
  campuses?: CampusData[];
  title?: string;
  subtitle?: string;
}

const ICON_MAP: Record<string, LucideIcon> = {
  LibraryBig,
  FlaskConical,
  BedDouble,
  Trophy,
  Utensils,
  Bus,
  Wifi,
  HeartPulse,
  Monitor,
  Presentation,
  Building2,
  ShieldCheck,
};

export default function CampusFacilitiesSection({
  detail,
  campuses = [],
  subtitle = 'Verified academic and student facilities available on campus.',
}: CampusFacilitiesSectionProps) {
  // Only show Admin-confirmed published facilities (never hardcode unverified defaults)
  const publishedFacilities: FacilityData[] = (detail?.facilities || [])
    .filter((f) => f.enabled === true)
    .sort((a, b) => (a.displayOrder ?? 0) - (b.displayOrder ?? 0));

  const activeCampuses = (campuses || []).filter((c) => c.active !== false);

  // If neither published facilities nor published campuses exist, hide the section completely
  if (publishedFacilities.length === 0 && activeCampuses.length === 0) {
    return null;
  }

  return (
    <div className="space-y-8">
      {/* Published Campuses */}
      {activeCampuses.length > 0 && (
        <section id="campuses" className="scroll-mt-28 sm:scroll-mt-32 space-y-4">
          <div className="pb-2 border-b border-[#E5EAF0]">
            <h2 className="text-lg sm:text-xl font-extrabold text-[#10284B] tracking-tight">Campuses</h2>
            <p className="text-xs sm:text-sm text-[#526174] mt-0.5">{subtitle}</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {activeCampuses.map((c, idx) => (
            <div
              key={c._id || idx}
              className="bg-white rounded-xl border border-[#E5EAF0] p-4 flex flex-col sm:flex-row gap-4 items-start"
            >
              {c.images?.[0] && (
                <div className="relative w-full sm:w-32 aspect-video sm:aspect-[4/3] rounded-lg overflow-hidden bg-[#F7F9FC] shrink-0">
                  <Image
                    src={c.images[0]}
                    alt={c.name}
                    fill
                    className="object-cover"
                  />
                </div>
              )}
              <div className="min-w-0 flex-1 space-y-1">
                <div className="flex items-center gap-2 flex-wrap">
                  <h3 className="text-sm font-bold text-[#10284B]">{c.name}</h3>
                  {c.isPrimary && (
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-[#10284B] text-white">
                      Primary Campus
                    </span>
                  )}
                </div>
                <p className="flex items-center gap-1 text-xs text-[#526174]">
                  <MapPin size={12} className="text-[#EBA51B] shrink-0" />
                  <span>{[c.address, c.city, c.state].filter(Boolean).join(', ')}</span>
                </p>
                {c.description && (
                  <p className="text-xs text-[#26364A] leading-relaxed">{c.description}</p>
                )}
              </div>
            </div>
          ))}
          </div>
        </section>
      )}

      {/* Published Facilities */}
      {publishedFacilities.length > 0 && (
        <section id="facilities" className="scroll-mt-28 sm:scroll-mt-32 space-y-4">
          <div className="pb-2 border-b border-[#E5EAF0]">
            <h2 className="text-lg sm:text-xl font-extrabold text-[#10284B] tracking-tight">Facilities</h2>
            <p className="text-xs sm:text-sm text-[#526174] mt-0.5">Admin-approved facilities and student services.</p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {publishedFacilities.map((facility, idx) => {
            const IconComponent = (facility.icon && ICON_MAP[facility.icon]) || Building2;
            return (
              <div
                key={facility._id || idx}
                className="bg-white rounded-xl p-3.5 border border-[#E5EAF0] flex items-start gap-3"
              >
                <IconComponent size={17} className="text-[#EBA51B] shrink-0 mt-0.5" />
                <div className="min-w-0 flex-1">
                  <h3 className="text-xs sm:text-sm font-bold text-[#10284B]">
                    {facility.name}
                  </h3>
                  {facility.description && (
                    <p className="text-xs text-[#526174] mt-0.5 line-clamp-2 leading-relaxed">
                      {facility.description}
                    </p>
                  )}
                </div>
              </div>
            );
          })}
          </div>
        </section>
      )}
    </div>
  );
}
