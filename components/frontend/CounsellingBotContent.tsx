'use client';
import { useState, useEffect, useRef } from 'react';
import axios from 'axios';
import {
  GraduationCap,
  RotateCcw,
  Sparkles,
  ArrowRight,
  ExternalLink,
  CheckCircle2,
  Phone,
  MessageSquare,
} from 'lucide-react';
import Link from 'next/link';

export type Message = {
  from: 'user' | 'bot';
  text: string;
  type?: string;
  options?: string[];
  results?: any[];
  whatsappUrl?: string;
};

interface CounsellingBotContentProps {
  onClose?: () => void;
  onMinimise?: () => void;
  isMobileModal?: boolean;
}

export default function CounsellingBotContent({
  onClose,
  onMinimise,
  isMobileModal = false,
}: CounsellingBotContentProps) {
  const [messages, setMessages] = useState<Message[]>([]);
  const [step, setStep] = useState(0);
  const [answers, setAnswers] = useState<any>({});
  const [loading, setLoading] = useState(false);
  const [leadForm, setLeadForm] = useState({ name: '', phone: '' });
  const [showLeadForm, setShowLeadForm] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const callAI = async (currentStep: number, currentAnswers: any) => {
    setLoading(true);
    try {
      const res = await axios.post('/api/chatbot-ai', {
        step: currentStep,
        answers: currentAnswers,
      });
      const data = res.data;
      setMessages((prev) => [
        ...prev,
        {
          from: 'bot',
          text: data.message,
          type: data.type,
          options: data.options,
          results: data.results,
          whatsappUrl: data.whatsappUrl,
        },
      ]);
      if (data.nextStep !== undefined) setStep(data.nextStep);
      if (data.type === 'lead_form') setShowLeadForm(true);
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          from: 'bot',
          text: 'Sorry, something went wrong connecting to the college database. Please try again!',
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const startChat = async () => {
    setMessages([]);
    setStep(0);
    setAnswers({});
    setShowLeadForm(false);
    setLeadForm({ name: '', phone: '' });
    await callAI(0, {});
  };

  useEffect(() => {
    if (messages.length === 0) {
      startChat();
    }
  }, []);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, loading]);

  const handleOption = async (option: string) => {
    setMessages((prev) => [...prev, { from: 'user', text: option }]);
    const newAnswers = { ...answers };

    if (step === 1) newAnswers.stream = option;
    else if (step === 2) newAnswers.degree = option;
    else if (step === 3) newAnswers.specialization = option;
    else if (step === 4) newAnswers.budget = option;
    else if (step === 5) newAnswers.score = option;
    else if (step === 6) newAnswers.location = option;
    else if (step === 7) newAnswers.wantsHelp = option;

    setAnswers(newAnswers);
    await callAI(step, newAnswers);
  };

  const handleLeadSubmit = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!leadForm.name.trim() || !leadForm.phone.trim()) {
      return alert('Please enter both your name and phone number.');
    }
    setMessages((prev) => [
      ...prev,
      { from: 'user', text: `${leadForm.name} — ${leadForm.phone}` },
    ]);
    setShowLeadForm(false);
    const newAnswers = {
      ...answers,
      leadName: leadForm.name,
      leadPhone: leadForm.phone,
    };
    setAnswers(newAnswers);
    await callAI(8, newAnswers);
  };

  const totalSteps = 6;
  const currentStepNum = Math.min(Math.max(step, 1), totalSteps);
  const progressPct = step === 0 ? 10 : (currentStepNum / totalSteps) * 100;

  return (
    <div className="flex flex-col h-full bg-[#F5F7FA]">
      {/* Sub-header Progress Indicator */}
      <div className="bg-[#0B2348] text-white px-4 py-2.5 border-t border-[#071832]/30 flex flex-col gap-1.5 shrink-0">
        <div className="flex items-center justify-between text-[11px] font-semibold text-gray-300">
          <span className="flex items-center gap-1.5">
            <Sparkles size={12} className="text-[#D9A12E]" />
            <span>Guided 6-Step Admission Finder</span>
          </span>
          <div className="flex items-center gap-2">
            <span className="text-[#D9A12E] font-bold">
              {step > 0 && step <= totalSteps ? `Step ${currentStepNum}/6` : 'Interactive'}
            </span>
            <button
              onClick={startChat}
              className="text-gray-400 hover:text-white p-1 rounded transition"
              title="Restart Discovery"
            >
              <RotateCcw size={12} />
            </button>
          </div>
        </div>

        {/* Progress Bar */}
        <div className="h-1.5 bg-white/10 rounded-full overflow-hidden">
          <div
            className="h-full bg-gradient-to-r from-[#D9A12E] to-[#F6E8C7] rounded-full transition-all duration-500 ease-out"
            style={{ width: `${progressPct}%` }}
          />
        </div>
      </div>

      {/* Messages Scroll Area */}
      <div className="flex-1 overflow-y-auto p-4 space-y-3.5 text-xs sm:text-sm">
        {messages.map((m, i) => (
          <div
            key={i}
            className={`flex ${m.from === 'user' ? 'justify-end' : 'justify-start'} animate-in fade-in duration-200`}
          >
            {m.from === 'bot' && (
              <div className="w-7 h-7 rounded-full bg-[#0B2348] text-[#D9A12E] flex items-center justify-center shrink-0 mr-2 shadow-xs border border-[#D9A12E]/30">
                <GraduationCap size={15} />
              </div>
            )}

            <div
              className={`max-w-[85%] sm:max-w-[80%] rounded-2xl p-3.5 leading-relaxed shadow-xs ${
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

              {/* Option Selection Buttons */}
              {m.type === 'options' && m.options && m.options.length > 0 && (
                <div className="mt-3 grid grid-cols-1 gap-1.5 pt-2 border-t border-gray-100">
                  {m.options.map((opt, j) => (
                    <button
                      key={j}
                      onClick={() => handleOption(opt)}
                      disabled={loading}
                      className="w-full text-left px-3 py-2 bg-[#F5F7FA] hover:bg-[#F6E8C7]/50 active:bg-[#F6E8C7] text-[#0B2348] hover:text-[#7A570E] font-medium rounded-xl text-xs sm:text-sm transition-all border border-[#E5E9F0] hover:border-[#D9A12E] disabled:opacity-50 cursor-pointer shadow-2xs"
                    >
                      {opt}
                    </button>
                  ))}
                </div>
              )}

              {/* College Recommendation Results */}
              {m.type === 'results' && m.results && m.results.length > 0 && (
                <div className="mt-3.5 space-y-2.5 pt-2 border-t border-gray-100">
                  {m.results.map((r: any, j: number) => (
                    <div
                      key={j}
                      className="bg-[#FAFBFD] rounded-xl p-3 border border-[#E5E9F0] hover:border-[#D9A12E]/50 transition shadow-2xs"
                    >
                      <div className="flex items-start gap-2.5">
                        {r.image && (
                          <img
                            src={r.image}
                            alt={r.name}
                            className="w-12 h-12 rounded-lg object-cover shrink-0 border border-gray-200"
                            onError={(e) => {
                              (e.currentTarget as HTMLImageElement).style.display = 'none';
                            }}
                          />
                        )}
                        <div className="min-w-0 flex-1">
                          <p className="font-bold text-[#0B2348] text-xs sm:text-sm truncate">
                            {r.name}
                          </p>
                          <p className="text-[11px] text-[#687386] truncate mt-0.5">
                            📍 {r.location}
                          </p>
                          <p className="text-[11px] text-[#687386] truncate">
                            📚 {r.course}
                          </p>
                          <p className="text-[11px] font-bold text-[#059669] mt-0.5">
                            💰 Total Fee: {r.fees}
                          </p>

                          <div className="flex flex-wrap gap-1 mt-1.5">
                            {r.loanAvailable && (
                              <span className="text-[9.5px] bg-blue-50 text-blue-700 font-bold px-2 py-0.5 rounded-full border border-blue-100">
                                Loan Support
                              </span>
                            )}
                            {r.scholarshipAvailable && (
                              <span className="text-[9.5px] bg-amber-50 text-[#7A570E] font-bold px-2 py-0.5 rounded-full border border-amber-100">
                                Scholarship
                              </span>
                            )}
                          </div>
                        </div>
                      </div>

                      <div className="mt-2.5 flex items-center gap-2">
                        <Link
                          href={`/college/${r.slug || r._id}`}
                          onClick={onClose}
                          className="flex-1 text-center bg-[#0B2348] hover:bg-[#071832] text-white text-xs font-bold py-1.5 px-3 rounded-lg transition flex items-center justify-center gap-1 shadow-2xs"
                        >
                          <span>View Details</span>
                          <ExternalLink size={11} />
                        </Link>
                      </div>
                    </div>
                  ))}

                  <div className="pt-2 flex flex-col gap-1.5">
                    <button
                      onClick={() => handleOption('Yes, help me apply! 🙋')}
                      className="w-full text-center px-3 py-2 bg-[#D9A12E] hover:bg-[#C28E24] text-white font-bold rounded-xl text-xs transition shadow-xs cursor-pointer"
                    >
                      Yes, help me apply! 🙋
                    </button>
                    <button
                      onClick={() => handleOption('No, let me search again 🔄')}
                      className="w-full text-center px-3 py-1.5 bg-white hover:bg-gray-100 text-[#687386] rounded-xl text-xs transition border border-[#E5E9F0] cursor-pointer"
                    >
                      🔄 Search different course / location
                    </button>
                  </div>
                </div>
              )}

              {/* WhatsApp direct contact URL */}
              {m.whatsappUrl && (
                <a
                  href={m.whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-3 flex items-center justify-center gap-2 bg-[#25D366] hover:bg-[#20BD5A] text-white px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold shadow-sm transition"
                >
                  <MessageSquare size={16} />
                  <span>Connect with Counsellor on WhatsApp</span>
                </a>
              )}

              {/* End state restart button */}
              {m.type === 'end' && (
                <button
                  onClick={startChat}
                  className="mt-3 w-full text-xs text-[#0B2348] border border-[#0B2348]/20 hover:bg-[#F5F7FA] font-bold py-2 rounded-xl transition cursor-pointer flex items-center justify-center gap-1.5"
                >
                  <RotateCcw size={13} />
                  <span>Start New Discovery</span>
                </button>
              )}
            </div>
          </div>
        ))}

        {/* Lead Form Panel */}
        {showLeadForm && (
          <form
            onSubmit={handleLeadSubmit}
            className="bg-white rounded-2xl border-2 border-[#D9A12E]/40 p-4 shadow-md space-y-2.5 animate-in fade-in zoom-in-95 duration-150"
          >
            <div className="flex items-center gap-2 text-xs font-bold text-[#0B2348]">
              <CheckCircle2 size={16} className="text-[#D9A12E]" />
              <span>Get Free Counselling & Application Support</span>
            </div>
            <p className="text-[11px] text-[#687386]">
              Share your details and an experienced counsellor will connect with you.
            </p>

            <input
              type="text"
              required
              placeholder="Your Full Name"
              value={leadForm.name}
              onChange={(e) => setLeadForm({ ...leadForm, name: e.target.value })}
              className="w-full border border-[#E5E9F0] rounded-xl px-3 py-2 text-xs text-[#172033] bg-[#F5F7FA] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#D9A12E]"
            />
            <input
              type="tel"
              required
              placeholder="Your Phone / WhatsApp Number"
              value={leadForm.phone}
              onChange={(e) => setLeadForm({ ...leadForm, phone: e.target.value })}
              className="w-full border border-[#E5E9F0] rounded-xl px-3 py-2 text-xs text-[#172033] bg-[#F5F7FA] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#D9A12E]"
            />

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-[#0B2348] hover:bg-[#071832] text-white py-2.5 rounded-xl text-xs font-bold transition flex items-center justify-center gap-1.5 shadow-sm cursor-pointer"
            >
              <span>Submit & Get Call</span>
              <ArrowRight size={14} className="text-[#D9A12E]" />
            </button>
          </form>
        )}

        {/* Loading Indicator */}
        {loading && (
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-full bg-[#0B2348] text-[#D9A12E] flex items-center justify-center shrink-0 shadow-xs border border-[#D9A12E]/30">
              <GraduationCap size={15} />
            </div>
            <div className="bg-white rounded-2xl rounded-bl-xs px-4 py-3 shadow-xs border border-[#E5E9F0] flex items-center gap-1.5">
              {[0, 150, 300].map((d) => (
                <span
                  key={d}
                  className="w-2 h-2 bg-[#D9A12E] rounded-full animate-bounce"
                  style={{ animationDelay: `${d}ms` }}
                />
              ))}
            </div>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Footer Info Strip */}
      <div className="border-t border-[#E5E9F0] bg-white px-4 py-2 text-center shrink-0">
        <p className="text-[10px] text-[#687386]">
          AI Guided Discovery • Official StudyAxis Admissions Network
        </p>
      </div>
    </div>
  );
}

