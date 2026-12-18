'use client';
import { useState, useEffect, useRef } from 'react';
import axios from 'axios';
import {
  MessageCircle,
  Send,
  ExternalLink,
  MessageSquare,
} from 'lucide-react';
import Link from 'next/link';
import { useHomepageSettings } from './useHomepageSettings';

interface ChatbotContentProps {
  onClose?: () => void;
  onMinimise?: () => void;
  isMobileModal?: boolean;
}

interface ChatbotQAItem {
  _id?: string;
  question: string;
  answer: string;
  active?: boolean;
}

type ChatMessage = {
  from: 'user' | 'bot';
  text: string;
  actionUrl?: string;
  actionLabel?: string;
  whatsapp?: boolean;
};

const SUGGESTED_QUESTIONS = [
  'Admission Process',
  'Fee Details',
  'Available Courses',
  'Find a College',
  'Study Abroad',
  'Talk to Counsellor',
];

export default function ChatbotContent({
  onClose,
}: ChatbotContentProps) {
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      from: 'bot',
      text: "Hello! Welcome to StudyAxis.\n\nI'm your education assistant. Ask me about colleges, undergraduate courses, fee structures, admission procedures and study abroad opportunities.",
    },
  ]);
  const [input, setInput] = useState('');
  const [typing, setTyping] = useState(false);
  const [qaList, setQaList] = useState<ChatbotQAItem[]>([]);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const { whatsapp } = useHomepageSettings();

  // Fetch admin configured QA database entries
  useEffect(() => {
    axios
      .get('/api/chatbot')
      .then((res) => {
        if (Array.isArray(res.data)) {
          setQaList(res.data);
        }
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, typing]);

  const generateAnswer = (query: string): ChatMessage => {
    const q = query.toLowerCase().trim();

    // 1. Check custom DB QAs first
    for (const item of qaList) {
      if (item.question && q.includes(item.question.toLowerCase())) {
        return { from: 'bot', text: item.answer };
      }
    }

    // 2. Intelligent conversational match for recommended questions & admissions
    if (q.includes('admission') || q.includes('process') || q.includes('apply')) {
      return {
        from: 'bot',
        text: '🎓 **Admission Process 2026–27:**\n1. **Course & College Shortlisting:** Review colleges by eligibility, budget, and location.\n2. **Document Verification:** Submit 10th/12th marksheets & entrance scorecards.\n3. **Seat Booking:** Direct admission confirmation with official institutional receipts.\n\nWould you like our counsellor to guide you step-by-step?',
        actionUrl: `https://wa.me/${whatsapp}?text=${encodeURIComponent('Hi StudyAxis, I need details about the admission process.')}`,
        actionLabel: 'Chat with Senior Counsellor',
        whatsapp: true,
      };
    }

    if (q.includes('fee') || q.includes('cost') || q.includes('budget') || q.includes('scholarship')) {
      return {
        from: 'bot',
        text: '💰 **Fee Details & Financial Support:**\n• Fees vary by course and university quota (Government vs. Management).\n• **Zero Hidden Charges:** We provide official approved fee breakdowns with instalment schedules.\n• **Scholarship & Education Loans:** Full guidance on state scholarships and bank loan documentation.',
        actionUrl: '/search',
        actionLabel: 'Compare College Fees',
      };
    }

    if (q.includes('course') || q.includes('programme') || q.includes('stream') || q.includes('engineering') || q.includes('medical') || q.includes('nursing')) {
      return {
        from: 'bot',
        text: '📚 **Available Programmes:**\nWe guide students across **200+ programmes**:\n• **Medical & Allied:** MBBS, BDS, B.Sc Nursing, BPT, BASLP, MLT\n• **Technology:** B.E. / B.Tech (CSE, AI/ML, Data Science, Cyber)\n• **Management & Commerce:** BBA, B.Com, MBA\n• **Computer Applications:** BCA, MCA\n• **Pharmacy & Architecture:** B.Pharm, Pharm.D, B.Arch',
        actionUrl: '/search',
        actionLabel: 'Explore All Courses',
      };
    }

    if (q.includes('find') || q.includes('college') || q.includes('mangalore') || q.includes('bangalore') || q.includes('chennai')) {
      return {
        from: 'bot',
        text: '🏫 **College Discovery:**\nWe have verified partnerships with premier colleges in **Mangalore**, **Bangalore**, and **Chennai** offering modern campus facilities, clinical rotations, and robust placement cells.',
        actionUrl: '/india',
        actionLabel: 'Browse Colleges in India',
      };
    }

    if (q.includes('abroad') || q.includes('russia') || q.includes('uzbekistan') || q.includes('international') || q.includes('visa')) {
      return {
        from: 'bot',
        text: '🌍 **Study Abroad Opportunities:**\n• **MBBS in Russia & Uzbekistan:** NMC and WHO recognized, 100% English medium, high FMGE/NExT passing track record.\n• **Affordable Tuition:** Fees starting from ₹15 Lakhs for full 6-year courses.\n• **Complete Visa & Travel Assistance:** End-to-end documentation support.',
        actionUrl: '/abroad',
        actionLabel: 'Explore Study Abroad',
      };
    }

    if (q.includes('talk') || q.includes('counsellor') || q.includes('call') || q.includes('contact') || q.includes('phone')) {
      return {
        from: 'bot',
        text: '📞 **Speak with StudyAxis Counsellor:**\nOur expert admissions team is ready to assist you free of charge. You can call directly or message us on WhatsApp right away!',
        actionUrl: `https://wa.me/${whatsapp}?text=${encodeURIComponent('Hi StudyAxis, I would like to talk to a counsellor regarding my college admissions.')}`,
        actionLabel: 'WhatsApp Counsellor',
        whatsapp: true,
      };
    }

    return {
      from: 'bot',
      text: `Thank you for asking about **${query}**! Our admission counsellors will provide you with precise details. Feel free to connect directly via WhatsApp or browse our courses.`,
      actionUrl: `https://wa.me/${whatsapp}?text=${encodeURIComponent(`Hi StudyAxis, I have an enquiry: ${query}`)}`,
      actionLabel: 'Ask Counsellor on WhatsApp',
      whatsapp: true,
    };
  };

  const handleSend = (textToSend?: string) => {
    const query = (textToSend || input).trim();
    if (!query) return;

    setMessages((prev) => [...prev, { from: 'user', text: query }]);
    if (!textToSend) setInput('');
    setTyping(true);

    setTimeout(() => {
      const response = generateAnswer(query);
      setMessages((prev) => [...prev, response]);
      setTyping(false);
    }, 450);
  };

  return (
    <div className="flex flex-col h-full bg-[#F5F7FA]">
      {/* Messages Scroll Area */}
      <div className="flex-1 overflow-y-auto p-4 space-y-3 text-xs sm:text-sm">
        {messages.map((m, i) => (
          <div
            key={i}
            className={`flex ${m.from === 'user' ? 'justify-end' : 'justify-start'} animate-in fade-in duration-150`}
          >
            {m.from === 'bot' && (
              <div className="w-7 h-7 rounded-full bg-[#0B2348] text-[#D9A12E] flex items-center justify-center shrink-0 mr-2 shadow-xs border border-[#D9A12E]/30">
                <MessageCircle size={15} />
              </div>
            )}

            <div
              className={`max-w-[85%] sm:max-w-[80%] rounded-2xl p-3 leading-relaxed shadow-xs ${
                m.from === 'user'
                  ? 'bg-[#0B2348] text-white rounded-br-xs'
                  : 'bg-white text-[#172033] border border-[#E5E9F0] rounded-bl-xs'
              }`}
            >
              <div className="whitespace-pre-line">
                {m.text.split('**').map((part, idx) =>
                  idx % 2 === 1 ? (
                    <strong key={idx} className="font-bold text-[#0B2348]">
                      {part}
                    </strong>
                  ) : (
                    part
                  )
                )}
              </div>

              {m.actionUrl && (
                <div className="mt-2.5 pt-2 border-t border-gray-100">
                  {m.whatsapp ? (
                    <a
                      href={m.actionUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 bg-[#25D366] hover:bg-[#20BD5A] text-white text-xs font-bold px-3 py-1.5 rounded-lg shadow-xs transition"
                    >
                      <MessageSquare size={13} />
                      <span>{m.actionLabel}</span>
                    </a>
                  ) : (
                    <Link
                      href={m.actionUrl}
                      onClick={onClose}
                      className="inline-flex items-center gap-1.5 bg-[#0B2348] hover:bg-[#071832] text-white text-xs font-bold px-3 py-1.5 rounded-lg shadow-xs transition"
                    >
                      <span>{m.actionLabel}</span>
                      <ExternalLink size={11} />
                    </Link>
                  )}
                </div>
              )}
            </div>
          </div>
        ))}

        {typing && (
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-full bg-[#0B2348] text-[#D9A12E] flex items-center justify-center shrink-0 shadow-xs border border-[#D9A12E]/30">
              <MessageCircle size={15} />
            </div>
            <div className="bg-white rounded-2xl rounded-bl-xs px-3.5 py-2.5 shadow-xs border border-[#E5E9F0] flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 bg-[#D9A12E] rounded-full animate-bounce" />
              <span
                className="w-1.5 h-1.5 bg-[#D9A12E] rounded-full animate-bounce"
                style={{ animationDelay: '150ms' }}
              />
              <span
                className="w-1.5 h-1.5 bg-[#D9A12E] rounded-full animate-bounce"
                style={{ animationDelay: '300ms' }}
              />
            </div>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Suggested Questions Pills */}
      <div className="px-3.5 py-2 border-t border-[#E5E9F0] bg-white flex flex-wrap gap-1.5 shrink-0">
        {SUGGESTED_QUESTIONS.map((q) => (
          <button
            key={q}
            onClick={() => handleSend(q)}
            className="text-[11px] font-semibold bg-[#F5F7FA] hover:bg-[#F6E8C7]/60 active:bg-[#F6E8C7] text-[#0B2348] hover:text-[#7A570E] px-2.5 py-1 rounded-full border border-[#E5E9F0] hover:border-[#D9A12E] transition cursor-pointer"
          >
            {q}
          </button>
        ))}
      </div>

      {/* Message Input Box */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          handleSend();
        }}
        className="p-3 border-t border-[#E5E9F0] bg-white flex items-center gap-2 shrink-0"
      >
        <input
          type="text"
          placeholder="Ask a question about admissions, fees, courses..."
          value={input}
          onChange={(e) => setInput(e.target.value)}
          className="flex-1 text-xs sm:text-sm border border-[#E5E9F0] rounded-xl px-3.5 py-2.5 bg-[#F5F7FA] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#D9A12E] text-[#172033] transition"
        />
        <button
          type="submit"
          disabled={!input.trim()}
          className="bg-[#0B2348] hover:bg-[#071832] disabled:opacity-40 text-white p-2.5 rounded-xl shadow-xs transition cursor-pointer shrink-0"
        >
          <Send size={15} className="text-[#D9A12E]" />
        </button>
      </form>
    </div>
  );
}

