'use client';
import Link from 'next/link';
import { Check, ArrowRight, GraduationCap } from 'lucide-react';

export default function RegistrationSuccess() {
  return (
    <div className="min-h-screen bg-[#F5F7FA] flex flex-col justify-center items-center px-4 py-8 sm:py-12">
      <div className="w-full max-w-md bg-white rounded-3xl shadow-xl border border-slate-100 overflow-hidden p-8 sm:p-10 text-center">
        {/* Animated Green Check Circle */}
        <div className="relative mx-auto w-24 h-24 mb-6 flex items-center justify-center">
          <div className="absolute inset-0 rounded-full bg-emerald-100 animate-ping opacity-30" />
          <div className="w-20 h-20 rounded-full bg-emerald-500 text-white flex items-center justify-center shadow-lg shadow-emerald-200">
            <Check size={40} strokeWidth={3} />
          </div>
        </div>

        {/* Heading & Subtitle */}
        <h1 className="text-2xl sm:text-3xl font-extrabold text-[#10264A] tracking-tight">
          Account Created Successfully!
        </h1>

        <p className="mt-3 text-xs sm:text-sm text-slate-500 leading-relaxed max-w-sm mx-auto">
          Your student account has been created. You can now log in and explore top colleges, verified courses and dedicated admission counselling services.
        </p>

        {/* CTA Button */}
        <div className="mt-8">
          <Link
            href="/student/login"
            className="w-full py-3.5 px-6 rounded-xl bg-[#ECAA22] hover:bg-[#d69919] text-[#10264A] font-extrabold text-sm flex items-center justify-center gap-2 shadow-md transition transform active:scale-[0.99]"
          >
            Login to Your Account
            <ArrowRight size={16} />
          </Link>
        </div>

        <div className="mt-6 flex items-center justify-center gap-1.5 text-xs text-slate-400 font-medium">
          <GraduationCap size={15} /> StudyAxis Admission Portal
        </div>
      </div>
    </div>
  );
}
