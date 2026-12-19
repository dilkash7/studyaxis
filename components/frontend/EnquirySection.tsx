'use client';
import { useState, useEffect, useRef } from 'react';
import axios from 'axios';
import { Send, CheckCircle2, ChevronDown, GraduationCap } from 'lucide-react';
import { buildWhatsAppURL } from '@/lib/whatsapp';

interface AutocompleteInputProps {
  label: string;
  required?: boolean;
  placeholder: string;
  value: string;
  onChange: (val: string) => void;
  suggestions: string[];
}

function AutocompleteInput({
  label,
  required,
  placeholder,
  value,
  onChange,
  suggestions,
}: AutocompleteInputProps) {
  const [open, setOpen] = useState(false);
  const [filtered, setFiltered] = useState<string[]>([]);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const handleChange = (val: string) => {
    onChange(val);
    if (val.trim().length > 0) {
      const f = suggestions.filter((s) => s.toLowerCase().includes(val.toLowerCase()));
      setFiltered(f);
      setOpen(f.length > 0);
    } else {
      setFiltered(suggestions.slice(0, 15));
      setOpen(suggestions.length > 0);
    }
  };

  const handleFocus = () => {
    if (suggestions.length > 0) {
      const f = value.trim()
        ? suggestions.filter((s) => s.toLowerCase().includes(value.toLowerCase()))
        : suggestions.slice(0, 15);
      setFiltered(f);
      setOpen(f.length > 0);
    }
  };

  return (
    <div ref={ref} className="relative">
      <label className="block text-xs font-bold text-[#172033] mb-1.5">
        {label} {required && <span className="text-red-500">*</span>}
      </label>
      <input
        type="text"
        placeholder={placeholder}
        value={value}
        onChange={(e) => handleChange(e.target.value)}
        onFocus={handleFocus}
        autoComplete="off"
        className="w-full border border-[#E5E9F0] rounded-xl px-3.5 py-2.5 text-xs sm:text-sm text-[#172033] bg-[#F5F7FA] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#D9A12E] transition"
      />
      {open && filtered.length > 0 && (
        <div className="absolute z-50 w-full mt-1 bg-white border border-[#E5E9F0] rounded-xl shadow-xl max-h-44 overflow-y-auto">
          {filtered.map((s, i) => (
            <button
              key={i}
              type="button"
              onMouseDown={() => {
                onChange(s);
                setOpen(false);
              }}
              className="w-full text-left px-3.5 py-2 text-xs sm:text-sm text-[#172033] hover:bg-[#F5F7FA] hover:text-[#0B2348] transition border-b border-gray-50 last:border-0"
            >
              {s}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

export default function EnquirySection({
  preselectedCourse = '',
  preselectedCollege = '',
}: {
  preselectedCourse?: string;
  preselectedCollege?: string;
}) {
  const [mounted, setMounted] = useState(false);
  const [form, setForm] = useState({
    name: '',
    phone: '',
    email: '',
    stream: '',
    course: preselectedCourse,
    location: '',
    college: preselectedCollege,
    budget: '',
    notes: '',
  });

  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [showOptional, setShowOptional] = useState(false);
  const [courses, setCourses] = useState<string[]>([]);
  const [locations, setLocations] = useState<string[]>([]);
  const [colleges, setColleges] = useState<string[]>([]);

  useEffect(() => {
    setMounted(true);
    Promise.all([
      axios.get('/api/courses'),
      axios.get('/api/locations'),
      axios.get('/api/colleges'),
    ])
      .then(([co, lo, cl]) => {
        if (Array.isArray(co.data)) {
          setCourses(co.data.map((c: any) => c.name).filter(Boolean));
        }
        if (Array.isArray(lo.data)) {
          setLocations(lo.data.map((l: any) => l.name).filter(Boolean));
        }
        if (Array.isArray(cl.data)) {
          setColleges(cl.data.map((c: any) => c.name).filter(Boolean));
        }
      })
      .catch(() => {});
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name.trim() || !form.phone.trim()) {
      return alert('Full Name and Phone Number are required');
    }
    setLoading(true);
    try {
      // 1. Submit lead to database
      await axios.post('/api/leads', {
        name: form.name,
        phone: form.phone,
        email: form.email,
        course: form.course,
        location: form.location,
        college: form.college,
        preferredStream: form.stream,
        budget: form.budget,
        notes: form.notes,
        source: 'Website Homepage Enquiry',
      });

      // 2. If college or course specified, also create application tracker record
      if (form.college || form.course) {
        await axios.post('/api/applications', {
          studentName: form.name,
          phone: form.phone,
          email: form.email,
          collegeName: form.college || 'General Admission Enquiry',
          course: form.course || 'Undergraduate Programme',
          source: 'Website Lead Form',
        }).catch(() => {});
      }

      // 3. Open WhatsApp enquiry chat
      const waUrl = buildWhatsAppURL(form);
      if (typeof window !== 'undefined') {
        window.open(waUrl, '_blank');
      }

      setSuccess(true);
      setForm({
        name: '',
        phone: '',
        email: '',
        stream: '',
        course: '',
        location: '',
        college: '',
        budget: '',
        notes: '',
      });
      setTimeout(() => setSuccess(false), 7000);
    } catch (err: any) {
      alert(err.response?.data?.error || err.message || 'Something went wrong. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  if (!mounted) return null;

  return (
    <section id="enquiry" className="pt-4 pb-4 sm:pt-5 sm:pb-5 lg:pt-6 lg:pb-6 px-4 sm:px-6">
      <div className="max-w-6xl mx-auto rounded-2xl sm:rounded-3xl overflow-hidden shadow-xl border border-[#E5E9F0] grid grid-cols-1 lg:grid-cols-12 bg-white">
        {/* LEFT NAVY PANEL (4 cols) */}
        <div className="lg:col-span-4 bg-[#0B2348] p-4 sm:p-6 lg:p-7 text-white flex flex-col justify-between relative overflow-hidden">
          <div className="relative z-10">
            <h2 className="text-xl sm:text-2xl lg:text-3xl font-black tracking-tight leading-tight mb-2 sm:mb-4">
              Let&apos;s Plan Your <br className="hidden sm:inline" />
              <span className="text-[#D9A12E]">Future Together.</span>
            </h2>
            <p className="text-gray-300 text-xs sm:text-sm font-normal leading-relaxed max-w-sm">
              Tell us what you are looking for. Our team will contact you to discuss suitable courses and college options.
            </p>
          </div>

          {/* Graduation Cap Line Art Illustration */}
          <div className="relative z-10 mt-4 sm:mt-10 flex flex-col items-center sm:items-start">
            <svg
              viewBox="0 0 200 120"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
              className="w-24 h-16 sm:w-36 sm:h-24 text-white/30 stroke-current"
            >
              {/* Cap rhombus top */}
              <polygon
                points="100,20 180,45 100,70 20,45"
                strokeWidth="3.5"
                strokeLinejoin="round"
                fill="none"
              />
              {/* Skull cap contour */}
              <path
                d="M55 58V85C55 98 75 105 100 105C125 105 145 98 145 85V58"
                strokeWidth="3.5"
                strokeLinecap="round"
                strokeLinejoin="round"
                fill="none"
              />
              {/* Tassel line & button */}
              <circle cx="100" cy="45" r="4" fill="currentColor" stroke="none" />
              <path
                d="M100 45C115 50 140 60 148 78V95"
                strokeWidth="3"
                strokeLinecap="round"
                fill="none"
              />
              {/* Tassel tail */}
              <rect x="145" y="93" width="6" height="12" rx="2" fill="currentColor" stroke="none" />
            </svg>
          </div>

          {/* Decorative Background Circles */}
          <div
            className="pointer-events-none absolute -bottom-16 -left-16 w-56 h-56 rounded-full opacity-10"
            style={{ background: 'radial-gradient(circle, #D9A12E, transparent)' }}
          />
        </div>

        {/* RIGHT WHITE FORM PANEL (8 cols) */}
        <div className="lg:col-span-8 p-4 sm:p-6 lg:p-7 bg-white">
          {success ? (
            <div className="py-8 sm:py-12 text-center flex flex-col items-center justify-center">
              <div className="w-12 h-12 sm:w-16 sm:h-16 rounded-full bg-green-50 text-green-600 flex items-center justify-center mb-3 sm:mb-4">
                <CheckCircle2 size={30} className="sm:w-9 sm:h-9" />
              </div>
              <h3 className="text-xl sm:text-2xl font-black text-[#0B2348] mb-1.5 sm:mb-2">Thank You!</h3>
              <p className="text-xs sm:text-sm text-[#687386] max-w-md mb-4 sm:mb-6 leading-relaxed">
                We have received your admission enquiry. Our senior counsellor will contact you on WhatsApp shortly.
              </p>
              <button
                onClick={() => setSuccess(false)}
                className="text-xs font-bold text-[#D9A12E] hover:underline cursor-pointer"
              >
                Submit another enquiry →
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-2.5 sm:space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 sm:gap-4">
                {/* Full Name */}
                <div>
                  <label className="block text-[11px] sm:text-xs font-bold text-[#172033] mb-1">
                    Full Name <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="Enter your name"
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    className="w-full border border-[#E5E9F0] rounded-xl px-3 py-2 sm:py-2.5 text-xs sm:text-sm text-[#172033] bg-[#F5F7FA] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#D9A12E] transition"
                  />
                </div>

                {/* Phone Number */}
                <div>
                  <label className="block text-[11px] sm:text-xs font-bold text-[#172033] mb-1">
                    Phone Number <span className="text-red-500">*</span>
                  </label>
                  <div className="flex items-center">
                    <span className="inline-flex items-center gap-1 px-2.5 sm:px-3 py-2 sm:py-2.5 rounded-l-xl border border-r-0 border-[#E5E9F0] bg-gray-100 text-xs font-semibold text-[#172033]">
                      <span>+91</span>
                      <ChevronDown size={11} className="text-gray-400" />
                    </span>
                    <input
                      type="tel"
                      required
                      placeholder="Enter phone number"
                      value={form.phone}
                      onChange={(e) => setForm({ ...form, phone: e.target.value })}
                      className="w-full border border-[#E5E9F0] rounded-r-xl px-3 py-2 sm:py-2.5 text-xs sm:text-sm text-[#172033] bg-[#F5F7FA] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#D9A12E] transition"
                    />
                  </div>
                </div>

                {/* Academic Stream */}
                <div>
                  <label className="block text-[11px] sm:text-xs font-bold text-[#172033] mb-1">
                    Academic Stream <span className="text-red-500">*</span>
                  </label>
                  <div className="relative">
                    <select
                      required
                      value={form.stream}
                      onChange={(e) => setForm({ ...form, stream: e.target.value })}
                      className="w-full appearance-none border border-[#E5E9F0] rounded-xl px-3 py-2 sm:py-2.5 pr-8 text-xs sm:text-sm text-[#172033] bg-[#F5F7FA] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#D9A12E] transition cursor-pointer"
                    >
                      <option value="">Select Stream</option>
                      <option value="Science">Science (PCB / PCM)</option>
                      <option value="Commerce">Commerce</option>
                      <option value="Arts">Arts / Humanities</option>
                      <option value="Medical">Medical / Allied Health</option>
                      <option value="Engineering">Engineering</option>
                      <option value="Abroad">Study Abroad</option>
                      <option value="Other">Other</option>
                    </select>
                    <ChevronDown
                      size={14}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 pointer-events-none"
                    />
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 sm:gap-4">
                {/* Preferred Course */}
                <AutocompleteInput
                  label="Preferred Course"
                  placeholder="e.g. MBBS, B.Tech, Nursing, BCA..."
                  value={form.course}
                  onChange={(val) => setForm({ ...form, course: val })}
                  suggestions={courses}
                />

                {/* Preferred Location */}
                <AutocompleteInput
                  label="Preferred Location"
                  placeholder="e.g. Mangalore, Bangalore, Abroad..."
                  value={form.location}
                  onChange={(val) => setForm({ ...form, location: val })}
                  suggestions={locations}
                />
              </div>

              {/* Optional Collapsible on Mobile, Visible on Desktop */}
              <div className="block sm:hidden">
                {!showOptional && !form.college && !form.email ? (
                  <button
                    type="button"
                    onClick={() => setShowOptional(true)}
                    className="text-[11px] font-bold text-[#0B2348] hover:text-[#D9A12E] flex items-center gap-1 py-1 transition cursor-pointer"
                  >
                    <span>+ Add optional college & email</span>
                  </button>
                ) : (
                  <div className="space-y-2.5 pt-1">
                    <AutocompleteInput
                      label="Preferred College (Optional)"
                      placeholder="Type any college name..."
                      value={form.college}
                      onChange={(val) => setForm({ ...form, college: val })}
                      suggestions={colleges}
                    />
                    <div>
                      <label className="block text-[11px] font-bold text-[#172033] mb-1">
                        Email Address (Optional)
                      </label>
                      <input
                        type="email"
                        placeholder="email@example.com"
                        value={form.email}
                        onChange={(e) => setForm({ ...form, email: e.target.value })}
                        className="w-full border border-[#E5E9F0] rounded-xl px-3 py-2 text-xs text-[#172033] bg-[#F5F7FA] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#D9A12E] transition"
                      />
                    </div>
                  </div>
                )}
              </div>

              {/* Desktop Always-Visible Optional Fields */}
              <div className="hidden sm:grid sm:grid-cols-2 gap-4">
                <AutocompleteInput
                  label="Preferred College (Optional)"
                  placeholder="Type any college name..."
                  value={form.college}
                  onChange={(val) => setForm({ ...form, college: val })}
                  suggestions={colleges}
                />
                <div>
                  <label className="block text-xs font-bold text-[#172033] mb-1.5">
                    Email Address (Optional)
                  </label>
                  <input
                    type="email"
                    placeholder="email@example.com"
                    value={form.email}
                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                    className="w-full border border-[#E5E9F0] rounded-xl px-3.5 py-2.5 text-sm text-[#172033] bg-[#F5F7FA] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#D9A12E] transition"
                  />
                </div>
              </div>

              {/* Additional Message */}
              <div>
                <label className="block text-[11px] sm:text-xs font-bold text-[#172033] mb-1">
                  Additional Message
                </label>
                <textarea
                  rows={2}
                  placeholder="Tell us your requirements, questions, or target admission year..."
                  value={form.notes}
                  onChange={(e) => setForm({ ...form, notes: e.target.value })}
                  className="w-full border border-[#E5E9F0] rounded-xl px-3 py-2 sm:py-2.5 text-xs sm:text-sm text-[#172033] bg-[#F5F7FA] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#D9A12E] transition resize-none"
                />
              </div>

              {/* Submit Button */}
              <button
                type="submit"
                disabled={loading}
                className="w-full bg-[#D9A12E] hover:bg-[#C28E24] text-white font-bold py-3 sm:py-3.5 px-6 rounded-xl text-xs sm:text-sm lg:text-base flex items-center justify-center gap-2 transition-all duration-200 shadow-md hover:shadow-lg disabled:opacity-60 cursor-pointer active:translate-y-0"
              >
                {loading ? (
                  <>
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    <span>Submitting Enquiry...</span>
                  </>
                ) : (
                  <>
                    <Send size={15} />
                    <span>Submit Enquiry</span>
                  </>
                )}
              </button>
            </form>
          )}
        </div>
      </div>
    </section>
  );
}
