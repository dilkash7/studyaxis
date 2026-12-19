'use client';
import { useState, useEffect } from 'react';
import { usePathname } from 'next/navigation';
import {
  MessageSquare,
  GraduationCap,
  Minus,
  X,
  Bot,
} from 'lucide-react';
import CounsellingBotContent from './CounsellingBotContent';
import ChatbotContent from './ChatbotContent';
import { useHomepageSettings } from './useHomepageSettings';

function WhatsAppSvgIcon() {
  return (
    <svg width="15" height="15" viewBox="0 0 24 24" fill="#25D366" className="shrink-0">
      <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" />
    </svg>
  );
}

export default function UnifiedAIAssistant() {
  const [open, setOpen] = useState(false);
  const [minimised, setMinimised] = useState(false);
  const [activeTab, setActiveTab] = useState<'counsellor' | 'chat'>('counsellor');
  const pathname = usePathname();
  const { whatsapp } = useHomepageSettings();

  // Prevent background scroll on mobile when modal is open
  useEffect(() => {
    if (open && typeof window !== 'undefined' && window.innerWidth < 768) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'unset';
    }
    return () => {
      document.body.style.overflow = 'unset';
    };
  }, [open]);

  // Hide on admin routes
  if (pathname?.startsWith('/admin')) return null;

  // Check if current route has a fixed mobile bottom navigation / action bar
  const isIndiaPage = pathname === '/india';
  const isCollegePage = pathname?.startsWith('/college/');
  const bottomBarClass = isIndiaPage
    ? 'with-bottom-bar'
    : isCollegePage
      ? 'with-bottom-bar-sm'
      : '';

  return (
    <>
      {/* 1. SINGLE FLOATING STUDYAXIS AI BUTTON (Desktop Pill & Compact Circle on Mobile / College pages) */}
      {!open && (
        <button
          onClick={() => {
            setOpen(true);
            setMinimised(false);
          }}
          aria-label="Open StudyAxis AI Assistant"
          title="Open StudyAxis AI Assistant"
          className={`studyaxis-floating-ai ${bottomBarClass} bg-[#0B2348] hover:bg-[#071832] text-white rounded-full shadow-xl border-2 border-[#D9A12E] transition-all duration-200 hover:scale-[1.02] active:scale-95 group cursor-pointer flex items-center justify-center ${
            isCollegePage
              ? 'w-11 h-11 sm:w-12 sm:h-12'
              : isIndiaPage
                ? 'w-11 h-11 lg:w-auto lg:h-auto lg:pl-2.5 lg:pr-4 lg:py-2 lg:gap-2.5'
                : 'w-12 h-12 sm:w-auto sm:h-auto sm:pl-2.5 sm:pr-4 sm:py-2 sm:gap-2.5'
          }`}
        >
          {/* Compact Icon (Mobile, Tablet on /india, or Desktop on College Detail pages to avoid covering course/card actions) */}
          <div
            className={`${
              isCollegePage ? '' : isIndiaPage ? 'lg:hidden' : 'sm:hidden'
            } text-[#D9A12E] relative flex items-center justify-center`}
          >
            <Bot size={21} className="stroke-[2.2]" />
            <span className="absolute -top-1 -right-1 w-2.5 h-2.5 rounded-full bg-emerald-400 border-2 border-[#0B2348] animate-pulse" />
          </div>

          {/* Desktop Content (>= lg on /india, >= sm on other non-college pages): Full pill launcher */}
          {!isCollegePage && (
            <div className={`${isIndiaPage ? 'hidden lg:flex' : 'hidden sm:flex'} items-center gap-2.5`}>
              <div className="w-8 h-8 rounded-full bg-[#D9A12E] text-[#071832] flex items-center justify-center font-bold shadow-xs shrink-0 group-hover:scale-105 transition-transform">
                <Bot size={17} className="stroke-[2.2]" />
              </div>

              <div className="flex flex-col text-left">
                <div className="flex items-center gap-1.5">
                  <span className="text-xs font-black tracking-tight text-white leading-none">
                    STUDYAXIS AI
                  </span>
                  <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse shrink-0" title="Online" />
                </div>
                <span className="text-[9px] text-gray-200 font-medium leading-none mt-0.5">
                  Your Personal Education Assistant
                </span>
              </div>
            </div>
          )}
        </button >
      )
      }

      {/* 2. UNIFIED STUDYAXIS AI ASSISTANT PANEL */}
      {
        open && (
          <>
            {/* Mobile Backdrop */}
            <div
              onClick={() => setOpen(false)}
              className="md:hidden fixed inset-0 z-[60] bg-black/50 backdrop-blur-xs animate-in fade-in duration-200"
            />

            {/* Panel Container (Adapts from mobile bottom-sheet to desktop floating card) */}
            <div
              className={`fixed z-[60] bg-white dark:bg-[#0B2348] shadow-2xl border border-[#E5E9F0] dark:border-[#1E3A66] overflow-hidden flex flex-col transition-all duration-300
              ${
                /* Mobile: Bottom-sheet modal */
                'inset-x-0 bottom-0 max-h-[92vh] rounded-t-3xl md:inset-auto md:max-h-[85vh]'
                }
              ${
                /* Desktop: Fixed bottom-right docked card */
                'md:bottom-6 md:right-6 md:w-[420px] md:rounded-3xl'
                }
              ${minimised
                  ? 'h-14 md:h-14'
                  : 'h-[90vh] md:h-[620px]'
                }
            `}
            >
              {/* ── PANEL HEADER ── */}
              <div className="bg-[#0B2348] text-white px-4 py-3 flex items-center justify-between shrink-0 select-none border-b border-[#071832]">
                <div className="flex items-center gap-2.5">
                  {/* Chatbot icon in gold circular background */}
                  <div className="w-8 h-8 rounded-full bg-[#D9A12E] text-[#071832] flex items-center justify-center font-bold shadow-xs shrink-0">
                    <Bot size={18} className="stroke-[2.2]" />
                  </div>
                  <div className="flex flex-col text-left">
                    <div className="flex items-center gap-1.5">
                      <span className="text-xs sm:text-[13px] font-black tracking-tight text-white leading-none">
                        STUDYAXIS AI
                      </span>
                      <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                      <span className="text-[9.5px] font-semibold text-emerald-400 uppercase tracking-wider">
                        Online
                      </span>
                    </div>
                    <span className="text-[9.5px] sm:text-[10px] text-gray-300 font-medium leading-none mt-1">
                      Your Personal Education Assistant
                    </span>
                  </div>
                </div>

                {/* Action Buttons: WhatsApp Quick Link, Minimise & Close */}
                <div className="flex items-center gap-1">
                  <a
                    href={`https://wa.me/${whatsapp}?text=${encodeURIComponent('Hi StudyAxis, I am using the AI Assistant and would like to connect with a counsellor.')}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="p-1.5 text-gray-300 hover:text-emerald-400 hover:bg-white/10 rounded-lg transition"
                    title="WhatsApp Support"
                    aria-label="WhatsApp Support"
                  >
                    <WhatsAppSvgIcon />
                  </a>

                  {/* Minimise (Desktop only) */}
                  <button
                    type="button"
                    onClick={() => setMinimised(!minimised)}
                    className="hidden md:inline-flex p-1.5 text-gray-300 hover:text-white hover:bg-white/10 rounded-lg transition cursor-pointer"
                    title={minimised ? 'Expand' : 'Minimise'}
                    aria-label={minimised ? 'Expand' : 'Minimise'}
                  >
                    <Minus size={16} />
                  </button>

                  {/* Close */}
                  <button
                    type="button"
                    onClick={() => {
                      setOpen(false);
                      setMinimised(false);
                    }}
                    className="p-1.5 text-gray-300 hover:text-white hover:bg-white/10 rounded-lg transition cursor-pointer"
                    title="Close"
                    aria-label="Close"
                  >
                    <X size={16} />
                  </button>
                </div>
              </div>

              {/* ── TWO TABS (AI Counsellor & Instant Answers) ── */}
              {!minimised && (
                <div className="bg-[#0B2348] border-b border-[#1E3A66] px-2 pt-1 flex items-stretch gap-1 shrink-0">
                  {/* TAB 1: AI COUNSELLOR */}
                  <button
                    type="button"
                    onClick={() => setActiveTab('counsellor')}
                    className={`flex-1 flex items-center justify-center gap-2 py-2 px-2.5 rounded-t-xl transition-all cursor-pointer border-b-2 ${activeTab === 'counsellor'
                      ? 'bg-white dark:bg-[#071832] text-[#0B2348] dark:text-[#EBA51B] border-[#D9A12E] shadow-xs'
                      : 'text-gray-300 hover:text-white hover:bg-white/5 border-transparent'
                      }`}
                    aria-selected={activeTab === 'counsellor'}
                    role="tab"
                  >
                    <GraduationCap
                      size={16}
                      className={
                        activeTab === 'counsellor' ? 'text-[#D9A12E]' : 'text-gray-400'
                      }
                    />
                    <div className="flex flex-col text-left leading-tight">
                      <span
                        className={`text-xs font-bold ${activeTab === 'counsellor' ? 'text-[#0B2348] dark:text-white' : 'text-white'
                          }`}
                      >
                        AI Counsellor
                      </span>
                      <span
                        className={`text-[9.5px] font-medium ${activeTab === 'counsellor' ? 'text-[#D9A12E]' : 'text-gray-300'
                          }`}
                      >
                        6-Step College Finder
                      </span>
                    </div>
                  </button>

                  {/* TAB 2: INSTANT ANSWERS */}
                  <button
                    type="button"
                    onClick={() => setActiveTab('chat')}
                    className={`flex-1 flex items-center justify-center gap-2 py-2 px-2.5 rounded-t-xl transition-all cursor-pointer border-b-2 ${activeTab === 'chat'
                      ? 'bg-white dark:bg-[#071832] text-[#0B2348] dark:text-[#EBA51B] border-[#D9A12E] shadow-xs'
                      : 'text-gray-300 hover:text-white hover:bg-white/5 border-transparent'
                      }`}
                    aria-selected={activeTab === 'chat'}
                    role="tab"
                  >
                    <MessageSquare
                      size={16}
                      className={
                        activeTab === 'chat' ? 'text-[#D9A12E]' : 'text-gray-400'
                      }
                    />
                    <div className="flex flex-col text-left leading-tight">
                      <span
                        className={`text-xs font-bold ${activeTab === 'chat' ? 'text-[#0B2348] dark:text-white' : 'text-white'
                          }`}
                      >
                        Instant Answers
                      </span>
                      <span
                        className={`text-[9.5px] font-medium ${activeTab === 'chat' ? 'text-[#D9A12E]' : 'text-gray-300'
                          }`}
                      >
                        Ask Anything About Admissions
                      </span>
                    </div>
                  </button>
                </div>
              )}

              {/* ── TAB CONTENT (PRESERVES STATE ON SWITCHING) ── */}
              {!minimised && (
                <div className="flex-1 overflow-hidden relative bg-[#F5F7FA] dark:bg-[#071832]">
                  {/* Pane 1: AI Counsellor (6-Step College Finder) */}
                  <div
                    className={`h-full flex flex-col ${activeTab === 'counsellor' ? 'block' : 'hidden'
                      }`}
                  >
                    <CounsellingBotContent
                      onClose={() => setOpen(false)}
                      onMinimise={() => setMinimised(true)}
                    />
                  </div>

                  {/* Pane 2: Instant Answers (Conversational AI Chatbot) */}
                  <div
                    className={`h-full flex flex-col ${activeTab === 'chat' ? 'block' : 'hidden'
                      }`}
                  >
                    <ChatbotContent
                      onClose={() => setOpen(false)}
                      onMinimise={() => setMinimised(true)}
                    />
                  </div>
                </div>
              )}
            </div>
          </>
        )
      }
    </>
  );
}
