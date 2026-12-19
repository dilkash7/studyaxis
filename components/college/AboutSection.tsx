'use client';
import { useState } from 'react';
import { ChevronDown, ChevronUp } from 'lucide-react';
import { CollegeData, CollegeDetailData } from '@/lib/collegeTypes';

interface AboutSectionProps {
  college: CollegeData;
  customTitle?: string;
  detail?: CollegeDetailData | null;
}

export default function AboutSection({ college, customTitle, detail }: AboutSectionProps) {
  const [expanded, setExpanded] = useState(false);

  const aboutSection = detail?.sections?.find(
    (s) => s.sectionType === 'about' && s.active !== false
  );
  const rawDescription = aboutSection?.content || college.description || '';
  const isHtml = rawDescription.includes('<') && rawDescription.includes('>');

  const shouldTruncate = rawDescription.length > 360;
  const displayedText = isHtml
    ? rawDescription
    : !expanded && shouldTruncate
      ? `${rawDescription.slice(0, 360)}...`
      : rawDescription;

  // Build verified institutional highlights (no invented claims)
  const highlights: Array<{ label: string; value: string }> = [];

  const nameLower = (college.name || '').toLowerCase();
  const affLower = (college.affiliation || '').toLowerCase();
  let institutionType = '';
  if (
    nameLower.includes('deemed to be university') ||
    nameLower.includes('deemed university') ||
    affLower.includes('deemed')
  ) {
    institutionType = 'Deemed University';
  } else if (nameLower.includes('autonomous') || affLower.includes('autonomous')) {
    institutionType = 'Autonomous Institute';
  } else if (nameLower.includes('university') || affLower.includes('university')) {
    institutionType = 'University';
  } else if (college.type === 'abroad') {
    institutionType = 'International University';
  }

  if (institutionType) {
    highlights.push({ label: 'Institution Type', value: institutionType });
  }
  if (college.affiliation) {
    highlights.push({ label: 'Affiliation', value: college.affiliation });
  }
  if (college.accreditation) {
    highlights.push({ label: 'Accreditation', value: college.accreditation });
  }

  if (detail?.highlights && detail.highlights.length > 0) {
    detail.highlights.forEach((h) => {
      if (h?.label && h?.value && !h.label.toLowerCase().includes('established')) {
        highlights.push({ label: h.label, value: h.value });
      }
    });
  }

  if (!rawDescription && highlights.length === 0) {
    return null;
  }

  const sectionTitle =
    customTitle ||
    `About ${
      college.type === 'india' && college.name?.toLowerCase().includes('university')
        ? 'the University'
        : 'the College'
    }`;

  return (
    <section id="overview" className="scroll-mt-28 sm:scroll-mt-32 space-y-4">
      <div className="pb-2 border-b border-slate-200/80">
        <h2 className="sa-section-title">
          {sectionTitle}
        </h2>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Narrative */}
        {rawDescription && (
          <div
            className={`${
              highlights.length > 0 ? 'lg:col-span-7' : 'lg:col-span-12'
            } text-[15px] sm:text-base text-slate-700 leading-relaxed space-y-2.5`}
          >
            {isHtml ? (
              <div
                dangerouslySetInnerHTML={{ __html: rawDescription }}
                className="prose prose-slate max-w-none text-slate-700"
              />
            ) : (
              <p className="whitespace-pre-line">{displayedText}</p>
            )}

            {shouldTruncate && !isHtml && (
              <button
                type="button"
                onClick={() => setExpanded(!expanded)}
                className="inline-flex items-center gap-1 text-sm font-semibold text-[#0B2348] hover:text-[#916207] cursor-pointer transition"
              >
                <span>{expanded ? 'Read Less' : 'Read More'}</span>
                {expanded ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
              </button>
            )}
          </div>
        )}

        {/* Organised Institutional Highlights */}
        {highlights.length > 0 && (
          <div
            className={`${
              rawDescription ? 'lg:col-span-5' : 'lg:col-span-12'
            } border border-slate-200/80 rounded-lg bg-white divide-y divide-slate-100 overflow-hidden`}
          >
            {highlights.map((row, idx) => (
              <div key={idx} className="flex items-center justify-between gap-4 px-4 py-2.5">
                <span className="text-[13px] font-medium text-slate-600">{row.label}</span>
                <span className="text-sm font-semibold text-[#0B2348] text-right">
                  {row.value}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
