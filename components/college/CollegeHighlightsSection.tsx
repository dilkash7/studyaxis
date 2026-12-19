'use client';
import { CollegeData, CollegeDetailData } from '@/lib/collegeTypes';

interface CollegeHighlightsSectionProps {
  college: CollegeData;
  detail?: CollegeDetailData | null;
}

export default function CollegeHighlightsSection({
  college,
  detail,
}: CollegeHighlightsSectionProps) {
  const rows: Array<{ label: string; value: string }> = [];

  if (college.accreditation) {
    rows.push({ label: 'Accreditation', value: college.accreditation });
  }
  if (college.affiliation) {
    rows.push({ label: 'Affiliation / Recognition', value: college.affiliation });
  }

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
    rows.push({ label: 'Institution Type', value: institutionType });
  }

  // Append admin-curated highlights (avoiding duplicate Established Year)
  if (detail?.highlights && detail.highlights.length > 0) {
    detail.highlights.forEach((h) => {
      if (h?.label && h?.value && !h.label.toLowerCase().includes('established')) {
        rows.push({ label: h.label, value: h.value });
      }
    });
  }

  if (rows.length === 0) return null;

  return (
    <section id="highlights" className="scroll-mt-28 sm:scroll-mt-32 space-y-3">
      <div className="pb-2 border-b border-[#E5EAF0]">
        <h2 className="text-lg sm:text-xl font-extrabold text-[#10284B] tracking-tight">
          College Highlights
        </h2>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-0 border border-[#E5EAF0] rounded-xl bg-white divide-y sm:divide-y-0 divide-[#E5EAF0] overflow-hidden">
        {rows.map((row, idx) => (
          <div
            key={idx}
            className="flex items-center justify-between gap-4 px-4 py-3 sm:border-b sm:border-[#E5EAF0] last:border-b-0"
          >
            <span className="text-xs font-semibold text-[#526174]">{row.label}</span>
            <span className="text-xs sm:text-sm font-semibold text-[#10284B] text-right">
              {row.value}
            </span>
          </div>
        ))}
      </div>
    </section>
  );
}
