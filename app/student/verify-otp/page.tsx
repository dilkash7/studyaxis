'use client';
import { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { GraduationCap, ArrowLeft, ArrowRight, RotateCw, AlertCircle, Sparkles } from 'lucide-react';
import axios from 'axios';

export default function VerifyOTP() {
  const router = useRouter();
  const [draft, setDraft] = useState<any>(null);
  const [otp, setOtp] = useState(['', '', '', '', '', '']);
  const [cooldown, setCooldown] = useState(30);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [resending, setResending] = useState(false);
  const [devOtp, setDevOtp] = useState<string | null>(null);

  const inputRefs = useRef<(HTMLInputElement | null)[]>([]);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const stored = sessionStorage.getItem('studyaxis_reg_draft');
      if (!stored) {
        router.push('/student/register');
        return;
      }
      try {
        const parsed = JSON.parse(stored);
        setDraft(parsed);
        if (parsed.devOtp) {
          setDevOtp(parsed.devOtp);
        }
      } catch {
        router.push('/student/register');
      }
    }
  }, [router]);

  // Countdown timer
  useEffect(() => {
    if (cooldown > 0) {
      const timer = setTimeout(() => setCooldown(cooldown - 1), 1000);
      return () => clearTimeout(timer);
    }
  }, [cooldown]);

  const handleOtpChange = (index: number, val: string) => {
    if (!/^\d*$/.test(val)) return;

    const newOtp = [...otp];
    newOtp[index] = val.slice(-1);
    setOtp(newOtp);

    // Auto advance to next box
    if (val && index < 5) {
      inputRefs.current[index + 1]?.focus();
    }
  };

  const handleKeyDown = (index: number, e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Backspace' && !otp[index] && index > 0) {
      inputRefs.current[index - 1]?.focus();
    }
  };

  const handlePaste = (e: React.ClipboardEvent) => {
    e.preventDefault();
    const pasted = e.clipboardData.getData('text').replace(/\D/g, '').slice(0, 6);
    if (!pasted) return;

    const newOtp = [...otp];
    for (let i = 0; i < 6; i++) {
      newOtp[i] = pasted[i] || '';
    }
    setOtp(newOtp);
    const targetIdx = Math.min(pasted.length, 5);
    inputRefs.current[targetIdx]?.focus();
  };

  const handleResend = async () => {
    if (cooldown > 0 || resending || !draft) return;
    setResending(true);
    setError('');

    try {
      const contact = draft.verificationMethod === 'email' ? draft.email : draft.phone;
      const res = await axios.post('/api/student/auth/otp/send', {
        contact,
        type: draft.verificationMethod,
        purpose: 'register',
      });

      setCooldown(30);
      if (res.data.devOtp) {
        setDevOtp(res.data.devOtp);
      }
      setOtp(['', '', '', '', '', '']);
      inputRefs.current[0]?.focus();
    } catch (err: any) {
      setError(err.response?.data?.error || 'Failed to resend code.');
    } finally {
      setResending(false);
    }
  };

  const handleVerify = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    const fullCode = otp.join('');
    if (fullCode.length !== 6) {
      setError('Please enter the complete 6-digit verification code.');
      return;
    }

    setLoading(true);

    try {
      const contact = draft.verificationMethod === 'email' ? draft.email : draft.phone;
      await axios.post('/api/student/auth/otp/verify', {
        contact,
        type: draft.verificationMethod,
        otp: fullCode,
      });

      // Update draft with verified flag
      const updated = { ...draft, verifiedOtp: fullCode };
      sessionStorage.setItem('studyaxis_reg_draft', JSON.stringify(updated));

      router.push('/student/set-password');
    } catch (err: any) {
      setError(err.response?.data?.error || 'Invalid verification code. Please check and try again.');
    } finally {
      setLoading(false);
    }
  };

  if (!draft) return null;

  const isEmail = draft.verificationMethod === 'email';
  const targetContact = isEmail ? draft.email : `+91 ${draft.phone}`;

  return (
    <div className="min-h-screen bg-[#F5F7FA] flex flex-col justify-center items-center px-4 py-8 sm:py-12">
      <div className="w-full max-w-md bg-white rounded-3xl shadow-xl border border-slate-100 overflow-hidden p-6 sm:p-8">
        {/* Back Link */}
        <Link
          href="/student/register"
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

          <h1 className="text-2xl font-extrabold text-[#10264A]">
            {isEmail ? 'Verify Your Email' : 'Verify Your Phone Number'}
          </h1>
          <p className="mt-1.5 text-xs sm:text-sm text-slate-500">
            Enter the 6-digit OTP sent to <span className="font-bold text-[#10264A]">{targetContact}</span>
          </p>
        </div>

        {/* Dev Simulation Banner (Only shown if running locally without SMS/SMTP gateway) */}
        {devOtp && (
          <div className="mb-5 p-3 rounded-2xl bg-amber-50 border border-amber-200 text-amber-900 flex items-start gap-2.5">
            <Sparkles size={18} className="text-[#ECAA22] shrink-0 mt-0.5" />
            <div className="text-xs">
              <p className="font-bold">Development Simulation Code:</p>
              <p className="mt-0.5">
                Use OTP <span className="font-mono font-black text-sm bg-amber-200/60 px-1.5 py-0.5 rounded text-[#10264A]">{devOtp}</span> to verify this test account.
              </p>
            </div>
          </div>
        )}

        {error && (
          <div className="mb-5 p-3.5 rounded-xl bg-red-50 border border-red-200 text-xs sm:text-sm text-red-600 font-medium">
            {error}
          </div>
        )}

        <form onSubmit={handleVerify} className="space-y-6">
          {/* 6 Digit Inputs */}
          <div className="flex justify-between gap-2 sm:gap-2.5" onPaste={handlePaste}>
            {otp.map((digit, idx) => (
              <input
                key={idx}
                ref={(el) => { inputRefs.current[idx] = el; }}
                type="text"
                inputMode="numeric"
                maxLength={1}
                value={digit}
                onChange={(e) => handleOtpChange(idx, e.target.value)}
                onKeyDown={(e) => handleKeyDown(idx, e)}
                className="w-12 h-14 sm:w-13 sm:h-16 text-center text-xl sm:text-2xl font-black text-[#10264A] rounded-xl border-2 border-slate-200 bg-slate-50/50 focus:border-[#ECAA22] focus:bg-white focus:outline-none transition shadow-xs"
              />
            ))}
          </div>

          {/* Resend Timer & Change Method */}
          <div className="flex flex-col sm:flex-row items-center justify-between gap-2 text-xs">
            <div className="text-slate-500">
              {cooldown > 0 ? (
                <span>
                  Resend OTP in <strong className="text-[#10264A] font-mono">00:{cooldown < 10 ? `0${cooldown}` : cooldown}</strong>
                </span>
              ) : (
                <button
                  type="button"
                  onClick={handleResend}
                  disabled={resending}
                  className="inline-flex items-center gap-1 font-bold text-[#10264A] hover:text-[#ECAA22] transition cursor-pointer"
                >
                  <RotateCw size={13} className={resending ? 'animate-spin' : ''} />
                  Resend OTP
                </button>
              )}
            </div>

            <Link
              href="/student/register"
              className="text-slate-500 hover:text-[#10264A] font-medium underline"
            >
              Change Verification Method
            </Link>
          </div>

          {/* Submit CTA */}
          <button
            type="submit"
            disabled={loading}
            className="w-full py-3.5 px-4 rounded-xl bg-[#ECAA22] hover:bg-[#d69919] text-[#10264A] font-extrabold text-sm flex items-center justify-center gap-2 shadow-md transition disabled:opacity-50 cursor-pointer"
          >
            {loading ? 'Verifying...' : 'Verify & Continue'}
            <ArrowRight size={16} />
          </button>
        </form>
      </div>
    </div>
  );
}
