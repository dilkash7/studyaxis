'use client';
import { useState } from 'react';
import {
  ChevronDown,
  GraduationCap,
  CircleHelp,
  MapPin,
  Coins,
  Handshake,
  Headset,
} from 'lucide-react';
import { useHomepageSettings } from '@/components/frontend/useHomepageSettings';

function WhatsAppSvgIcon() {
  return (
    <svg width="15" height="15" viewBox="0 0 24 24" fill="#25D366" className="shrink-0">
      <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" />
    </svg>
  );
}

interface FAQItem {
  icon: typeof CircleHelp;
  question: string;
  answer: string;
}

const FAQS: FAQItem[] = [
  {
    icon: CircleHelp,
    question: 'How can I find the right college?',
    answer:
      'You can explore accredited colleges on StudyAxis by city or course stream. Our counsellors review your 12th marks, preferred location, and budget to provide personalized recommendations for top institutions.',
  },
  {
    icon: GraduationCap,
    question: 'How do I choose an undergraduate course after 12th?',
    answer:
      'Course selection depends on your academic stream (Science, Commerce, or Arts) and career ambitions. We offer objective guidance across Engineering, Medical, Allied Health Sciences, BCA, and Management to help you decide.',
  },
  {
    icon: MapPin,
    question: 'Can I compare colleges in different cities?',
    answer:
      'Yes. Our college directory allows you to review campus facilities, university affiliations (Deemed, Autonomous, State), and course options across Mangalore, Bangalore, and Pan-India.',
  },
  {
    icon: Coins,
    question: 'Can I view college fee structures?',
    answer:
      'Yes. We provide clear insights into verified tuition fee ranges, hostel expenses, and installment options so that families can plan comfortably before taking admission.',
  },
  {
    icon: Handshake,
    question: 'Does StudyAxis provide admission guidance?',
    answer:
      'Yes. StudyAxis provides 100% free guidance and admission assistance. We support you through shortlisting, application documents, and campus readiness with zero consultation fees for students.',
  },
];

