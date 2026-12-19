'use client';
import { useState, useEffect, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { GraduationCap, Mail, Phone, Lock, Eye, EyeOff, ArrowRight, ShieldCheck } from 'lucide-react';
import axios from 'axios';

function StudentLoginContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const redirectUrl = searchParams.get('redirect') || '/student/dashboard';

  const [loginMethod, setLoginMethod] = useState<'email' | 'phone'>('email');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [checkingAuth, setCheckingAuth] = useState(true);

  // If already authenticated, redirect to dashboard
  useEffect(() => {
    const token = typeof window !== 'undefined' ? localStorage.getItem('studentToken') : null;
    if (token) {
      axios
        .get('/api/student/auth/me', { headers: { Authorization: `Bearer ${token}` } })
        .then(() => {
          router.replace(redirectUrl);
        })
        .catch(() => {
          localStorage.removeItem('studentToken');
          setCheckingAuth(false);
        });
    } else {
      setCheckingAuth(false);
    }
  }, [router, redirectUrl]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    const identifier = loginMethod === 'email' ? email.trim() : phone.trim();
    if (!identifier || !password) {
      setError('Please provide your login contact and password.');
      return;
    }

    setLoading(true);

    try {
      const res = await axios.post('/api/student/auth/login', {
        loginMethod,
        identifier,
        password,
        rememberMe,
      });

      if (typeof window !== 'undefined') {
        localStorage.setItem('studentToken', res.data.token);
      }

      if (res.data.passwordMustChange) {
        router.push('/student/settings?forcePasswordChange=true');
      } else {
        router.push(redirectUrl);
      }
    } catch (err: any) {
      setError(err.response?.data?.error || 'Invalid credentials. Please check your details.');
    } finally {
      setLoading(false);
    }
  };

  if (checkingAuth) {
    return (
      <div className="min-h-screen bg-[#F5F7FA] flex items-center justify-center">
        <div className="w-10 h-10 border-4 border-[#ECAA22] border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F5F7FA] flex flex-col justify-center items-center px-4 py-8 sm:py-12">
      <div className="w-full max-w-md bg-white rounded-3xl shadow-xl border border-slate-100 overflow-hidden p-6 sm:p-8">
        {/* Branding & Header */}
        <div className="text-center mb-6">
          <div className="inline-flex items-center justify-center gap-2 mb-2">
            <div className="w-9 h-9 rounded-full bg-[#10264A] flex items-center justify-center text-[#ECAA22]">
              <GraduationCap size={20} />
            </div>
            <span className="text-xl font-black text-[#10264A]">
              STUDY<span className="text-[#ECAA22]">AXIS</span>
            </span>
          </div>

          <h1 className="text-2xl font-extrabold text-[#10264A]">Student Login</h1>
          <p className="mt-1 text-xs sm:text-sm text-slate-500">
            Welcome back! Login to access your student dashboard.
          </p>
        </div>

        {/* Login Method Tabs */}
        <div className="grid grid-cols-2 gap-1 p-1 bg-slate-100 rounded-2xl mb-5">
          <button
            type="button"
            onClick={() => { setLoginMethod('email'); setError(''); }}
            className={`flex items-center justify-center gap-2 py-2.5 rounded-xl text-xs font-bold transition ${loginMethod === 'email'
              ? 'bg-[#10264A] text-white shadow-xs'
              : 'text-slate-600 hover:text-slate-900'
              }`}
          >
            <Mail size={15} /> Email
          </button>
          <button
            type="button"
            onClick={() => { setLoginMethod('phone'); setError(''); }}
            className={`flex items-center justify-center gap-2 py-2.5 rounded-xl text-xs font-bold transition ${loginMethod === 'phone'
              ? 'bg-[#10264A] text-white shadow-xs'
              : 'text-slate-600 hover:text-slate-900'
              }`}
          >
            <Phone size={15} /> Phone
          </button>
        </div>

        {error && (
          <div className="mb-5 p-3.5 rounded-xl bg-red-50 border border-red-200 text-xs sm:text-sm text-red-600 font-medium">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Email or Phone field */}
          {loginMethod === 'email' ? (
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Email Address <span className="text-red-500">*</span>
              </label>
              <div className="relative">
                <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400">
                  <Mail size={16} />
                </span>
                <input
                  type="email"
                  required
                  placeholder="ananya@gmail.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full pl-10 pr-4 py-3 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-[#ECAA22] text-sm text-slate-800 bg-slate-50/50"
                />
              </div>
            </div>
          ) : (
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Mobile Number <span className="text-red-500">*</span>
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
                  className="w-full pl-12 pr-4 py-3 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-[#ECAA22] text-sm text-slate-800 bg-slate-50/50"
                />
              </div>
            </div>
          )}

          {/* Password */}
          <div>
            <div className="flex items-center justify-between mb-1">
              <label className="block text-xs font-bold text-slate-700">
                Password <span className="text-red-500">*</span>
              </label>
              <Link
                href="/student/forgot-password"
                className="text-xs font-bold text-[#ECAA22] hover:underline"
              >
                Forgot Password?
              </Link>
            </div>
            <div className="relative">
              <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400">
                <Lock size={16} />
              </span>
              <input
                type={showPassword ? 'text' : 'password'}
                required
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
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

          {/* Remember Me */}
          <div className="flex items-center gap-2 pt-1">
            <input
              type="checkbox"
              id="remember"
              checked={rememberMe}
              onChange={(e) => setRememberMe(e.target.checked)}
              className="rounded border-slate-300 text-[#ECAA22] focus:ring-[#ECAA22]"
            />
            <label htmlFor="remember" className="text-xs font-medium text-slate-600">
              Remember me
            </label>
          </div>

          {/* Submit CTA */}
          <button
            type="submit"
            disabled={loading}
            className="w-full mt-3 py-3.5 px-4 rounded-xl bg-[#ECAA22] hover:bg-[#d69919] text-[#10264A] font-extrabold text-sm flex items-center justify-center gap-2 shadow-md transition disabled:opacity-50 cursor-pointer"
          >
            {loading ? 'Signing In...' : 'Login'}
            <ArrowRight size={16} />
          </button>
        </form>

        {/* Register Link */}
        <div className="text-center mt-6 pt-5 border-t border-slate-100">
          <p className="text-xs text-slate-500">
            Don&apos;t have an account?{' '}
            <Link href="/student/register" className="font-bold text-[#10264A] hover:underline">
              Register Now
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}

export default function StudentLogin() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[#F5F7FA]" />}>
      <StudentLoginContent />
    </Suspense>
  );
}
