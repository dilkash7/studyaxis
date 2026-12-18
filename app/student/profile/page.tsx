'use client';
import { useState, useEffect } from 'react';
import StudentLayout from '@/components/student/StudentLayout';
import {
  User,
  GraduationCap,
  MapPin,
  Mail,
  Phone,
  Calendar,
  Save,
  CheckCircle2,
  Clock,
  Sparkles,
  BookOpen,
} from 'lucide-react';
import axios from 'axios';

export default function StudentProfilePage() {
  const [student, setStudent] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [successMsg, setSuccessMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  // Form State
  const [fullName, setFullName] = useState('');
  const [dob, setDob] = useState('');
  const [gender, setGender] = useState('Male');
  const [nationality, setNationality] = useState('Indian');
  const [category, setCategory] = useState('General');

  const [street, setStreet] = useState('');
  const [city, setCity] = useState('');
  const [state, setState] = useState('');
  const [pincode, setPincode] = useState('');

  // Academic
  const [tenthBoard, setTenthBoard] = useState('');
  const [tenthSchool, setTenthSchool] = useState('');
  const [tenthPassingYear, setTenthPassingYear] = useState('');
  const [tenthMarks, setTenthMarks] = useState('');

  const [twelfthBoard, setTwelfthBoard] = useState('');
  const [twelfthCollege, setTwelfthCollege] = useState('');
  const [twelfthStream, setTwelfthStream] = useState('');
  const [twelfthPassingYear, setTwelfthPassingYear] = useState('');
  const [twelfthMarks, setTwelfthMarks] = useState('');

  const [entranceExamName, setEntranceExamName] = useState('');
  const [entranceExamScore, setEntranceExamScore] = useState('');

  // Preferences
  const [prefCourse, setPrefCourse] = useState('');
  const [prefCity, setPrefCity] = useState('');
  const [budget, setBudget] = useState('');

  useEffect(() => {
    const token = typeof window !== 'undefined' ? localStorage.getItem('studentToken') : null;
    if (!token) return;

    axios
      .get('/api/student/profile', { headers: { Authorization: `Bearer ${token}` } })
      .then((res) => {
        const s = res.data.student;
        setStudent(s);
        setFullName(s.fullName || '');
        setDob(s.personalProfile?.dateOfBirth || '');
        setGender(s.personalProfile?.gender || 'Female');
        setNationality(s.personalProfile?.nationality || 'Indian');
        setCategory(s.personalProfile?.category || 'General');

        setStreet(s.address?.street || '');
        setCity(s.address?.city || '');
        setState(s.address?.state || '');
        setPincode(s.address?.pincode || '');

        setTenthBoard(s.academicProfile?.tenthBoard || '');
        setTenthSchool(s.academicProfile?.tenthSchool || '');
        setTenthPassingYear(s.academicProfile?.tenthPassingYear || '');
        setTenthMarks(s.academicProfile?.tenthMarks || '');

        setTwelfthBoard(s.academicProfile?.twelfthBoard || '');
        setTwelfthCollege(s.academicProfile?.twelfthCollege || '');
        setTwelfthStream(s.academicProfile?.twelfthStream || '');
        setTwelfthPassingYear(s.academicProfile?.twelfthPassingYear || '');
        setTwelfthMarks(s.academicProfile?.twelfthMarks || '');

        setEntranceExamName(s.academicProfile?.entranceExamName || '');
        setEntranceExamScore(s.academicProfile?.entranceExamScore || '');

        setPrefCourse(s.preferences?.preferredCourse || '');
        setPrefCity(s.preferences?.preferredCity || '');
        setBudget(s.preferences?.budgetRange || '');

        setLoading(false);
      })
      .catch(() => {
        setLoading(false);
      });
  }, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setSuccessMsg('');
    setErrorMsg('');

    try {
      const token = localStorage.getItem('studentToken');
      await axios.put(
        '/api/student/profile',
        {
          fullName,
          personalProfile: {
            dateOfBirth: dob,
            gender,
            nationality,
            category,
          },
          address: {
            street,
            city,
            state,
            pincode,
          },
          academicProfile: {
            tenthBoard,
            tenthSchool,
            tenthPassingYear,
            tenthMarks,
            twelfthBoard,
            twelfthCollege,
            twelfthStream,
            twelfthPassingYear,
            twelfthMarks,
            entranceExamName,
            entranceExamScore,
          },
          preferences: {
            preferredCourse: prefCourse,
            preferredCity: prefCity,
            budgetRange: budget,
          },
        },
        { headers: { Authorization: `Bearer ${token}` } }
      );

      setSuccessMsg('Profile updated successfully!');
      setTimeout(() => setSuccessMsg(''), 4000);
    } catch {
      setErrorMsg('Failed to update profile. Please try again.');
    } finally {
      setSaving(false);
    }
  };

  // Completion calculation
  const totalFields = 10;
  let filledFields = 0;
  if (fullName) filledFields++;
  if (dob) filledFields++;
  if (city) filledFields++;
  if (tenthBoard) filledFields++;
  if (tenthMarks) filledFields++;
  if (twelfthBoard) filledFields++;
  if (twelfthMarks) filledFields++;
  if (prefCourse) filledFields++;
  if (prefCity) filledFields++;
  if (budget) filledFields++;
  const completionPercentage = Math.round((filledFields / totalFields) * 100);

  return (
    <StudentLayout title="My Profile">
      <div className="space-y-6">
        <div>
          <h2 className="text-xl sm:text-2xl font-black text-[#10264A] tracking-tight">My Profile</h2>
          <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
            Manage your personal, academic, and education preference details.
          </p>
        </div>

        {/* Profile Card Header with Progress Bar */}
        <div className="bg-white rounded-3xl p-6 sm:p-7 border border-slate-100 shadow-xs flex flex-col sm:flex-row items-center justify-between gap-6">
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 rounded-full bg-[#10264A] text-[#ECAA22] font-black text-2xl flex items-center justify-center shrink-0 shadow-md">
              {fullName ? fullName[0].toUpperCase() : 'S'}
            </div>
            <div>
              <h3 className="text-lg font-black text-[#10264A]">{fullName || 'Student'}</h3>
              <p className="text-xs text-slate-500 flex items-center gap-2 mt-0.5">
                <span>{student?.email}</span>
                <span>•</span>
                <span>+91 {student?.phone}</span>
              </p>
            </div>
          </div>

          {/* Completion Progress Bar */}
          <div className="w-full sm:w-60">
            <div className="flex justify-between items-center text-xs font-bold mb-1.5">
              <span className="text-slate-600">Profile Completion</span>
              <span className="text-[#ECAA22]">{completionPercentage}%</span>
            </div>
            <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
              <div
                className="h-full bg-[#ECAA22] rounded-full transition-all duration-500"
                style={{ width: `${completionPercentage}%` }}
              />
            </div>
          </div>
        </div>

        {successMsg && (
          <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs sm:text-sm font-bold flex items-center gap-2">
            <CheckCircle2 size={16} /> {successMsg}
          </div>
        )}

        {errorMsg && (
          <div className="p-4 rounded-2xl bg-red-50 border border-red-200 text-red-600 text-xs sm:text-sm font-bold">
            {errorMsg}
          </div>
        )}

        <form onSubmit={handleSave} className="space-y-6">
          {/* Section 1: Personal Information */}
          <div className="bg-white rounded-3xl p-6 sm:p-7 border border-slate-100 shadow-xs space-y-4">
            <h3 className="text-base font-black text-[#10264A] border-b border-slate-100 pb-3 flex items-center gap-2">
              <User size={18} className="text-[#ECAA22]" /> Personal Information
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Full Name</label>
                <input
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  className="w-full px-3 py-2.5 rounded-xl border border-slate-200 text-xs text-slate-800 bg-slate-50"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Date of Birth</label>
                <input
                  type="date"
                  value={dob}
                  onChange={(e) => setDob(e.target.value)}
                  className="w-full px-3 py-2.5 rounded-xl border border-slate-200 text-xs text-slate-800 bg-slate-50"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Gender</label>
                <select
                  value={gender}
                  onChange={(e) => setGender(e.target.value)}
                  className="w-full px-3 py-2.5 rounded-xl border border-slate-200 text-xs text-slate-800 bg-slate-50"
                >
                  <option value="Female">Female</option>
                  <option value="Male">Male</option>
                  <option value="Other">Other</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Nationality</label>
                <input
                  type="text"
                  value={nationality}
                  onChange={(e) => setNationality(e.target.value)}
                  className="w-full px-3 py-2.5 rounded-xl border border-slate-200 text-xs text-slate-800 bg-slate-50"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Category</label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="w-full px-3 py-2.5 rounded-xl border border-slate-200 text-xs text-slate-800 bg-slate-50"
                >
                  <option value="General">General</option>
                  <option value="OBC">OBC</option>
                  <option value="SC">SC</option>
                  <option value="ST">ST</option>
                  <option value="EWS">EWS</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">City</label>
                <input
                  type="text"
                  placeholder="e.g. Mangalore"
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  className="w-full px-3 py-2.5 rounded-xl border border-slate-200 text-xs text-slate-800 bg-slate-50"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="block text-xs font-bold text-slate-700 mb-1">Street Address</label>
                <input
                  type="text"
                  placeholder="Address line"
                  value={street}
                  onChange={(e) => setStreet(e.target.value)}
                  className="w-full px-3 py-2.5 rounded-xl border border-slate-200 text-xs text-slate-800 bg-slate-50"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">PIN Code</label>
                <input
                  type="text"
                  placeholder="575001"
                  value={pincode}
                  onChange={(e) => setPincode(e.target.value)}
                  className="w-full px-3 py-2.5 rounded-xl border border-slate-200 text-xs text-slate-800 bg-slate-50"
                />
              </div>
            </div>
          </div>

          {/* Section 2: Academic Details */}
          <div className="bg-white rounded-3xl p-6 sm:p-7 border border-slate-100 shadow-xs space-y-4">
            <h3 className="text-base font-black text-[#10264A] border-b border-slate-100 pb-3 flex items-center gap-2">
              <GraduationCap size={18} className="text-[#ECAA22]" /> Academic Background
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">10th Board</label>
                <input
                  type="text"
                  placeholder="CBSE / ICSE / State"
                  value={tenthBoard}
                  onChange={(e) => setTenthBoard(e.target.value)}
                  className="w-full px-3 py-2.5 rounded-xl border border-slate-200 text-xs text-slate-800 bg-slate-50"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">10th School</label>
                <input
                  type="text"
                  value={tenthSchool}
                  onChange={(e) => setTenthSchool(e.target.value)}
                  className="w-full px-3 py-2.5 rounded-xl border border-slate-200 text-xs text-slate-800 bg-slate-50"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Passing Year (10th)</label>
                <input
                  type="text"
                  placeholder="2022"
                  value={tenthPassingYear}
                  onChange={(e) => setTenthPassingYear(e.target.value)}
                  className="w-full px-3 py-2.5 rounded-xl border border-slate-200 text-xs text-slate-800 bg-slate-50"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">10th Marks / %</label>
                <input
                  type="text"
                  placeholder="88.5%"
                  value={tenthMarks}
                  onChange={(e) => setTenthMarks(e.target.value)}
                  className="w-full px-3 py-2.5 rounded-xl border border-slate-200 text-xs text-slate-800 bg-slate-50"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">12th Board</label>
                <input
                  type="text"
                  placeholder="CBSE / State PU"
                  value={twelfthBoard}
                  onChange={(e) => setTwelfthBoard(e.target.value)}
                  className="w-full px-3 py-2.5 rounded-xl border border-slate-200 text-xs text-slate-800 bg-slate-50"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">12th College / PU</label>
                <input
                  type="text"
                  value={twelfthCollege}
                  onChange={(e) => setTwelfthCollege(e.target.value)}
                  className="w-full px-3 py-2.5 rounded-xl border border-slate-200 text-xs text-slate-800 bg-slate-50"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Stream (Science / Commerce)</label>
                <input
                  type="text"
                  placeholder="PCMB / PCMC"
                  value={twelfthStream}
                  onChange={(e) => setTwelfthStream(e.target.value)}
                  className="w-full px-3 py-2.5 rounded-xl border border-slate-200 text-xs text-slate-800 bg-slate-50"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">12th Marks / %</label>
                <input
                  type="text"
                  placeholder="92.0%"
                  value={twelfthMarks}
                  onChange={(e) => setTwelfthMarks(e.target.value)}
                  className="w-full px-3 py-2.5 rounded-xl border border-slate-200 text-xs text-slate-800 bg-slate-50"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="block text-xs font-bold text-slate-700 mb-1">Entrance Exam (NEET / KCET / JEE)</label>
                <input
                  type="text"
                  placeholder="e.g. NEET UG"
                  value={entranceExamName}
                  onChange={(e) => setEntranceExamName(e.target.value)}
                  className="w-full px-3 py-2.5 rounded-xl border border-slate-200 text-xs text-slate-800 bg-slate-50"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="block text-xs font-bold text-slate-700 mb-1">Entrance Score / Rank</label>
                <input
                  type="text"
                  placeholder="e.g. 580 Marks (Air 24000)"
                  value={entranceExamScore}
                  onChange={(e) => setEntranceExamScore(e.target.value)}
                  className="w-full px-3 py-2.5 rounded-xl border border-slate-200 text-xs text-slate-800 bg-slate-50"
                />
              </div>
            </div>
          </div>

          {/* Section 3: Preferences */}
          <div className="bg-white rounded-3xl p-6 sm:p-7 border border-slate-100 shadow-xs space-y-4">
            <h3 className="text-base font-black text-[#10264A] border-b border-slate-100 pb-3 flex items-center gap-2">
              <BookOpen size={18} className="text-[#ECAA22]" /> Education Preferences
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Preferred Degree Course</label>
                <input
                  type="text"
                  placeholder="e.g. MBBS, B.Tech, BDS"
                  value={prefCourse}
                  onChange={(e) => setPrefCourse(e.target.value)}
                  className="w-full px-3 py-2.5 rounded-xl border border-slate-200 text-xs text-slate-800 bg-slate-50"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Preferred City / Region</label>
                <input
                  type="text"
                  placeholder="e.g. Mangalore / Bangalore"
                  value={prefCity}
                  onChange={(e) => setPrefCity(e.target.value)}
                  className="w-full px-3 py-2.5 rounded-xl border border-slate-200 text-xs text-slate-800 bg-slate-50"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Budget Range</label>
                <input
                  type="text"
                  placeholder="e.g. 5 - 8 Lakhs / year"
                  value={budget}
                  onChange={(e) => setBudget(e.target.value)}
                  className="w-full px-3 py-2.5 rounded-xl border border-slate-200 text-xs text-slate-800 bg-slate-50"
                />
              </div>
            </div>
          </div>

          {/* Submit Button */}
          <div className="flex justify-end">
            <button
              type="submit"
              disabled={saving}
              className="py-3 px-8 rounded-xl bg-[#ECAA22] hover:bg-[#d69919] text-[#10264A] text-xs font-extrabold flex items-center gap-2 shadow-md transition disabled:opacity-50"
            >
              <Save size={16} />
              {saving ? 'Updating...' : 'Update Details'}
            </button>
          </div>
        </form>
      </div>
    </StudentLayout>
  );
}
