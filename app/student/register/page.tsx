'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { GraduationCap, Mail, Phone, ArrowLeft, ArrowRight, CheckCircle2, ShieldCheck } from 'lucide-react';
import axios from 'axios';

export default function CreateStudentAccount() {
  const router = useRouter();
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [verificationMethod, setVerificationMethod] = useState<'email' | 'phone'>('email');
  const [agreed, setAgreed] = useState(true);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!fullName.trim()) {
      setError('Please enter your full name.');
      return;
    }

    if (!email.trim() || !/\S+@\S+\.\S+/.test(email)) {
      setError('Please provide a valid email address.');
      return;
    }

    const cleanPhone = phone.trim().replace(/\D/g, '');
    if (cleanPhone.length < 10) {
      setError('Please provide a valid 10-digit phone number.');
      return;
    }

    if (!agreed) {
      setError('You must accept the Terms of Service and Privacy Policy to register.');
      return;
    }

    setLoading(true);

    try {
      const contactToSend = verificationMethod === 'email' ? email.trim() : phone.trim();

      const res = await axios.post('/api/student/auth/otp/send', {
        contact: contactToSend,
        type: verificationMethod,
        purpose: 'register',
      });

      // Save registration draft details in sessionStorage for the OTP and password stages
      const draft = {
        fullName: fullName.trim(),
        email: email.trim(),
        phone: phone.trim(),
        verificationMethod,
        devOtp: res.data.devOtp, // available in development mode
      };

      if (typeof window !== 'undefined') {
        sessionStorage.setItem('studyaxis_reg_draft', JSON.stringify(draft));
      }

      router.push('/student/verify-otp');
    } catch (err: any) {
      setError(err.response?.data?.error || 'Failed to dispatch verification code. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F5F7FA] flex flex-col justify-center items-center px-4 py-8 sm:py-12">
      <div className="w-full max-w-md bg-white rounded-3xl shadow-xl border border-slate-100 overflow-hidden p-6 sm:p-8">
        {/* Back Link */}
        <Link
          href="/student"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-[#10264A] mb-6 transition"
        >
          <ArrowLeft size={16} /> Back
        </Link>

        {/* Heading & Subtitle */}
        <div className="text-center mb-6">
          <div className="inline-flex items-center justify-center gap-2 mb-2">
            <div className="w-9 h-9 rounded-full bg-[#10264A] flex items-center justify-center text-[#ECAA22]">
              <GraduationCap size={20} />
            </div>
            <span className="text-xl font-black text-[#10264A]">
              STUDY<span className="text-[#ECAA22]">AXIS</span>
            </span>
          </div>
          <h1 className="text-2xl font-extrabold text-[#10264A]">Create Student Account</h1>
          <p className="mt-1 text-xs sm:text-sm text-slate-500">
            Register with your details and verify your email or phone number.
          </p>
        </div>

        {error && (
          <div className="mb-5 p-3.5 rounded-xl bg-red-50 border border-red-200 text-xs sm:text-sm text-red-600 font-medium">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Full Name */}
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              Full Name <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              required
              placeholder="e.g. Ananya Sharma"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-[#ECAA22] text-sm text-slate-800 placeholder-slate-400 bg-slate-50/50"
            />
          </div>

          {/* Email Address */}
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              Email Address <span className="text-red-500">*</span>
            </label>
            <input
              type="email"
              required
              placeholder="ananya@gmail.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-[#ECAA22] text-sm text-slate-800 placeholder-slate-400 bg-slate-50/50"
            />
          </div>

          {/* Phone Number */}
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              Phone Number <span className="text-red-500">*</span>
            </label>
            <div className="relative">
              <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-xs font-bold text-slate-500">
                +91
              </span>
              <input
                type="tel"
                required
                placeholder="98765 43210"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="w-full pl-12 pr-4 py-3 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-[#ECAA22] text-sm text-slate-800 placeholder-slate-400 bg-slate-50/50"
              />
            </div>
          </div>

          {/* Verification Method Selection */}
          <div className="pt-2">
            <label className="block text-xs font-bold text-slate-700 mb-2">
              Choose Verification Method <span className="text-red-500">*</span>
            </label>
            <div className="grid grid-cols-2 gap-3">
              {/* Email Option */}
              <button
                type="button"
                onClick={() => setVerificationMethod('email')}
                className={`flex items-center gap-2.5 p-3 rounded-xl border-2 text-left transition ${
                  verificationMethod === 'email'
                    ? 'border-[#ECAA22] bg-[#ECAA22]/10 text-[#10264A]'
                    : 'border-slate-200 bg-slate-50 text-slate-600 hover:border-slate-300'
                }`}
              >
                <div
                  className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${
                    verificationMethod === 'email'
                      ? 'bg-[#ECAA22] text-[#10264A]'
                      : 'bg-slate-200 text-slate-500'
                  }`}
                >
                  <Mail size={16} />
                </div>
                <div>
                  <p className="text-xs font-bold leading-tight">Email OTP</p>
                  <p className="text-[10px] text-slate-500">Fast code to inbox</p>
                </div>
              </button>

              {/* Phone Option */}
              <button
                type="button"
                onClick={() => setVerificationMethod('phone')}
                className={`flex items-center gap-2.5 p-3 rounded-xl border-2 text-left transition ${
                  verificationMethod === 'phone'
                    ? 'border-[#ECAA22] bg-[#ECAA22]/10 text-[#10264A]'
                    : 'border-slate-200 bg-slate-50 text-slate-600 hover:border-slate-300'
                }`}
              >
                <div
                  className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${
                    verificationMethod === 'phone'
                      ? 'bg-[#ECAA22] text-[#10264A]'
                      : 'bg-slate-200 text-slate-500'
                  }`}
                >
                  <Phone size={16} />
                </div>
                <div>
                  <p className="text-xs font-bold leading-tight">Phone OTP</p>
                  <p className="text-[10px] text-slate-500">Fast SMS code</p>
                </div>
              </button>
            </div>
          </div>

          {/* Terms Consent */}
          <div className="flex items-start gap-2 pt-2">
            <input
              type="checkbox"
              id="consent"
              checked={agreed}
              onChange={(e) => setAgreed(e.target.checked)}
              className="mt-0.5 rounded border-slate-300 text-[#ECAA22] focus:ring-[#ECAA22]"
            />
            <label htmlFor="consent" className="text-[11px] text-slate-500 leading-tight">
              I agree to the StudyAxis{' '}
              <span className="text-[#10264A] font-semibold underline cursor-pointer">Terms of Service</span> and{' '}
              <span className="text-[#10264A] font-semibold underline cursor-pointer">Privacy Policy</span>.
            </label>
          </div>

          {/* Submit CTA */}
          <button
            type="submit"
            disabled={loading}
            className="w-full mt-4 py-3.5 px-4 rounded-xl bg-[#ECAA22] hover:bg-[#d69919] text-[#10264A] font-extrabold text-sm flex items-center justify-center gap-2 shadow-md transition disabled:opacity-50 cursor-pointer"
          >
            {loading ? 'Sending OTP...' : 'Send OTP'}
            <ArrowRight size={16} />
          </button>
        </form>

        {/* Existing account link */}
        <div className="text-center mt-6 pt-5 border-t border-slate-100">
          <p className="text-xs text-slate-500">
            Already have an account?{' '}
            <Link href="/student/login" className="font-bold text-[#10264A] hover:underline">
              Sign In
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