export default function IndiaFAQSection() {
  const [openIdx, setOpenIdx] = useState<number | null>(0);
  const { whatsapp } = useHomepageSettings();

  const toggle = (idx: number) => {
    setOpenIdx((prev) => (prev === idx ? null : idx));
  };

  const handleAskCounsellor = () => {
    const el = document.getElementById('enquiry');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
      setTimeout(() => {
        const input = document.getElementById('enquiry-fullname');
        if (input) input.focus();
      }, 500);
    }
  };

  const whatsappUrl = `https://wa.me/${whatsapp}?text=${encodeURIComponent(
    'Hello StudyAxis, I have a question about college admissions. I would like some guidance.'
  )}`;

  return (
    <section id="faq" className="pt-8 pb-10 sm:pt-9 sm:pb-11 lg:pt-10 lg:pb-12 px-4 sm:px-6 bg-[#F5F7FA] border-b border-[#E5EAF1] relative">
      <div className="max-w-6xl mx-auto">
        {/* Section Header */}
        <div className="text-center max-w-2xl mx-auto mb-5 sm:mb-6">
          <span className="px-2.5 py-0.5 rounded-full bg-[#FFF9EB] border border-[#F4E3BA] text-[#A66E04] text-[10.5px] font-black tracking-wider uppercase inline-block mb-1.5">
            FAQ
          </span>
          <h2 className="text-xl sm:text-2xl lg:text-3xl font-black text-[#0D2348] tracking-tight mb-1.5">
            Frequently Asked Questions
          </h2>
          <p className="text-xs sm:text-sm text-[#64748B] font-medium leading-relaxed">
            Find answers to common questions about college discovery and admission guidance.
          </p>
        </div>

        {/* Two-Column Composition matching reference */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 lg:gap-7 items-start">
          
          {/* LEFT COLUMN: Counsellor Support Card (~32% width on desktop) */}
          <div className="lg:col-span-4 bg-white rounded-2xl p-4 sm:p-5 lg:p-6 border border-[#E5EAF1] shadow-2xs text-center flex flex-col items-center">
            {/* Prominent Education Illustration Icon Container */}
            <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-2xl bg-[#FFF9EB] border border-[#F4E3BA] text-[#EBA51B] flex items-center justify-center mb-3 shadow-2xs">
              <GraduationCap size={26} className="stroke-[2.2]" />
            </div>

            <h3 className="text-base sm:text-lg font-black text-[#0D2348] mb-1">
              Still have a question?
            </h3>
            <p className="text-xs text-[#64748B] leading-relaxed mb-4 max-w-xs">
              Get in touch with our counsellors for personalised support.
            </p>

            {/* Primary Action Button: Ask a Counsellor */}
            <button
              type="button"
              onClick={handleAskCounsellor}
              className="w-full bg-[#EBA51B] hover:bg-[#D49416] active:scale-95 text-[#0D2348] font-bold text-xs sm:text-sm py-2.5 px-4 rounded-full transition shadow-xs hover:shadow flex items-center justify-center gap-2 cursor-pointer mb-2"
            >
              <Headset size={15} />
              <span>Ask a Counsellor</span>
            </button>

            {/* Secondary Action Button: Chat on WhatsApp */}
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full bg-[#F0FDF4] hover:bg-[#DCFCE7] active:scale-95 text-[#166534] border border-[#BBF7D0] font-bold text-xs py-2 px-3.5 rounded-full transition flex items-center justify-center gap-2 cursor-pointer"
            >
              <WhatsAppSvgIcon />
              <span>Chat on WhatsApp</span>
            </a>
          </div>

          {/* RIGHT COLUMN: FAQ Accordion (~68% width on desktop) */}
          <div className="lg:col-span-8 space-y-2.5 sm:space-y-3">
            {FAQS.map((faq, idx) => {
              const isOpen = openIdx === idx;
              const Icon = faq.icon;

              return (
                <div
                  key={faq.question}
                  className={`rounded-2xl border transition-all duration-200 overflow-hidden ${
                    isOpen
                      ? 'bg-[#FFFDF7] border-[#EBA51B]/60 shadow-xs'
                      : 'bg-white border-[#E5EAF1] shadow-2xs hover:border-gray-300'
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => toggle(idx)}
                    className="w-full py-3 sm:py-3.5 px-3.5 sm:px-4.5 text-left flex items-center justify-between gap-3 sm:gap-4 cursor-pointer"
                    aria-expanded={isOpen}
                  >
                    <div className="flex items-center gap-2.5 sm:gap-3 min-w-0">
                      {/* Icon Container */}
                      <div
                        className={`w-7 h-7 sm:w-8 sm:h-8 rounded-xl flex items-center justify-center shrink-0 transition-colors ${
                          isOpen
                            ? 'bg-[#FFF9EB] text-[#EBA51B]'
                            : 'bg-[#F6F8FC] text-[#64748B]'
                        }`}
                      >
                        <Icon size={15} />
                      </div>

                      {/* Question Text */}
                      <span className="text-xs sm:text-sm font-bold text-[#0D2348] leading-snug">
                        {faq.question}
                      </span>
                    </div>

                    {/* Chevron Indicator */}
                    <div
                      className={`w-6 h-6 rounded-full flex items-center justify-center shrink-0 transition-transform duration-200 ${
                        isOpen
                          ? 'rotate-180 bg-[#FFF9EB] text-[#EBA51B]'
                          : 'bg-[#F6F8FC] text-[#64748B]'
                      }`}
                    >
                      <ChevronDown size={14} />
                    </div>
                  </button>

                  {isOpen && (
                    <div className="px-3.5 sm:px-4.5 pb-3.5 pt-1 text-xs text-[#53647D] leading-relaxed border-t border-[#F4E3BA]/40 animate-in fade-in duration-150">
                      <p className="pl-9.5 sm:pl-11">{faq.answer}</p>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
