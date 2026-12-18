'use client';

import React, { useState, useRef, useEffect } from 'react';
import Link from 'next/link';
import {
  Plus,
  ChevronDown,
  GraduationCap,
  School,
  Users,
  BookOpen,
  CalendarCheck,
  CreditCard,
  Bell,
  Newspaper,
  Zap,
} from 'lucide-react';

export default function QuickAddDropdown() {
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  // Close when clicked outside
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const actions = [
    {
      label: 'New Student',
      href: '/admin/students?action=create',
      icon: GraduationCap,
      description: 'Create student record & credentials',
      color: 'text-blue-500',
    },
    {
      label: 'New College',
      href: '/admin/colleges?action=create',
      icon: School,
      description: 'Add university or institute',
      color: 'text-emerald-500',
    },
    {
      label: 'New Lead / Enquiry',
      href: '/admin/leads?action=create',
      icon: Users,
      description: 'Log new student lead or inquiry',
      color: 'text-amber-500',
    },
    {
      label: 'New Course',
      href: '/admin/courses?action=create',
      icon: BookOpen,
      description: 'Create academic course & fees',
      color: 'text-purple-500',
    },
    {
      label: 'New Counselling',
      href: '/admin/leads?action=counselling',
      icon: CalendarCheck,
      description: 'Schedule a counselling session',
      color: 'text-rose-500',
    },
    {
      label: 'New Payment',
      href: '/admin/payments?action=create',
      icon: CreditCard,
      description: 'Record student fee transaction',
      color: 'text-teal-500',
    },
    {
      label: 'New Notice',
      href: '/admin/notices?action=create',
      icon: Bell,
      description: 'Publish announcement or alert',
      color: 'text-indigo-500',
    },
    {
      label: 'New Blog Post',
      href: '/admin/blog?action=create',
      icon: Newspaper,
      description: 'Draft educational article or news',
      color: 'text-sky-500',
    },
  ];

  return (
    <div className="relative" ref={dropdownRef}>
      <button
        onClick={() => setIsOpen(!isOpen)}
        aria-expanded={isOpen}
        aria-haspopup="true"
        className="min-h-[38px] flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#0B2348] hover:bg-[#071832] dark:bg-[#D9A12E] dark:hover:bg-[#C28E24] text-white dark:text-[#071832] font-semibold text-xs sm:text-sm shadow-md transition-all cursor-pointer"
      >
        <Plus size={16} className="shrink-0" />
        <span className="hidden sm:inline">Quick Add</span>
        <ChevronDown
          size={14}
          className={`shrink-0 transition-transform duration-200 ${isOpen ? 'rotate-180' : ''}`}
        />
      </button>

      {isOpen && (
        <div className="absolute right-0 mt-2 w-72 sm:w-80 bg-white dark:bg-[#071832] rounded-2xl shadow-2xl border border-slate-200 dark:border-slate-800 py-2 z-50 animate-in fade-in-0 zoom-in-95 duration-150">
          <div className="px-3 py-2 border-b border-slate-100 dark:border-slate-800/80">
            <p className="text-xs font-bold text-slate-800 dark:text-slate-200 uppercase tracking-wider">
              Quick Actions
            </p>
            <p className="text-[11px] text-slate-500 dark:text-slate-400">
              Launch creation workflows instantly
            </p>
          </div>

          <div className="p-1.5 space-y-0.5 max-h-[320px] overflow-y-auto scrollbar-thin">
            {actions.map((action) => {
              const Icon = action.icon;
              return (
                <Link
                  key={action.label}
                  href={action.href}
                  onClick={() => setIsOpen(false)}
                  className="flex items-center gap-3 px-3 py-2 rounded-xl hover:bg-slate-50 dark:hover:bg-slate-800/60 transition group"
                >
                  <div className="w-8 h-8 rounded-lg bg-slate-100 dark:bg-slate-800 flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform">
                    <Icon size={16} className={action.color} />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="text-xs sm:text-sm font-semibold text-slate-800 dark:text-slate-100 group-hover:text-[#0B2348] dark:group-hover:text-[#D9A12E] transition-colors">
                      {action.label}
                    </div>
                    <p className="text-[10px] sm:text-[11px] text-slate-500 dark:text-slate-400 truncate">
                      {action.description}
                    </p>
                  </div>
                </Link>
              );
            })}
          </div>

          <div className="p-2 border-t border-slate-100 dark:border-slate-800/80 bg-slate-50/50 dark:bg-[#0B2348]/20 rounded-b-2xl">
            <Link
              href="/admin/quickadd"
              onClick={() => setIsOpen(false)}
              className="flex items-center justify-center gap-1.5 py-1.5 px-3 rounded-lg text-xs font-semibold text-[#0B2348] dark:text-[#D9A12E] hover:bg-white dark:hover:bg-slate-800 transition"
            >
              <Zap size={14} />
              <span>Open Smart Quick Add Wizard</span>
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}
