'use client';
import Image from 'next/image';
import Link from 'next/link';
import { MapPin, ArrowRight } from 'lucide-react';
import { CollegeData } from '@/lib/collegeTypes';

interface RelatedCollegesSectionProps {
  currentCollegeId: string;
  relatedColleges: CollegeData[];
  title?: string;
  cityName?: string;
}

function isNonCampusImage(url?: string): boolean {
  if (!url) return true;
  const lower = url.toLowerCase();
  return (
    lower.includes('logo') ||
    lower.includes('icon') ||
    lower.includes('qr') ||
    (lower.includes('bing.net') && (lower.includes('h=180') || lower.includes('haha')))
  );
}

export default function RelatedCollegesSection({
  currentCollegeId,
  relatedColleges,
  title = 'Explore Other Colleges',
  cityName = 'the region',
}: RelatedCollegesSectionProps) {
  const displayColleges = relatedColleges
    .filter((c) => String(c._id) !== String(currentCollegeId))
    .slice(0, 3);

  if (displayColleges.length === 0) return null;

  return (
    <section className="scroll-mt-28 sm:scroll-mt-32 space-y-4">
      <div className="flex items-end justify-between gap-4 pb-2 border-b border-[#E5EAF0]">
        <div>
          <h2 className="text-lg sm:text-xl font-extrabold text-[#10284B] tracking-tight">
            {title}
          </h2>
          <p className="text-xs sm:text-sm text-[#526174] mt-0.5">
            Other institutions in {cityName}.
          </p>
        </div>

        <Link
          href="/india/colleges"
          className="text-xs font-semibold text-[#10284B] hover:text-[#EBA51B] inline-flex items-center gap-1 transition shrink-0"
        >
          <span>View All</span>
          <ArrowRight size={13} />
        </Link>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {displayColleges.map((c: CollegeData) => {
          const collegeUrl = `/college/${c.slug || c._id}`;
          const candidates = [c.featuredCardImage, c.banner, c.image];
          const validCover = candidates.find((u) => u && !isNonCampusImage(u));
          const coverImage = validCover;
          const imagePosition = c.imageConfig?.objectPosition || '50% 50%';

          const rawLogo = c.featuredLogo || c.logo;
          const collegeLogo = rawLogo && !isNonCampusImage(rawLogo) ? rawLogo : null;

          return (
            <Link
              key={c._id}
              href={collegeUrl}
              className="group bg-white rounded-xl border border-[#E5EAF0] hover:border-[#10284B]/30 transition overflow-hidden flex flex-col h-full"
            >
              {/* Consistent 16:9 Campus Photograph Container */}
              <div className="relative aspect-video w-full bg-[#F7F9FC] overflow-hidden shrink-0">
                {coverImage ? (
                  <Image
                    src={coverImage}
                    alt={`${c.name} Campus`}
                    fill
                    sizes="(max-width: 768px) 100vw, 33vw"
                    unoptimized
                    className="object-cover group-hover:scale-103 transition duration-300"
                    style={{ objectPosition: imagePosition }}
                  />
                ) : (
                  <div className="absolute inset-0 flex items-center justify-center bg-slate-100 text-xs font-semibold text-slate-500">
                    Campus image unavailable
                  </div>
                )}

                {collegeLogo && (
                  <div className="absolute bottom-2.5 left-2.5 w-9 h-9 rounded-lg bg-white/95 border border-[#E5EAF0] p-1 flex items-center justify-center shadow-xs">
                    <Image
                      src={collegeLogo}
                      alt={`${c.name} Logo`}
                      width={32}
                      height={32}
                      className="object-contain w-full h-full"
                    />
                  </div>
                )}
              </div>

              <div className="p-4 flex-1 flex flex-col justify-between gap-2.5">
                <div>
                  <h3 className="text-sm font-bold text-[#10284B] group-hover:text-[#916207] transition-colors leading-snug">
                    {c.name}
                  </h3>
                  {(c.city || c.state) && (
                    <p className="flex items-center gap-1 text-xs text-[#526174] mt-1 font-medium">
                      <MapPin size={12} className="text-[#EBA51B] shrink-0" />
                      <span>{[c.city, c.state].filter(Boolean).join(', ')}</span>
                    </p>
                  )}
                </div>

                <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#10284B] pt-1">
                  <span>View Details</span>
                  <ArrowRight size={13} className="group-hover:translate-x-0.5 transition-transform" />
                </span>
              </div>
            </Link>
          );
        })}
      </div>
    </section>
  );
}
