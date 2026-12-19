'use client';
import { useState, useEffect } from 'react';
import Link from 'next/link';
import StudentLayout from '@/components/student/StudentLayout';
import {
  Search,
  MapPin,
  Heart,
  Building2,
  CheckCircle2,
  ArrowRight,
  Filter,
  Sparkles,
} from 'lucide-react';
import axios from 'axios';

export default function StudentCollegesDiscovery() {
  const [colleges, setColleges] = useState<any[]>([]);
  const [savedIds, setSavedIds] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [selectedCity, setSelectedCity] = useState('All');
  const [enquireModalCollege, setEnquireModalCollege] = useState<any>(null);
  const [enquiryMessage, setEnquiryMessage] = useState('');
  const [submittingEnquiry, setSubmittingEnquiry] = useState(false);

  const categories = ['All', 'Medical', 'Engineering', 'Allied Health', 'Management', 'Nursing'];

  useEffect(() => {
    const token = typeof window !== 'undefined' ? localStorage.getItem('studentToken') : null;

    Promise.all([
      axios.get('/api/colleges?limit=60'),
      token ? axios.get('/api/student/dashboard', { headers: { Authorization: `Bearer ${token}` } }) : Promise.resolve({ data: {} }),
    ])
      .then(([collegesRes, dashRes]) => {
        setColleges(collegesRes.data.data || collegesRes.data || []);
        if (dashRes.data?.savedColleges) {
          setSavedIds(dashRes.data.savedColleges.map((c: any) => c._id.toString()));
        }
        setLoading(false);
      })
      .catch(() => {
        setLoading(false);
      });
  }, []);

  const handleToggleSave = async (collegeId: string) => {
    const token = localStorage.getItem('studentToken');
    if (!token) return;

    // Optimistic toggle
    const alreadySaved = savedIds.includes(collegeId);
    setSavedIds(alreadySaved ? savedIds.filter(id => id !== collegeId) : [...savedIds, collegeId]);

    try {
      await axios.post(
        '/api/student/colleges/save',
        { collegeId },
        { headers: { Authorization: `Bearer ${token}` } }
      );
    } catch {
      // Revert on failure
      setSavedIds(alreadySaved ? [...savedIds, collegeId] : savedIds.filter(id => id !== collegeId));
    }
  };

  const handleSendEnquiry = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!enquireModalCollege) return;
    setSubmittingEnquiry(true);

    try {
      const token = localStorage.getItem('studentToken');
      await axios.post(
        '/api/student/enquiries',
        {
          college: enquireModalCollege.name,
          message: enquiryMessage || `Interested in admission at ${enquireModalCollege.name}`,
        },
        { headers: { Authorization: `Bearer ${token}` } }
      );

      alert(`Your enquiry for ${enquireModalCollege.name} has been sent!`);
      setEnquireModalCollege(null);
      setEnquiryMessage('');
    } catch {
      alert('Failed to send enquiry. Please try again.');
    } finally {
      setSubmittingEnquiry(false);
    }
  };

  // Filtered colleges
  const filteredColleges = colleges.filter((c: any) => {
    const matchesSearch =
      !searchTerm ||
      c.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      c.city?.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesCategory =
      selectedCategory === 'All' ||
      c.courses?.some((cr: string) => cr.toLowerCase().includes(selectedCategory.toLowerCase())) ||
      c.name?.toLowerCase().includes(selectedCategory.toLowerCase());

    const matchesCity = selectedCity === 'All' || c.city === selectedCity;

    return matchesSearch && matchesCategory && matchesCity;
  });

  const uniqueCities = ['All', ...Array.from(new Set(colleges.map((c: any) => c.city).filter(Boolean)))];

  return (
    <StudentLayout title="Colleges">
      <div className="space-y-6">
        {/* Header & Subtitle */}
        <div>
          <h2 className="text-xl sm:text-2xl font-black text-[#10264A] tracking-tight">Colleges</h2>
          <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
            Explore and shortlist top accredited colleges and institutions.
          </p>
        </div>

        {/* Search & City Filter Bar */}
        <div className="bg-white p-4 rounded-3xl border border-slate-100 shadow-xs flex flex-col sm:flex-row items-center gap-3">
          <div className="relative flex-1 w-full">
            <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400">
              <Search size={18} />
            </span>
            <input
              type="text"
              placeholder="Search colleges, location or course..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 rounded-2xl border border-slate-200 text-xs sm:text-sm text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-[#ECAA22] bg-slate-50/50"
            />
          </div>

          <div className="flex items-center gap-2 w-full sm:w-auto">
            <select
              value={selectedCity}
              onChange={(e) => setSelectedCity(e.target.value)}
              className="w-full sm:w-44 px-3 py-2.5 rounded-2xl border border-slate-200 text-xs font-bold text-slate-700 bg-slate-50/50 focus:outline-none focus:ring-2 focus:ring-[#ECAA22]"
            >
              <option value="All">All Cities</option>
              {uniqueCities.filter(c => c !== 'All').map((city: any) => (
                <option key={city} value={city}>{city}</option>
              ))}
            </select>
          </div>
        </div>

        {/* Category Filter Pills */}
        <div className="flex items-center gap-2 overflow-x-auto pb-1 no-scrollbar">
          {categories.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setSelectedCategory(cat)}
              className={`px-4 py-2 rounded-xl text-xs font-bold transition whitespace-nowrap ${
                selectedCategory === cat
                  ? 'bg-[#10264A] text-white shadow-xs'
                  : 'bg-white text-slate-600 border border-slate-200 hover:border-slate-300'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Colleges Grid */}
        {loading ? (
          <div className="py-20 flex flex-col items-center justify-center">
            <div className="w-10 h-10 border-4 border-[#ECAA22] border-t-transparent rounded-full animate-spin" />
            <p className="mt-3 text-xs font-bold text-slate-500">Loading colleges...</p>
          </div>
        ) : filteredColleges.length === 0 ? (
          <div className="bg-white rounded-3xl p-12 text-center border border-slate-100 shadow-xs">
            <Building2 size={36} className="mx-auto text-slate-300 mb-2" />
            <h3 className="text-base font-bold text-slate-700">No colleges match your filter</h3>
            <p className="text-xs text-slate-500 mt-1">Try resetting your search query or selecting a different category.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {filteredColleges.map((college: any) => {
              const isSaved = savedIds.includes(college._id.toString());

              return (
                <div
                  key={college._id}
                  className="bg-white rounded-3xl border border-slate-200 overflow-hidden shadow-xs hover:border-[#ECAA22] transition flex flex-col justify-between group"
                >
                  <div className="relative h-44 bg-slate-100 overflow-hidden">
                    <img
                      src={college.image || 'https://images.unsplash.com/photo-1541339907198-e08756dedf3f?auto=format&fit=crop&w=600&q=80'}
                      alt={college.name}
                      className="w-full h-full object-cover group-hover:scale-105 transition duration-300"
                    />

                    {/* Save heart button */}
                    <button
                      type="button"
                      onClick={() => handleToggleSave(college._id.toString())}
                      className={`absolute top-3 right-3 w-9 h-9 rounded-full flex items-center justify-center transition shadow-md ${
                        isSaved ? 'bg-red-50 text-red-500' : 'bg-white/90 text-slate-400 hover:text-red-500'
                      }`}
                      title={isSaved ? 'Remove from saved' : 'Save college'}
                    >
                      <Heart size={18} fill={isSaved ? 'currentColor' : 'none'} />
                    </button>

                    {/* Accreditation Pill */}
                    <div className="absolute bottom-3 left-3 flex gap-1.5 flex-wrap">
                      <span className="px-2.5 py-1 rounded-lg bg-[#10264A]/80 backdrop-blur-xs text-[10px] font-extrabold text-white">
                        {college.accreditation || 'NAAC A+'}
                      </span>
                      {college.rating && (
                        <span className="px-2 py-1 rounded-lg bg-[#ECAA22] text-[10px] font-extrabold text-[#10264A]">
                          ★ {college.rating}
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="p-5 flex flex-col flex-1 justify-between">
                    <div>
                      <h3 className="text-base font-black text-[#10264A] line-clamp-1 group-hover:text-[#ECAA22] transition">
                        {college.name}
                      </h3>
                      <p className="text-xs text-slate-500 flex items-center gap-1 mt-1 font-medium">
                        <MapPin size={13} className="text-slate-400 shrink-0" />
                        {college.city}, {college.state || 'India'}
                      </p>

                      <div className="mt-3 flex items-center gap-1.5 flex-wrap">
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-slate-100 text-slate-600">
                          {college.type === 'abroad' ? 'International' : 'Deemed University'}
                        </span>
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-emerald-50 text-emerald-700 flex items-center gap-1">
                          <CheckCircle2 size={10} /> Verified
                        </span>
                      </div>
                    </div>

                    <div className="mt-5 pt-4 border-t border-slate-100 flex items-center justify-between gap-2">
                      <Link
                        href={`/college/${college.slug || college._id}`}
                        className="text-xs font-extrabold text-[#10264A] hover:text-[#ECAA22] transition flex items-center gap-1"
                      >
                        View Details <ArrowRight size={13} />
                      </Link>

                      <button
                        type="button"
                        onClick={() => setEnquireModalCollege(college)}
                        className="py-1.5 px-3.5 rounded-xl bg-[#ECAA22] hover:bg-[#d69919] text-[#10264A] text-xs font-extrabold transition shadow-xs"
                      >
                        Enquire Now
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* Enquire Modal */}
        {enquireModalCollege && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
            <div className="w-full max-w-md bg-white rounded-3xl shadow-2xl p-6 border border-slate-100">
              <h3 className="text-lg font-black text-[#10264A]">Enquire About Admission</h3>
              <p className="text-xs text-slate-500 mt-1">
                College: <span className="font-bold text-[#10264A]">{enquireModalCollege.name}</span>
              </p>

              <form onSubmit={handleSendEnquiry} className="mt-4 space-y-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Your Message / Query</label>
                  <textarea
                    rows={3}
                    placeholder="Enter courses you are interested in or fee inquiries..."
                    value={enquiryMessage}
                    onChange={(e) => setEnquiryMessage(e.target.value)}
                    className="w-full p-3 rounded-xl border border-slate-200 text-xs text-slate-800 bg-slate-50 focus:outline-none focus:ring-2 focus:ring-[#ECAA22]"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3 pt-2">
                  <button
                    type="button"
                    onClick={() => setEnquireModalCollege(null)}
                    className="py-2.5 px-4 rounded-xl border border-slate-200 text-xs font-bold text-slate-600 hover:bg-slate-50"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={submittingEnquiry}
                    className="py-2.5 px-4 rounded-xl bg-[#ECAA22] text-[#10264A] text-xs font-extrabold hover:bg-amber-400 transition"
                  >
                    {submittingEnquiry ? 'Sending...' : 'Submit Enquiry'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    </StudentLayout>
  );
}
