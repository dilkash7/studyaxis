'use client';

import React from 'react';
import AdminLayout from '@/components/admin/AdminLayout';
import { Send, MessageSquare, Mail, Phone, Bell, Sparkles } from 'lucide-react';
import Link from 'next/link';

export default function CommunicationsPage() {
  const channels = [
    {
      title: 'Unified Inbox',
      description: 'Centralized omnichannel communications across email, SMS, and WhatsApp.',
      icon: MessageSquare,
      badge: 'Integrated',
      href: '/admin/tickets',
    },
    {
      title: 'WhatsApp Automation',
      description: 'Automated admissions updates, document alerts, and counsellor messaging.',
      icon: Phone,
      badge: 'Active',
      href: '/admin/leads',
    },
    {
      title: 'Email Notifications & Campaigns',
      description: 'Transactional OTP emails, admission offer letters, and newsletter dispatch.',
      icon: Mail,
      badge: 'Active',
      href: '/admin/notices',
    },
    {
      title: 'System Notice Alerts',
      description: 'Broadcast notices and alerts across student and admin portals.',
      icon: Bell,
      badge: 'Configured',
      href: '/admin/notices',
    },
  ];

  return (
    <AdminLayout title="Communications Center">
      <div className="space-y-6">
        <div className="bg-white dark:bg-[#0B2348] p-5 sm:p-6 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-2xs">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-2xl bg-[#0B2348] dark:bg-[#D9A12E] text-white dark:text-[#071832] flex items-center justify-center shrink-0 shadow-md">
              <Send size={24} />
            </div>
            <div>
              <h1 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-slate-100 flex items-center gap-2">
                StudyAxis Communications Center
              </h1>
              <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">
                Multi-channel communication suite for student engagement, counselling, and alerts
              </p>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {channels.map((ch) => {
            const Icon = ch.icon;
            return (
              <div
                key={ch.title}
                className="bg-white dark:bg-[#071832] rounded-2xl border border-slate-200 dark:border-slate-800 p-5 shadow-2xs space-y-3"
              >
                <div className="flex items-center justify-between">
                  <div className="w-10 h-10 rounded-xl bg-slate-100 dark:bg-slate-800 text-[#0B2348] dark:text-[#D9A12E] flex items-center justify-center">
                    <Icon size={20} />
                  </div>
                  <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-emerald-100 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800">
                    {ch.badge}
                  </span>
                </div>
                <div>
                  <h3 className="font-bold text-slate-900 dark:text-slate-100 text-base">
                    {ch.title}
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                    {ch.description}
                  </p>
                </div>
                <div className="pt-2">
                  <Link
                    href={ch.href}
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#0B2348] dark:text-[#D9A12E] hover:underline"
                  >
                    <span>Open Channel</span>
                    <Sparkles size={12} />
                  </Link>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </AdminLayout>
  );
}
