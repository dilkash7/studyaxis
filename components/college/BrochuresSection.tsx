'use client';
import { FileText, Download } from 'lucide-react';
import { CollegeData, BrochureData } from '@/lib/collegeTypes';

interface BrochuresSectionProps {
  college: CollegeData;
  brochures: BrochureData[];
  title?: string;
  subtitle?: string;
}

export default function BrochuresSection({
  college,
  brochures,
  title = 'Brochures & Downloads',
  subtitle = 'Official prospectus and downloadable documents.',
}: BrochuresSectionProps) {
  const documents: BrochureData[] = [
    ...(brochures || []).filter((b: BrochureData) => Boolean(b.fileUrl)),
  ];

  if (college.brochureUrl && !documents.some((d) => d.fileUrl === college.brochureUrl)) {
    documents.unshift({
      _id: 'college-primary-brochure',
      title: `${college.name} Prospectus`,
      fileUrl: college.brochureUrl,
      documentType: 'prospectus',
    });
  }

  if (college.prospectusUrl && !documents.some((d) => d.fileUrl === college.prospectusUrl)) {
    documents.push({
      _id: 'college-primary-prospectus',
      title: `${college.name} UG Programmes Brochure`,
      fileUrl: college.prospectusUrl,
      documentType: 'admission-brochure',
    });
  }

  if (documents.length === 0) return null;

  const formatFileSize = (bytes?: number) => {
    if (!bytes) return 'PDF';
    const mb = bytes / (1024 * 1024);
    return `PDF · ${mb.toFixed(1)} MB`;
  };

  return (
    <section id="brochures" className="scroll-mt-28 sm:scroll-mt-32 space-y-4">
      <div className="pb-2 border-b border-slate-200/80">
        <h2 className="text-lg sm:text-xl font-extrabold text-[#0B2348] tracking-tight">
          {title}
        </h2>
        <p className="text-xs sm:text-sm text-slate-500 mt-0.5">{subtitle}</p>
      </div>

      <div className="divide-y divide-slate-200/80 border border-slate-200/80 rounded-xl bg-white overflow-hidden">
        {documents.slice(0, 4).map((doc, idx) => (
          <div
            key={doc._id || idx}
            className="px-4 py-3 flex items-center justify-between gap-3"
          >
            <div className="flex items-center gap-3 min-w-0">
              <FileText size={18} className="text-slate-400 shrink-0" />
              <div className="min-w-0">
                <h3 className="text-xs sm:text-sm font-semibold text-[#0B2348] truncate">
                  {doc.title}
                </h3>
                <p className="text-[11px] text-slate-500">{formatFileSize(doc.fileSize)}</p>
              </div>
            </div>

            <a
              href={doc.fileUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#0B2348] hover:text-[#EBA51B] border border-slate-200 hover:border-slate-300 bg-white px-3 py-1.5 rounded-lg transition shrink-0"
            >
              <Download size={13} />
              <span>Download</span>
            </a>
          </div>
        ))}
      </div>
    </section>
  );
}
