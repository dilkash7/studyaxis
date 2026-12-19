'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { ArrowRight, ChevronDown, Send } from 'lucide-react';

const STREAMS = ['Science', 'Commerce', 'Arts', 'Vocational / Other'];

const INTERESTS = [
  { label: 'Engineering (B.E. / B.Tech)', value: 'Engineering' },
  { label: 'Medical & Allied Health (MBBS, Nursing, BPT)', value: 'Medical' },
  { label: 'Computer Applications (BCA / IT)', value: 'Computer Applications' },
  { label: 'Management (BBA / BMS)', value: 'Management' },
  { label: 'Commerce (B.Com / Accounting)', value: 'Commerce' },
  { label: 'Pharmacy (B.Pharm / Pharm.D)', value: 'Pharmacy' },
  { label: 'Architecture & Design (B.Arch / B.Des)', value: 'Design' },
  { label: 'Pure Science (B.Sc)', value: 'Science' },
  { label: 'Arts & Humanities (BA)', value: 'Arts' },
  { label: 'Study Abroad (International MBBS/Degrees)', value: 'Abroad' },
];

const LOCATIONS = [
  'Mangalore',
  'Bangalore',
  'Chennai',
  'Karnataka',
  'Kerala',
  'Abroad (Russia / Uzbekistan)',
];

export default function CourseFinder() {
  const [stream, setStream] = useState('');
  const [interest, setInterest] = useState('');
  const [location, setLocation] = useState('');
  const router = useRouter();

  const handleFind = (e: React.FormEvent) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (stream) params.set('stream', stream);
    if (interest) {
      if (interest === 'Abroad') {
        params.set('type', 'abroad');
      } else {
        params.set('stream', interest);
      }
    }
    if (location) {
      if (location.includes('Abroad')) {
        params.set('type', 'abroad');
      } else {
        params.set('city', location);
      }
    }

    const queryStr = params.toString();
    router.push(`/search${queryStr ? `?${queryStr}` : ''}`);
  };

  return (
    <section className="pt-3 pb-3 sm:pt-4 sm:pb-4 lg:pt-5 lg:pb-5 px-4 sm:px-6">
      <div className="max-w-6xl mx-auto bg-[#0B2348] rounded-2xl sm:rounded-3xl p-4 sm:p-6 lg:p-7 text-white shadow-xl relative overflow-hidden">
        {/* Subtle decorative background circle */}
        <div
          className="pointer-events-none absolute -right-20 -bottom-20 w-80 h-80 rounded-full opacity-10"
          style={{ background: 'radial-gradient(circle, #D9A12E, transparent)' }}
        />

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-3.5 sm:gap-6 lg:gap-8 items-center relative z-10">
          {/* Left Text */}
          <div className="lg:col-span-4">
            <h3 className="text-xl sm:text-2xl lg:text-3xl font-black tracking-tight leading-tight mb-1 sm:mb-2">
              Not Sure Which Course to <br className="hidden sm:inline" />
              Choose <span className="text-[#D9A12E]">After 12th?</span>
            </h3>
            <p className="text-slate-200 text-sm sm:text-[15px] font-normal leading-relaxed">
              Get personalised course and college recommendations based on your interests.
            </p>
          </div>

          {/* Right Filters Form */}
          <form onSubmit={handleFind} className="lg:col-span-8">
            <div className="grid grid-cols-1 sm:grid-cols-3 lg:grid-cols-4 gap-2.5 sm:gap-3.5 lg:gap-4 items-end">
              {/* Field 1: Stream */}
              <div>
                <label className="block text-[13px] font-semibold text-slate-100 mb-1">
                  Your Stream
                </label>
                <div className="relative">
                  <select
                    value={stream}
                    onChange={(e) => setStream(e.target.value)}
                    className="w-full appearance-none bg-white text-[#172033] text-sm rounded-xl px-3 py-2 sm:py-2.5 lg:py-3 pr-8 focus:outline-none focus:ring-2 focus:ring-[#D9A12E] cursor-pointer shadow-sm"
                  >
                    <option value="">Select Stream</option>
                    {STREAMS.map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </select>
                  <ChevronDown
                    size={14}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 pointer-events-none"
                  />
                </div>
              </div>

              {/* Field 2: Interest */}
              <div>
                <label className="block text-[13px] font-semibold text-slate-100 mb-1">
                  Your Interest
                </label>
                <div className="relative">
                  <select
                    value={interest}
                    onChange={(e) => setInterest(e.target.value)}
                    className="w-full appearance-none bg-white text-[#172033] text-sm rounded-xl px-3 py-2 sm:py-2.5 lg:py-3 pr-8 focus:outline-none focus:ring-2 focus:ring-[#D9A12E] cursor-pointer shadow-sm truncate"
                  >
                    <option value="">Select Interest</option>
                    {INTERESTS.map((item) => (
                      <option key={item.value} value={item.value}>
                        {item.label}
                      </option>
                    ))}
                  </select>
                  <ChevronDown
                    size={14}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 pointer-events-none"
                  />
                </div>
              </div>

              {/* Field 3: Preferred Location */}
              <div>
                <label className="block text-[13px] font-semibold text-slate-100 mb-1">
                  Preferred Location
                </label>
                <div className="relative">
                  <select
                    value={location}
                    onChange={(e) => setLocation(e.target.value)}
                    className="w-full appearance-none bg-white text-[#172033] text-sm rounded-xl px-3 py-2 sm:py-2.5 lg:py-3 pr-8 focus:outline-none focus:ring-2 focus:ring-[#D9A12E] cursor-pointer shadow-sm"
                  >
                    <option value="">Select Location</option>
                    {LOCATIONS.map((loc) => (
                      <option key={loc} value={loc}>
                        {loc}
                      </option>
                    ))}
                  </select>
                  <ChevronDown
                    size={14}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 pointer-events-none"
                  />
                </div>
              </div>

              {/* Button */}
              <div>
                <button
                  type="submit"
                  className="w-full bg-[#D9A12E] hover:bg-[#C28E24] text-[#071832] font-black py-2.5 sm:py-3 px-4 rounded-xl text-xs sm:text-sm flex items-center justify-center gap-2 transition-all duration-200 shadow-md hover:shadow-lg active:translate-y-0 cursor-pointer"
                >
                  <Send size={14} className="rotate-45" />
                  <span>Find Courses</span>
                </button>
              </div>
            </div>
          </form>
        </div>
      </div>
    </section>
  );
}
