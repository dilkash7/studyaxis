'use client';
import { useState, useEffect } from 'react';
import StudentLayout from '@/components/student/StudentLayout';
import {
  Compass,
  PhoneCall,
  Calendar,
  Clock,
  CheckCircle2,
  User,
  ArrowRight,
  Sparkles,
} from 'lucide-react';
import axios from 'axios';

export default function StudentCounsellingPage() {
  const [requests, setRequests] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [showRequestForm, setShowRequestForm] = useState(false);

  const [course, setCourse] = useState('');
  const [city, setCity] = useState('');
  const [college, setCollege] = useState('');
  const [budget, setBudget] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const fetchCounselling = () => {
    const token = typeof window !== 'undefined' ? localStorage.getItem('studentToken') : null;
    if (!token) return;

    axios
      .get('/api/student/counselling', { headers: { Authorization: `Bearer ${token}` } })
      .then((res) => {
        setRequests(res.data.requests || []);
        setLoading(false);
      })
      .catch(() => {
        setLoading(false);
      });
  };

  useEffect(() => {
    fetchCounselling();
  }, []);

  const handleRequestCounselling = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);

    try {
      const token = localStorage.getItem('studentToken');
      await axios.post(
        '/api/student/counselling',
        {
          preferredCourse: course,
          preferredCity: city,
          preferredCollege: college,
          budget,
        },
        { headers: { Authorization: `Bearer ${token}` } }
      );

      setShowRequestForm(false);
      setCourse('');
      setCity('');
      setCollege('');
      setBudget('');
      fetchCounselling();
      alert('Your counselling request has been recorded. Our team will contact you!');
    } catch {
      alert('Failed to submit counselling request.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <StudentLayout title="Counselling">
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h2 className="text-xl sm:text-2xl font-black text-[#10264A] tracking-tight">Expert Counselling</h2>
            <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
              Get personalized 1-on-1 guidance from certified admission counsellors.
            </p>
          </div>

          <button
            type="button"
            onClick={() => setShowRequestForm(!showRequestForm)}
            className="inline-flex items-center gap-2 py-2.5 px-4 rounded-xl bg-[#ECAA22] hover:bg-[#d69919] text-[#10264A] font-extrabold text-xs shadow-md transition"
          >
            <Compass size={16} /> Request Counselling
          </button>
        </div>

        {/* Feature Hero Card */}
        <div className="bg-gradient-to-r from-[#10264A] to-[#1d3c6c] rounded-3xl p-6 sm:p-8 text-white shadow-md flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="max-w-xl">
            <span className="text-[10px] font-black uppercase tracking-wider text-[#ECAA22] bg-white/10 px-2.5 py-1 rounded-full">
              Free Expert Guidance
            </span>
            <h3 className="text-xl sm:text-2xl font-extrabold mt-2 leading-tight">
              Confused about courses, cutoffs, or fee structures?
            </h3>
            <p className="text-xs sm:text-sm text-slate-200 mt-1.5 leading-relaxed">
              Our seasoned educational counsellors analyze your marks, entrance ranks and preferences to find the best-matched colleges with guaranteed transparent processes.
            </p>
          </div>

          <button
            type="button"
            onClick={() => setShowRequestForm(true)}
            className="py-3 px-6 rounded-xl bg-[#ECAA22] hover:bg-[#d69919] text-[#10264A] font-black text-xs shadow-lg transition transform active:scale-95 shrink-0"
          >
            Schedule Free Call →
          </button>
        </div>

        {/* Form Modal / Inline Section */}
        {showRequestForm && (
          <div className="bg-white rounded-3xl border-2 border-[#ECAA22] p-6 shadow-md">
            <h3 className="text-base font-black text-[#10264A]">Schedule a Counselling Call</h3>
            <p className="text-xs text-slate-500 mt-0.5 mb-4">
              Share your preferences so we can pair you with a specialized domain counsellor.
            </p>

            <form onSubmit={handleRequestCounselling} className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Preferred Course</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. MBBS / B.Tech / MBA"
                  value={course}
                  onChange={(e) => setCourse(e.target.value)}
                  className="w-full px-3 py-2.5 rounded-xl border border-slate-200 text-xs text-slate-800 bg-slate-50"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Preferred City / State</label>
                <input
                  type="text"
                  placeholder="e.g. Mangalore, Karnataka"
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  className="w-full px-3 py-2.5 rounded-xl border border-slate-200 text-xs text-slate-800 bg-slate-50"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Target College (Optional)</label>
                <input
                  type="text"
                  placeholder="e.g. KIMS Mangalore"
                  value={college}
                  onChange={(e) => setCollege(e.target.value)}
                  className="w-full px-3 py-2.5 rounded-xl border border-slate-200 text-xs text-slate-800 bg-slate-50"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Annual Fee Budget Range</label>
                <select
                  value={budget}
                  onChange={(e) => setBudget(e.target.value)}
                  className="w-full px-3 py-2.5 rounded-xl border border-slate-200 text-xs text-slate-800 bg-slate-50"
                >
                  <option value="">Select budget</option>
                  <option value="Under 2 Lakhs/year">Under 2 Lakhs/year</option>
                  <option value="2 - 5 Lakhs/year">2 - 5 Lakhs/year</option>
                  <option value="5 - 10 Lakhs/year">5 - 10 Lakhs/year</option>
                  <option value="10+ Lakhs/year">10+ Lakhs/year</option>
                </select>
              </div>

              <div className="sm:col-span-2 flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setShowRequestForm(false)}
                  className="py-2 px-4 rounded-xl border border-slate-200 text-xs font-bold text-slate-600"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="py-2 px-6 rounded-xl bg-[#ECAA22] text-[#10264A] text-xs font-extrabold hover:bg-amber-400 transition"
                >
                  {submitting ? 'Submitting...' : 'Confirm Request'}
                </button>
              </div>
            </form>
          </div>
        )}

        {/* Existing Counselling Requests List */}
        <div>
          <h3 className="text-base font-black text-[#10264A] mb-3">Your Counselling Sessions</h3>

          {loading ? (
            <div className="py-12 flex justify-center">
              <div className="w-8 h-8 border-4 border-[#ECAA22] border-t-transparent rounded-full animate-spin" />
            </div>
          ) : requests.length === 0 ? (
            <div className="bg-white rounded-3xl p-10 text-center border border-slate-100 shadow-xs">
              <Compass size={32} className="mx-auto text-slate-300 mb-2" />
              <p className="text-xs font-bold text-slate-600">No active counselling requests</p>
              <p className="text-xs text-slate-400 mt-1">Tap &quot;Request Counselling&quot; to book a call with an advisor.</p>
            </div>
          ) : (
            <div className="space-y-3">
              {requests.map((req) => (
                <div
                  key={req._id}
                  className="bg-white rounded-3xl border border-slate-200 p-5 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-amber-50 text-[#ECAA22] flex items-center justify-center shrink-0">
                      <PhoneCall size={18} />
                    </div>
                    <div>
                      <h4 className="text-sm font-black text-[#10264A]">
                        {req.course || 'Educational Counselling'} {req.location ? `(${req.location})` : ''}
                      </h4>
                      <p className="text-xs text-slate-400 flex items-center gap-1">
                        <Calendar size={12} />
                        Requested on: {new Date(req.createdAt).toLocaleDateString()}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-3">
                    <span className="text-xs font-bold px-3 py-1 rounded-full bg-emerald-50 text-emerald-700">
                      ● Active
                    </span>
                    {req.assignedToName && (
                      <span className="text-xs text-slate-500 font-medium">
                        Counsellor: <strong className="text-[#10264A]">{req.assignedToName}</strong>
                      </span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </StudentLayout>
  );
}
