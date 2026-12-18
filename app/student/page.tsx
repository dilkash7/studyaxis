'use client';
import Link from 'next/link';
import Image from 'next/image';
import { Bookmark, FileText, Compass, FolderLock, GraduationCap, ArrowRight, UserPlus, LogIn } from 'lucide-react';

export default function StudentPortalWelcome() {
  const benefits = [
    { icon: Bookmark, text: 'Save & Shortlist Colleges' },
    { icon: FileText, text: 'Track Your Applications' },
    { icon: Compass, text: 'Get Expert Counselling' },
    { icon: FolderLock, text: 'Manage Your Documents' },
  ];

  return (
    <div className="min-h-screen bg-[#F5F7FA] flex flex-col justify-center items-center px-4 py-8 sm:py-12">
      <div className="w-full max-w-md bg-white rounded-3xl shadow-xl border border-slate-100 overflow-hidden">
        {/* Top Header & Branding */}
        <div className="pt-8 pb-4 px-6 text-center">
          <div className="inline-flex items-center justify-center gap-2 mb-2">
            <div className="w-10 h-10 rounded-full bg-[#10264A] flex items-center justify-center text-[#ECAA22] shadow-sm">
              <GraduationCap size={22} />
            </div>
            <span className="text-2xl font-black tracking-tight text-[#10264A]">
              STUDY<span className="text-[#ECAA22]">AXIS</span>
            </span>
          </div>
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
            Guiding Your Future, The Right Way.
          </p>
        </div>

        {/* Hero Heading */}
        <div className="px-6 text-center mb-4">
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#10264A] tracking-tight">
            Student Portal
          </h1>
          <p className="mt-1.5 text-xs sm:text-sm text-slate-500 max-w-xs mx-auto">
            Access your account or create a new student account to get started.
          </p>
        </div>

        {/* Campus Imagery */}
        <div className="px-6 mb-5">
          <div className="relative w-full h-44 sm:h-48 rounded-2xl overflow-hidden shadow-inner bg-slate-200">
            <img
              src="https://images.unsplash.com/photo-1541339907198-e08756dedf3f?auto=format&fit=crop&w=800&q=80"
              alt="StudyAxis Campus"
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#10264A]/60 via-transparent to-transparent flex items-end p-3">
              <span className="text-white text-[11px] font-medium backdrop-blur-xs bg-black/30 px-2.5 py-1 rounded-full">
                🎓 250+ Premier Institutions & Dedicated Support
              </span>
            </div>
          </div>
        </div>

        {/* Benefits List */}
        <div className="px-6 space-y-2.5 mb-7">
          {benefits.map((b, i) => {
            const Icon = b.icon;
            return (
              <div
                key={i}
                className="flex items-center gap-3 p-2.5 rounded-xl bg-slate-50 border border-slate-100 hover:bg-slate-100/70 transition"
              >
                <div className="w-8 h-8 rounded-lg bg-[#ECAA22]/15 text-[#ECAA22] flex items-center justify-center shrink-0">
                  <Icon size={16} />
                </div>
                <span className="text-xs sm:text-sm font-semibold text-slate-700">
                  {b.text}
                </span>
              </div>
            );
          })}
        </div>

        {/* Action Buttons */}
        <div className="px-6 pb-8 space-y-3">
          <Link
            href="/student/login"
            className="w-full py-3.5 px-4 rounded-xl bg-[#10264A] hover:bg-[#0c1e3a] text-white font-bold text-sm flex items-center justify-center gap-2 shadow-md transition transform active:scale-[0.99]"
          >
            <LogIn size={16} />
            Login to Account
          </Link>

          <Link
            href="/student/register"
            className="w-full py-3.5 px-4 rounded-xl border-2 border-[#ECAA22] hover:bg-[#ECAA22]/10 text-[#10264A] font-bold text-sm flex items-center justify-center gap-2 transition transform active:scale-[0.99]"
          >
            <UserPlus size={16} className="text-[#ECAA22]" />
            Create Student Account
          </Link>
        </div>
      </div>
    </div>
  );
}
