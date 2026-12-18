'use client';
import { useState, useEffect } from 'react';
import StudentLayout from '@/components/student/StudentLayout';
import {
  Lock,
  Eye,
  EyeOff,
  Check,
  CheckCircle2,
  ShieldCheck,
  Bell,
  Mail,
  Phone,
  AlertCircle,
  Save,
} from 'lucide-react';
import axios from 'axios';

export default function StudentSettingsPage() {
  const [student, setStudent] = useState<any>(null);
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showCurrent, setShowCurrent] = useState(false);
  const [showNew, setShowNew] = useState(false);

  const [savingPassword, setSavingPassword] = useState(false);
  const [passwordSuccess, setPasswordSuccess] = useState('');
  const [passwordError, setPasswordError] = useState('');

  // Password rules
  const hasMinLength = newPassword.length >= 8;
  const hasNumber = /[0-9]/.test(newPassword);
  const hasSpecial = /[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]/.test(newPassword);
  const passwordsMatch = newPassword && newPassword === confirmPassword;

  useEffect(() => {
    const token = typeof window !== 'undefined' ? localStorage.getItem('studentToken') : null;
    if (!token) return;

    axios
      .get('/api/student/auth/me', { headers: { Authorization: `Bearer ${token}` } })
      .then((res) => {
        setStudent(res.data.student);
      })
      .catch(() => {});
  }, []);

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setPasswordSuccess('');
    setPasswordError('');

    if (!hasMinLength || !hasNumber || !hasSpecial) {
      setPasswordError('Please fulfill all password requirements.');
      return;
    }

    if (!passwordsMatch) {
      setPasswordError('Passwords do not match.');
      return;
    }

    setSavingPassword(true);

    try {
      const token = localStorage.getItem('studentToken');
      const res = await axios.post(
        '/api/student/settings/password',
        { currentPassword, newPassword },
        { headers: { Authorization: `Bearer ${token}` } }
      );

      setPasswordSuccess(res.data.message || 'Password changed successfully!');
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
    } catch (err: any) {
      setPasswordError(err.response?.data?.error || 'Failed to update password.');
    } finally {
      setSavingPassword(false);
    }
  };

  return (
    <StudentLayout title="Settings">
      <div className="space-y-6 max-w-4xl">
        <div>
          <h2 className="text-xl sm:text-2xl font-black text-[#10264A] tracking-tight">Account & Security</h2>
          <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
            Manage your credentials, verified contact details, and account preferences.
          </p>
        </div>

        {/* Contact Verification Status Card */}
        <div className="bg-white rounded-3xl p-6 sm:p-7 border border-slate-100 shadow-xs space-y-4">
          <h3 className="text-base font-black text-[#10264A] border-b border-slate-100 pb-3 flex items-center gap-2">
            <ShieldCheck size={18} className="text-[#ECAA22]" /> Contact Verification
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="p-4 rounded-2xl bg-slate-50 border border-slate-100 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-white text-[#10264A] flex items-center justify-center shrink-0 border border-slate-200">
                  <Mail size={18} />
                </div>
                <div>
                  <p className="text-xs font-bold text-slate-800">{student?.email || 'Email'}</p>
                  <p className="text-[10px] text-slate-400">Primary Email</p>
                </div>
              </div>
              <span className={`text-xs font-black px-2.5 py-1 rounded-full ${
                student?.emailVerified ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'
              }`}>
                {student?.emailVerified ? 'Verified' : 'Unverified'}
              </span>
            </div>

            <div className="p-4 rounded-2xl bg-slate-50 border border-slate-100 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-white text-[#10264A] flex items-center justify-center shrink-0 border border-slate-200">
                  <Phone size={18} />
                </div>
                <div>
                  <p className="text-xs font-bold text-slate-800">+91 {student?.phone || 'Phone'}</p>
                  <p className="text-[10px] text-slate-400">Registered Mobile</p>
                </div>
              </div>
              <span className={`text-xs font-black px-2.5 py-1 rounded-full ${
                student?.phoneVerified ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'
              }`}>
                {student?.phoneVerified ? 'Verified' : 'Unverified'}
              </span>
            </div>
          </div>
        </div>

        {/* Change Password Card */}
        <div className="bg-white rounded-3xl p-6 sm:p-7 border border-slate-100 shadow-xs space-y-4">
          <h3 className="text-base font-black text-[#10264A] border-b border-slate-100 pb-3 flex items-center gap-2">
            <Lock size={18} className="text-[#ECAA22]" /> Change Password
          </h3>

          {passwordSuccess && (
            <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-bold flex items-center gap-2">
              <CheckCircle2 size={16} /> {passwordSuccess}
            </div>
          )}

          {passwordError && (
            <div className="p-3.5 rounded-xl bg-red-50 border border-red-200 text-red-600 text-xs font-bold">
              {passwordError}
            </div>
          )}

          <form onSubmit={handleChangePassword} className="space-y-4 max-w-md">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Current Password</label>
              <div className="relative">
                <input
                  type={showCurrent ? 'text' : 'password'}
                  required
                  value={currentPassword}
                  onChange={(e) => setCurrentPassword(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-xs text-slate-800 bg-slate-50 focus:outline-none focus:ring-2 focus:ring-[#ECAA22]"
                />
                <button
                  type="button"
                  onClick={() => setShowCurrent(!showCurrent)}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400"
                >
                  {showCurrent ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">New Password</label>
              <div className="relative">
                <input
                  type={showNew ? 'text' : 'password'}
                  required
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-xs text-slate-800 bg-slate-50 focus:outline-none focus:ring-2 focus:ring-[#ECAA22]"
                />
                <button
                  type="button"
                  onClick={() => setShowNew(!showNew)}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400"
                >
                  {showNew ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Confirm New Password</label>
              <input
                type="password"
                required
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-xs text-slate-800 bg-slate-50 focus:outline-none focus:ring-2 focus:ring-[#ECAA22]"
              />
            </div>

            {/* Live checklist */}
            <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-100 space-y-1.5 text-xs">
              <div className="flex items-center gap-2">
                <span className={`w-3.5 h-3.5 rounded-full flex items-center justify-center text-[9px] ${hasMinLength ? 'bg-emerald-500 text-white' : 'bg-slate-300 text-slate-500'}`}>✓</span>
                <span className={hasMinLength ? 'text-slate-800 font-medium' : 'text-slate-400'}>Minimum 8 characters</span>
              </div>
              <div className="flex items-center gap-2">
                <span className={`w-3.5 h-3.5 rounded-full flex items-center justify-center text-[9px] ${hasNumber ? 'bg-emerald-500 text-white' : 'bg-slate-300 text-slate-500'}`}>✓</span>
                <span className={hasNumber ? 'text-slate-800 font-medium' : 'text-slate-400'}>At least one number (0–9)</span>
              </div>
              <div className="flex items-center gap-2">
                <span className={`w-3.5 h-3.5 rounded-full flex items-center justify-center text-[9px] ${hasSpecial ? 'bg-emerald-500 text-white' : 'bg-slate-300 text-slate-500'}`}>✓</span>
                <span className={hasSpecial ? 'text-slate-800 font-medium' : 'text-slate-400'}>At least one special character</span>
              </div>
            </div>

            <button
              type="submit"
              disabled={savingPassword || !hasMinLength || !hasNumber || !hasSpecial || !passwordsMatch}
              className="py-3 px-6 rounded-xl bg-[#ECAA22] hover:bg-[#d69919] text-[#10264A] text-xs font-extrabold shadow-md transition disabled:opacity-50"
            >
              {savingPassword ? 'Updating...' : 'Update Password'}
            </button>
          </form>
        </div>
      </div>
    </StudentLayout>
  );
}
