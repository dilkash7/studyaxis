'use client';
import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { GraduationCap, Lock, Eye, EyeOff, Check, X, ArrowRight, ShieldCheck } from 'lucide-react';
import axios from 'axios';

export default function SetYourPassword() {
  const router = useRouter();
  const [draft, setDraft] = useState<any>(null);
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const stored = sessionStorage.getItem('studyaxis_reg_draft');
      if (!stored) {
        router.push('/student/register');
        return;
      }
      try {
        const parsed = JSON.parse(stored);
        if (!parsed.verifiedOtp) {
          router.push('/student/verify-otp');
          return;
        }
        setDraft(parsed);
      } catch {
        router.push('/student/register');
      }
    }
  }, [router]);

  // Requirements checks
  const hasMinLength = password.length >= 8;
  const hasNumber = /[0-9]/.test(password);
  const hasSpecial = /[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]/.test(password);
  const matches = password && password === confirmPassword;

  // Password strength calculation
  const strengthScore = [hasMinLength, hasNumber, hasSpecial, password.length >= 10].filter(Boolean).length;
  const strengthText = strengthScore <= 1 ? 'Weak' : strengthScore <= 3 ? 'Medium' : 'Strong';
  const strengthColor = strengthScore <= 1 ? 'bg-red-500' : strengthScore <= 3 ? 'bg-amber-500' : 'bg-emerald-500';

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!hasMinLength || !hasNumber || !hasSpecial) {
      setError('Please fulfill all password security requirements.');
      return;
    }

    if (!matches) {
      setError('Passwords do not match.');
      return;
    }

    setLoading(true);

    try {
      const res = await axios.post('/api/student/auth/register', {
        fullName: draft.fullName,
        email: draft.email,
        phone: draft.phone,
        password,
        verificationMethod: draft.verificationMethod,
      });

      if (typeof window !== 'undefined') {
        sessionStorage.removeItem('studyaxis_reg_draft');
        localStorage.setItem('studentToken', res.data.token);
      }

      router.push('/student/success');
    } catch (err: any) {
      setError(err.response?.data?.error || 'Failed to create student account.');
    } finally {
      setLoading(false);
    }
  };

  if (!draft) return null;

  return (
    <div className="min-h-screen bg-[#F5F7FA] flex flex-col justify-center items-center px-4 py-8 sm:py-12">
      <div className="w-full max-w-md bg-white rounded-3xl shadow-xl border border-slate-100 overflow-hidden p-6 sm:p-8">
        {/* Header */}
        <div className="text-center mb-6">
          <div className="inline-flex items-center justify-center gap-2 mb-2">
            <div className="w-9 h-9 rounded-full bg-[#10264A] flex items-center justify-center text-[#ECAA22]">
              <GraduationCap size={20} />
            </div>
            <span className="text-xl font-black text-[#10264A]">
              STUDY<span className="text-[#ECAA22]">AXIS</span>
            </span>
          </div>

          <h1 className="text-2xl font-extrabold text-[#10264A]">Set Your Password</h1>
          <p className="mt-1.5 text-xs sm:text-sm text-slate-500">
            Create a strong password to secure your account.
          </p>
        </div>

        {error && (
          <div className="mb-5 p-3.5 rounded-xl bg-red-50 border border-red-200 text-xs sm:text-sm text-red-600 font-medium">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Password */}
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              Password <span className="text-red-500">*</span>
            </label>
            <div className="relative">
              <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400">
                <Lock size={16} />
              </span>
              <input
                type={showPassword ? 'text' : 'password'}
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full pl-10 pr-10 py-3 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-[#ECAA22] text-sm text-slate-800 bg-slate-50/50"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
              >
                {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>
          </div>

          {/* Password Strength Meter */}
          {password && (
            <div className="space-y-1">
              <div className="flex justify-between items-center text-[10px] font-bold text-slate-500">
                <span>Strength: {strengthText}</span>
                <span>{strengthScore}/4</span>
              </div>
              <div className="w-full h-1.5 bg-slate-100 rounded-full overflow-hidden flex gap-1">
                <div className={`h-full flex-1 rounded-full ${strengthScore >= 1 ? strengthColor : 'bg-slate-200'}`} />
                <div className={`h-full flex-1 rounded-full ${strengthScore >= 2 ? strengthColor : 'bg-slate-200'}`} />
                <div className={`h-full flex-1 rounded-full ${strengthScore >= 3 ? strengthColor : 'bg-slate-200'}`} />
                <div className={`h-full flex-1 rounded-full ${strengthScore >= 4 ? strengthColor : 'bg-slate-200'}`} />
              </div>
            </div>
          )}

          {/* Confirm Password */}
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              Confirm Password <span className="text-red-500">*</span>
            </label>
            <div className="relative">
              <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400">
                <Lock size={16} />
              </span>
              <input
                type={showConfirm ? 'text' : 'password'}
                required
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full pl-10 pr-10 py-3 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-[#ECAA22] text-sm text-slate-800 bg-slate-50/50"
              />
              <button
                type="button"
                onClick={() => setShowConfirm(!showConfirm)}
                className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
              >
                {showConfirm ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>
            {confirmPassword && !matches && (
              <p className="mt-1 text-[11px] text-red-500 font-medium">Passwords do not match.</p>
            )}
          </div>

          {/* Checklist */}
          <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-100 space-y-2">
            <div className="flex items-center gap-2 text-xs">
              <div className={`w-4 h-4 rounded-full flex items-center justify-center shrink-0 ${hasMinLength ? 'bg-emerald-500 text-white' : 'bg-slate-200 text-slate-400'}`}>
                {hasMinLength ? <Check size={11} strokeWidth={3} /> : <span className="w-1.5 h-1.5 rounded-full bg-slate-400" />}
              </div>
              <span className={hasMinLength ? 'text-slate-700 font-medium' : 'text-slate-400'}>
                At least 8 characters
              </span>
            </div>

            <div className="flex items-center gap-2 text-xs">
              <div className={`w-4 h-4 rounded-full flex items-center justify-center shrink-0 ${hasNumber ? 'bg-emerald-500 text-white' : 'bg-slate-200 text-slate-400'}`}>
                {hasNumber ? <Check size={11} strokeWidth={3} /> : <span className="w-1.5 h-1.5 rounded-full bg-slate-400" />}
              </div>
              <span className={hasNumber ? 'text-slate-700 font-medium' : 'text-slate-400'}>
                Include a number (0–9)
              </span>
            </div>

            <div className="flex items-center gap-2 text-xs">
              <div className={`w-4 h-4 rounded-full flex items-center justify-center shrink-0 ${hasSpecial ? 'bg-emerald-500 text-white' : 'bg-slate-200 text-slate-400'}`}>
                {hasSpecial ? <Check size={11} strokeWidth={3} /> : <span className="w-1.5 h-1.5 rounded-full bg-slate-400" />}
              </div>
              <span className={hasSpecial ? 'text-slate-700 font-medium' : 'text-slate-400'}>
                Include a special character (!@#$%...)
              </span>
            </div>
          </div>

          {/* Submit CTA */}
          <button
            type="submit"
            disabled={loading || !hasMinLength || !hasNumber || !hasSpecial || !matches}
            className="w-full mt-2 py-3.5 px-4 rounded-xl bg-[#ECAA22] hover:bg-[#d69919] text-[#10264A] font-extrabold text-sm flex items-center justify-center gap-2 shadow-md transition disabled:opacity-50 cursor-pointer"
          >
            {loading ? 'Creating Account...' : 'Create Account'}
            <ArrowRight size={16} />
          </button>
        </form>
      </div>
    </div>
  );
}
