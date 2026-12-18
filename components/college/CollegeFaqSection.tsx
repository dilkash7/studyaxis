'use client';
import { useState } from 'react';
import { ChevronDown, MessageCircle } from 'lucide-react';
import { CollegeData, CollegeDetailData, FaqData } from '@/lib/collegeTypes';

interface CollegeFaqSectionProps {
  college: CollegeData;
  detail?: CollegeDetailData | null;
  title?: string;
  onEnquireClick: () => void;
}

export default function CollegeFaqSection({
  college,
  detail,
  title = 'FAQs',
  onEnquireClick,
}: CollegeFaqSectionProps) {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  // Strictly use active Admin-managed FAQs from MongoDB; hide section when none exist
  const activeFaqs = (detail?.faqs || [])
    .filter((faq: FaqData) => faq.enabled !== false && faq.question && faq.answer)
    .sort((a: FaqData, b: FaqData) => (a.displayOrder ?? 0) - (b.displayOrder ?? 0));

  if (activeFaqs.length === 0) return null;

  const whatsappNumber = process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || '919148528115';
  const whatsappText = encodeURIComponent(
    `Hello StudyAxis, I have questions regarding admission at ${college.name}. Please guide me.`
  );
  const whatsappUrl = `https://wa.me/${whatsappNumber}?text=${whatsappText}`;

  return (
    <section id="faqs" className="scroll-mt-28 sm:scroll-mt-32 space-y-4">
      <div className="pb-2 border-b border-slate-200/80">
        <h2 className="text-lg sm:text-xl font-extrabold text-[#0B2348] tracking-tight">
          {title}
        </h2>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-8 divide-y divide-slate-200/80 border border-slate-200/80 rounded-xl bg-white overflow-hidden">
          {activeFaqs.map((faq: FaqData, idx: number) => {
            const isOpen = openIndex === idx;
            return (
              <div key={faq._id || idx}>
                <button
                  type="button"
                  onClick={() => setOpenIndex(isOpen ? null : idx)}
                  aria-expanded={isOpen}
                  className="w-full flex items-center justify-between gap-4 px-4 py-3.5 text-left hover:bg-slate-50/70 transition cursor-pointer"
                >
                  <span className="text-xs sm:text-sm font-semibold text-[#0B2348]">
                    {faq.question}
                  </span>
                  <ChevronDown
                    size={16}
                    className={`text-slate-400 shrink-0 transition-transform duration-200 ${
                      isOpen ? 'rotate-180 text-[#0B2348]' : ''
                    }`}
                  />
                </button>
                {isOpen && (
                  <div className="px-4 pb-4 text-xs sm:text-sm text-slate-600 leading-relaxed">
                    <p className="whitespace-pre-line">{faq.answer}</p>
                  </div>
                )}
              </div>
            );
          })}
        </div>

        <div className="lg:col-span-4 bg-white rounded-xl p-5 border border-slate-200/80 space-y-3">
          <h3 className="text-sm font-bold text-[#0B2348]">Still have questions?</h3>
          <p className="text-xs text-slate-500 leading-relaxed">
            Speak with a StudyAxis counsellor for fee confirmation, eligibility checks, and admission support.
          </p>
          <div className="flex flex-col gap-2 pt-1">
            <button
              type="button"
              onClick={onEnquireClick}
              className="w-full py-2.5 px-4 rounded-lg bg-[#EBA51B] hover:bg-[#d99516] text-[#0B2348] font-bold text-xs transition cursor-pointer"
            >
              Ask a Counsellor
            </button>
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full py-2 px-4 rounded-lg border border-slate-200 hover:border-[#25D366] text-[#128C7E] font-semibold text-xs transition flex items-center justify-center gap-1.5"
            >
              <MessageCircle size={14} className="text-[#25D366]" />
              <span>Chat on WhatsApp</span>
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
