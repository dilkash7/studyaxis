'use client';
import { useState, useEffect } from 'react';
import {
  Sparkles,
  GraduationCap,
  MessageSquare,
  MessageCircle,
  Phone,
  X,
  ChevronRight
} from 'lucide-react';
import CounsellingBotContent from '@/components/frontend/CounsellingBotContent';
import ChatbotContent from '@/components/frontend/ChatbotContent';
import { useHomepageSettings } from '@/components/frontend/useHomepageSettings';

function WhatsAppSvgIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="#25D366" className="shrink-0">
      <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/>
    </svg>
  );
}

export default function UnifiedAssistanceLauncher() {
  const [open, setOpen] = useState(false);
  const [activeView, setActiveView] = useState<'menu' | 'counsellor' | 'chat'>('menu');
  const { whatsapp, phone } = useHomepageSettings();

  // Prevent background scroll when full modal is open
  useEffect(() => {
    if (open && activeView !== 'menu') {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'unset';
    }
    return () => {
      document.body.style.overflow = 'unset';
    };
  }, [open, activeView]);

  return (
    <div className="relative z-50">
      {/* FLOATING "NEED HELP?" BUTTON MATCHING REFERENCE SCREENSHOT */}
      {!open && (
        <button
          onClick={() => {
            setOpen(true);
            setActiveView('menu');
          }}
          className="fixed bottom-[calc(1.25rem+env(safe-area-inset-bottom))] right-4 sm:right-6 z-40 bg-[#064E3B] hover:bg-[#065F46] text-white px-4 py-2.5 rounded-full shadow-xl border border-emerald-600/50 flex items-center gap-2 transition-all duration-200 active:scale-95 cursor-pointer group"
          title="Need Help? Contact Counselling & AI Guidance"
          aria-label="Need Help"
        >
          <MessageSquare size={16} className="text-white fill-white/20" />
          <span className="text-xs sm:text-sm font-bold tracking-tight">
            Need Help?
          </span>
        </button>
      )}

      {/* ASSISTANCE MENU / BOTTOM SHEET */}
      {open && activeView === 'menu' && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-black/50 backdrop-blur-xs animate-in fade-in duration-150">
          <div className="bg-white w-full sm:max-w-sm rounded-t-3xl sm:rounded-3xl shadow-2xl border border-gray-200 overflow-hidden animate-in slide-in-from-bottom sm:zoom-in-95 duration-200">
            {/* Header */}
            <div className="bg-[#0B2348] text-white p-4 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="w-7 h-7 rounded-full bg-[#E9A21A] text-[#071832] flex items-center justify-center">
                  <Sparkles size={14} />
                </div>
                <div>
                  <h3 className="text-xs sm:text-sm font-black text-white">
                    StudyAxis Assistance
                  </h3>
                  <p className="text-[10px] text-gray-300">
                    How can we help your admission search today?
                  </p>
                </div>
              </div>

              <button
                onClick={() => setOpen(false)}
                className="w-7 h-7 rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center transition cursor-pointer"
              >
                <X size={15} />
              </button>
            </div>

            {/* Menu Options */}
            <div className="p-3.5 space-y-2">
              {/* Option 1: AI College Counsellor */}
              <button
                onClick={() => setActiveView('counsellor')}
                className="w-full p-3 rounded-2xl bg-[#F7F9FC] hover:bg-[#FFF0CC]/60 border border-gray-200 hover:border-[#E9A21A]/50 flex items-center justify-between text-left transition group cursor-pointer"
              >
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-xl bg-[#0B2348] text-white flex items-center justify-center shrink-0">
                    <GraduationCap size={18} className="text-[#E9A21A]" />
                  </div>
                  <div>
                    <span className="text-xs font-bold text-[#0B2348] block group-hover:text-[#E9A21A] transition-colors">
                      AI College Counsellor
                    </span>
                    <span className="text-[10px] text-[#53647D]">
                      6-step interactive college finder
                    </span>
                  </div>
                </div>
                <ChevronRight size={15} className="text-gray-400 group-hover:text-[#0B2348] transition" />
              </button>

              {/* Option 2: Instant AI Chat */}
              <button
                onClick={() => setActiveView('chat')}
                className="w-full p-3 rounded-2xl bg-[#F7F9FC] hover:bg-[#FFF0CC]/60 border border-gray-200 hover:border-[#E9A21A]/50 flex items-center justify-between text-left transition group cursor-pointer"
              >
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-xl bg-[#0B2348] text-white flex items-center justify-center shrink-0">
                    <MessageCircle size={18} className="text-[#E9A21A]" />
                  </div>
                  <div>
                    <span className="text-xs font-bold text-[#0B2348] block group-hover:text-[#E9A21A] transition-colors">
                      StudyAxis AI Assistant
                    </span>
                    <span className="text-[10px] text-[#53647D]">
                      Instant answers to admission queries
                    </span>
                  </div>
                </div>
                <ChevronRight size={15} className="text-gray-400 group-hover:text-[#0B2348] transition" />
              </button>

              {/* Option 3: WhatsApp Chat */}
              <a
                href={`https://wa.me/${whatsapp}?text=${encodeURIComponent('Hi StudyAxis, I would like admission guidance for Indian colleges.')}`}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => setOpen(false)}
                className="w-full p-3 rounded-2xl bg-[#F7F9FC] hover:bg-emerald-50 border border-gray-200 hover:border-emerald-300 flex items-center justify-between text-left transition group"
              >
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-xl bg-emerald-100 flex items-center justify-center shrink-0">
                    <WhatsAppSvgIcon />
                  </div>
                  <div>
                    <span className="text-xs font-bold text-[#0B2348] block group-hover:text-emerald-700 transition-colors">
                      WhatsApp Counsellor
                    </span>
                    <span className="text-[10px] text-[#53647D]">
                      Direct chat with official advisor
                    </span>
                  </div>
                </div>
                <ChevronRight size={15} className="text-gray-400 group-hover:text-[#0B2348] transition" />
              </a>

              {/* Option 4: Direct Phone Call */}
              <a
                href={`tel:${phone.replace(/\D/g, '')}`}
                onClick={() => setOpen(false)}
                className="w-full p-3 rounded-2xl bg-[#F7F9FC] hover:bg-blue-50 border border-gray-200 hover:border-blue-300 flex items-center justify-between text-left transition group"
              >
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-xl bg-blue-100 text-blue-800 flex items-center justify-center shrink-0">
                    <Phone size={18} />
                  </div>
                  <div>
                    <span className="text-xs font-bold text-[#0B2348] block group-hover:text-blue-700 transition-colors">
                      Call Admissions Office
                    </span>
                    <span className="text-[10px] text-[#53647D]">
                      {phone} (Mon - Sat, 9am - 7pm)
                    </span>
                  </div>
                </div>
                <ChevronRight size={15} className="text-gray-400 group-hover:text-[#0B2348] transition" />
              </a>
            </div>

            <div className="p-3 bg-gray-50 border-t border-gray-100 text-center">
              <span className="text-[10.5px] text-gray-500 font-medium">
                Free &amp; confidential student advisory by StudyAxis
              </span>
            </div>
          </div>
        </div>
      )}

      {/* FULL MODAL: AI Counsellor */}
      {open && activeView === 'counsellor' && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 bg-black/60 backdrop-blur-xs animate-in fade-in duration-200">
          <div className="bg-white w-full max-w-xl h-[88vh] max-h-[720px] rounded-3xl shadow-2xl flex flex-col overflow-hidden animate-in zoom-in-95 duration-200">
            <div className="bg-[#0B2348] text-white p-3.5 sm:p-4 flex items-center justify-between shrink-0">
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setActiveView('menu')}
                  className="text-xs font-bold text-[#E9A21A] hover:underline cursor-pointer mr-1"
                >
                  ← Back
                </button>
                <h3 className="text-xs sm:text-sm font-black">AI College Counsellor</h3>
              </div>
              <button
                onClick={() => setOpen(false)}
                className="w-7 h-7 rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center cursor-pointer"
              >
                <X size={15} />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto p-2 sm:p-4">
              <CounsellingBotContent />
            </div>
          </div>
        </div>
      )}

      {/* FULL MODAL: StudyAxis AI Chat */}
      {open && activeView === 'chat' && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 bg-black/60 backdrop-blur-xs animate-in fade-in duration-200">
          <div className="bg-white w-full max-w-md h-[85vh] max-h-[660px] rounded-3xl shadow-2xl flex flex-col overflow-hidden animate-in zoom-in-95 duration-200">
            <div className="bg-[#0B2348] text-white p-3.5 sm:p-4 flex items-center justify-between shrink-0">
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setActiveView('menu')}
                  className="text-xs font-bold text-[#E9A21A] hover:underline cursor-pointer mr-1"
                >
                  ← Back
                </button>
                <h3 className="text-xs sm:text-sm font-black">StudyAxis AI Assistant</h3>
              </div>
              <button
                onClick={() => setOpen(false)}
                className="w-7 h-7 rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center cursor-pointer"
              >
                <X size={15} />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto p-2">
              <ChatbotContent />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
