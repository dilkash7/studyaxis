'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { GraduationCap, Mail, Phone, ArrowLeft, ArrowRight, Lock, Eye, EyeOff, Sparkles, Check } from 'lucide-react';
import axios from 'axios';

export default function ForgotPassword() {
  const router = useRouter();
  const [method, setMethod] = useState<'email' | 'phone'>('email');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [step, setStep] = useState<'request' | 'verify' | 'new_password'>('request');
  const [otp, setOtp] = useState(['', '', '', '', '', '']);
  const [devOtp, setDevOtp] = useState<string | null>(null);

  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const targetContact = method === 'email' ? email.trim() : phone.trim();

  // Step 1: Send OTP
  const handleSendOTP = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!targetContact) {
      setError(`Please enter your registered ${method}.`);
      return;
    }

    setLoading(true);
    try {
      const res = await axios.post('/api/student/auth/otp/send', {
        contact: targetContact,
        type: method,
        purpose: 'forgot-password',
      });

      if (res.data.devOtp) {
        setDevOtp(res.data.devOtp);
      }
      setStep('verify');
    } catch (err: any) {
      setError(err.response?.data?.error || 'Failed to dispatch verification code.');
    } finally {
      setLoading(false);
    }
  };

  // Step 2: Verify OTP
  const handleVerifyOTP = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    const fullCode = otp.join('');
    if (fullCode.length !== 6) {
      setError('Please enter the complete 6-digit code.');
      return;
    }

    setLoading(true);
    try {
      await axios.post('/api/student/auth/otp/verify', {
        contact: targetContact,
        type: method,
        otp: fullCode,
      });

      setStep('new_password');
    } catch (err: any) {
      setError(err.response?.data?.error || 'Invalid OTP code.');
    } finally {
      setLoading(false);
    }
  };

  // Step 3: Update Password
  const handleResetPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (newPassword.length < 8) {
      setError('Password must be at least 8 characters long.');
      return;
    }

    if (newPassword !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    setLoading(true);
    try {
      await axios.post('/api/student/auth/forgot-password', {
        contact: targetContact,
        type: method,
        newPassword,
      });

      alert('Password updated successfully! Please login with your new password.');
      router.push('/student/login');
    } catch (err: any) {
      setError(err.response?.data?.error || 'Failed to update password.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F5F7FA] flex flex-col justify-center items-center px-4 py-8 sm:py-12">
      <div className="w-full max-w-md bg-white rounded-3xl shadow-xl border border-slate-100 overflow-hidden p-6 sm:p-8">
        <Link
          href="/student/login"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-[#10264A] mb-6 transition"
        >
          <ArrowLeft size={16} /> Back to Login
        </Link>

        <div className="text-center mb-6">
          <div className="inline-flex items-center justify-center gap-2 mb-2">
            <div className="w-9 h-9 rounded-full bg-[#10264A] flex items-center justify-center text-[#ECAA22]">
              <GraduationCap size={20} />
            </div>
            <span className="text-xl font-black text-[#10264A]">
              STUDY<span className="text-[#ECAA22]">AXIS</span>
            </span>
          </div>

          <h1 className="text-2xl font-extrabold text-[#10264A]">Forgot Password?</h1>
          <p className="mt-1 text-xs sm:text-sm text-slate-500">
            {step === 'request' && 'Verify your email or phone to reset your password.'}
            {step === 'verify' && `Enter the 6-digit code sent to ${targetContact}`}
            {step === 'new_password' && 'Enter and confirm your new secure password.'}
          </p>
        </div>

        {devOtp && step === 'verify' && (
          <div className="mb-5 p-3 rounded-2xl bg-amber-50 border border-amber-200 text-amber-900 flex items-start gap-2.5">
            <Sparkles size={18} className="text-[#ECAA22] shrink-0 mt-0.5" />
            <div className="text-xs">
              <p className="font-bold">Development Simulation Code:</p>
              <p className="mt-0.5">
                Use OTP <span className="font-mono font-black text-sm bg-amber-200/60 px-1.5 py-0.5 rounded text-[#10264A]">{devOtp}</span> to verify.
              </p>
            </div>
          </div>
        )}

        {error && (
          <div className="mb-5 p-3.5 rounded-xl bg-red-50 border border-red-200 text-xs sm:text-sm text-red-600 font-medium">
            {error}
          </div>
        )}

        {step === 'request' && (
          <div>
            <div className="grid grid-cols-2 gap-1 p-1 bg-slate-100 rounded-2xl mb-5">
              <button
                type="button"
                onClick={() => setMethod('email')}
                className={`flex items-center justify-center gap-2 py-2.5 rounded-xl text-xs font-bold transition ${
                  method === 'email' ? 'bg-[#10264A] text-white shadow-xs' : 'text-slate-600'
                }`}
              >
                <Mail size={15} /> Email
              </button>
              <button
                type="button"
                onClick={() => setMethod('phone')}
                className={`flex items-center justify-center gap-2 py-2.5 rounded-xl text-xs font-bold transition ${
                  method === 'phone' ? 'bg-[#10264A] text-white shadow-xs' : 'text-slate-600'
                }`}
              >
                <Phone size={15} /> Phone
              </button>
            </div>

            <form onSubmit={handleSendOTP} className="space-y-4">
              {method === 'email' ? (
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Registered Email Address</label>
                  <input
                    type="email"
                    required
                    placeholder="ananya@gmail.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-[#ECAA22] text-sm text-slate-800 bg-slate-50/50"
                  />
                </div>
              ) : (
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Registered Mobile Number</label>
                  <div className="relative">
                    <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-xs font-bold text-slate-500">+91</span>
                    <input
                      type="tel"
                      required
                      placeholder="98765 43210"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      className="w-full pl-12 pr-4 py-3 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-[#ECAA22] text-sm text-slate-800 bg-slate-50/50"
                    />
                  </div>
                </div>
              )}

              <button
                type="submit"
                disabled={loading}
                className="w-full mt-2 py-3.5 px-4 rounded-xl bg-[#ECAA22] hover:bg-[#d69919] text-[#10264A] font-extrabold text-sm flex items-center justify-center gap-2 shadow-md transition disabled:opacity-50 cursor-pointer"
              >
                {loading ? 'Sending Code...' : 'Send OTP'}
                <ArrowRight size={16} />
              </button>
            </form>
          </div>
        )}

        {step === 'verify' && (
          <form onSubmit={handleVerifyOTP} className="space-y-6">
            <div className="flex justify-between gap-2">
              {otp.map((d, i) => (
                <input
                  key={i}
                  id={`forgot-otp-${i}`}
                  type="text"
                  maxLength={1}
                  value={d}
                  onChange={(e) => {
                    const val = e.target.value.replace(/\D/g, '');
                    const copy = [...otp];
                    copy[i] = val.slice(-1);
                    setOtp(copy);
                    if (val && i < 5) {
                      document.getElementById(`forgot-otp-${i + 1}`)?.focus();
                    }
                  }}
                  className="w-12 h-14 text-center text-2xl font-black text-[#10264A] rounded-xl border-2 border-slate-200 bg-slate-50/50 focus:border-[#ECAA22] focus:outline-none"
                />
              ))}
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3.5 px-4 rounded-xl bg-[#ECAA22] hover:bg-[#d69919] text-[#10264A] font-extrabold text-sm flex items-center justify-center gap-2 shadow-md transition disabled:opacity-50 cursor-pointer"
            >
              {loading ? 'Verifying...' : 'Verify Code'}
              <ArrowRight size={16} />
            </button>
          </form>
        )}

        {step === 'new_password' && (
          <form onSubmit={handleResetPassword} className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">New Password</label>
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  placeholder="Minimum 8 characters"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  className="w-full pl-4 pr-10 py-3 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-[#ECAA22] text-sm text-slate-800 bg-slate-50/50"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400"
                >
                  {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Confirm New Password</label>
              <input
                type="password"
                required
                placeholder="Re-type new password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-[#ECAA22] text-sm text-slate-800 bg-slate-50/50"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full mt-2 py-3.5 px-4 rounded-xl bg-[#ECAA22] hover:bg-[#d69919] text-[#10264A] font-extrabold text-sm flex items-center justify-center gap-2 shadow-md transition disabled:opacity-50 cursor-pointer"
            >
              {loading ? 'Updating Password...' : 'Save New Password'}
              <ArrowRight size={16} />
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
