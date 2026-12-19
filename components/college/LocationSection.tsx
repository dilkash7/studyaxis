'use client';
import { MapPin, Phone, Mail, Globe, ExternalLink } from 'lucide-react';
import { CollegeData, CollegeDetailData, CampusData } from '@/lib/collegeTypes';

interface LocationSectionProps {
  college: CollegeData;
  detail?: CollegeDetailData | null;
  title?: string;
  campus?: CampusData;
}

export default function LocationSection({
  college,
  detail,
  title = 'Location & Contact',
  campus,
}: LocationSectionProps) {
  const locDetails = detail?.locationDetails;

  const fullAddress =
    locDetails?.fullAddress ||
    campus?.address ||
    college.address ||
    [college.city, college.state, college.country].filter(Boolean).join(', ');

  const city = locDetails?.city || campus?.city || college.city || '';
  const state = locDetails?.state || campus?.state || college.state || '';
  const pincode = locDetails?.pincode || campus?.pincode || '';

  const queryAddress = encodeURIComponent(`${college.name}, ${fullAddress}, ${city}`);
  const directionsUrl = `https://www.google.com/maps/dir/?api=1&destination=${queryAddress}`;
  const mapEmbedUrl =
    locDetails?.mapUrl ||
    `https://maps.google.com/maps?q=${queryAddress}&t=&z=14&ie=UTF8&iwloc=&output=embed`;

  return (
    <section id="location" className="scroll-mt-28 sm:scroll-mt-32 space-y-4">
      <div className="pb-2 border-b border-slate-200/80">
        <h2 className="text-lg sm:text-xl font-extrabold text-[#0B2348] tracking-tight">
          {title}
        </h2>
      </div>

      <div className="bg-white rounded-xl border border-slate-200/80 p-4 sm:p-6 grid grid-cols-1 md:grid-cols-12 gap-5 items-center">
        {/* Left: Verified Address & Contact Info */}
        <div className="md:col-span-6 space-y-3">
          <div className="flex items-start gap-2.5">
            <MapPin size={16} className="text-[#EBA51B] shrink-0 mt-0.5" />
            <div>
              <p className="text-xs sm:text-sm font-semibold text-[#0B2348] leading-relaxed">
                {fullAddress}
                {pincode ? ` – ${pincode}` : ''}
              </p>
              {(city || state) && (
                <p className="text-xs text-slate-500 mt-0.5">
                  {[city, state].filter(Boolean).join(', ')}
                </p>
              )}
            </div>
          </div>

          {college.phoneNumber && (
            <div className="flex items-center gap-2.5 text-xs sm:text-sm text-slate-600">
              <Phone size={15} className="text-slate-400 shrink-0" />
              <a
                href={`tel:${college.phoneNumber}`}
                className="hover:text-[#0B2348] font-medium transition"
              >
                {college.phoneNumber}
              </a>
            </div>
          )}

          {college.email && (
            <div className="flex items-center gap-2.5 text-xs sm:text-sm text-slate-600">
              <Mail size={15} className="text-slate-400 shrink-0" />
              <a
                href={`mailto:${college.email}`}
                className="hover:text-[#0B2348] font-medium transition truncate"
              >
                {college.email}
              </a>
            </div>
          )}

          {college.website && (
            <div className="flex items-center gap-2.5 text-xs sm:text-sm text-slate-600">
              <Globe size={15} className="text-slate-400 shrink-0" />
              <a
                href={
                  college.website.startsWith('http')
                    ? college.website
                    : `https://${college.website}`
                }
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 hover:text-[#0B2348] font-medium transition truncate"
              >
                <span className="truncate">{college.website}</span>
                <ExternalLink size={12} className="shrink-0" />
              </a>
            </div>
          )}

          <div className="pt-1">
            <a
              href={directionsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#0B2348] hover:text-[#EBA51B] border border-slate-200 hover:border-slate-300 bg-white px-3.5 py-2 rounded-lg transition"
            >
              <span>Get Directions</span>
              <span aria-hidden="true">→</span>
            </a>
          </div>
        </div>

        {/* Right: Map Embed */}
        <div className="md:col-span-6 h-44 sm:h-52 rounded-lg overflow-hidden border border-slate-200 bg-slate-100">
          <iframe
            title={`${college.name} Location Map`}
            src={mapEmbedUrl}
            width="100%"
            height="100%"
            style={{ border: 0 }}
            allowFullScreen={false}
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
            className="w-full h-full"
          />
        </div>
      </div>
    </section>
  );
}
