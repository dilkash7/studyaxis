'use client';

import Link from 'next/link';
import {
  Users,
  UserPlus,
  Target,
  MessageSquare,
  ListTodo,
  FileText,
  GraduationCap,
  School,
  BookOpen,
  IndianRupee,
  Clock,
  TrendingUp,
  ArrowUpRight,
  ArrowDownRight,
} from 'lucide-react';
import type { DashboardMetrics, KpiValue } from '@/lib/dashboardMetrics';

interface KpiGridProps {
  kpis: DashboardMetrics['kpis'];
}

interface KpiCardConfig {
  key: string;
  label: string;
  value: string | number;
  href: string;
  icon: typeof Users;
  delta?: KpiValue | null;
  accent: string;
}

function formatNumber(value: number): string {
  return value.toLocaleString('en-IN');
}

function formatCurrency(value: number): string {
  return `₹${value.toLocaleString('en-IN')}`;
}

function DeltaBadge({ kpi }: { kpi: KpiValue }) {
  if (kpi.delta === null) return null;
  const positive = kpi.delta >= 0;
  return (
    <span
      className={`inline-flex items-center gap-0.5 text-[11px] font-bold ${
        positive ? 'text-emerald-600 dark:text-emerald-400' : 'text-red-600 dark:text-red-400'
      }`}
    >
      {positive ? <ArrowUpRight size={12} /> : <ArrowDownRight size={12} />}
      {Math.abs(kpi.delta)}%
    </span>
  );
}

export default function KpiGrid({ kpis }: KpiGridProps) {
  const cards: KpiCardConfig[] = [
    { key: 'students', label: 'Total Students', value: formatNumber(kpis.totalStudents), href: '/admin/students', icon: Users, accent: 'text-blue-600 bg-blue-50 dark:bg-blue-950/50' },
    { key: 'registrations', label: 'New Registrations', value: formatNumber(kpis.newRegistrations.value), href: '/admin/students', icon: UserPlus, delta: kpis.newRegistrations, accent: 'text-emerald-600 bg-emerald-50 dark:bg-emerald-950/50' },
    { key: 'leads', label: 'Total Leads', value: formatNumber(kpis.totalLeads), href: '/admin/leads', icon: Target, accent: 'text-indigo-600 bg-indigo-50 dark:bg-indigo-950/50' },
    { key: 'enquiries', label: 'New Enquiries', value: formatNumber(kpis.newEnquiries.value), href: '/admin/inquiries', icon: MessageSquare, delta: kpis.newEnquiries, accent: 'text-amber-600 bg-amber-50 dark:bg-amber-950/50' },
    { key: 'followups', label: 'Pending Follow-ups', value: formatNumber(kpis.pendingFollowUps), href: '/admin/leads', icon: ListTodo, accent: 'text-orange-600 bg-orange-50 dark:bg-orange-950/50' },
    { key: 'applications', label: 'Applications', value: formatNumber(kpis.applications.value), href: '/admin/applications', icon: FileText, delta: kpis.applications, accent: 'text-purple-600 bg-purple-50 dark:bg-purple-950/50' },
    { key: 'admissions', label: 'Confirmed Admissions', value: formatNumber(kpis.confirmedAdmissions), href: '/admin/student-records', icon: GraduationCap, accent: 'text-teal-600 bg-teal-50 dark:bg-teal-950/50' },
    { key: 'colleges', label: 'Total Colleges', value: formatNumber(kpis.totalColleges), href: '/admin/colleges', icon: School, accent: 'text-sky-600 bg-sky-50 dark:bg-sky-950/50' },
    { key: 'courses', label: 'Active Courses', value: formatNumber(kpis.activeCourses), href: '/admin/courses', icon: BookOpen, accent: 'text-cyan-600 bg-cyan-50 dark:bg-cyan-950/50' },
    { key: 'revenue', label: 'Total Revenue', value: formatCurrency(kpis.totalRevenue), href: '/admin/payments', icon: IndianRupee, accent: 'text-green-600 bg-green-50 dark:bg-green-950/50' },
    { key: 'pendingPayments', label: 'Pending Payments', value: formatNumber(kpis.pendingPayments), href: '/admin/payments?status=Pending', icon: Clock, accent: 'text-rose-600 bg-rose-50 dark:bg-rose-950/50' },
    { key: 'conversion', label: 'Conversion Rate', value: `${kpis.conversionRate}%`, href: '/admin/leads?status=Admitted', icon: TrendingUp, accent: 'text-[#D9A12E] bg-[#D9A12E]/10' },
  ];

  return (
    <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-6 gap-3">
      {cards.map((card) => {
        const Icon = card.icon;
        return (
          <Link
            key={card.key}
            href={card.href}
            className="group bg-white dark:bg-[#0B2348] border border-slate-200 dark:border-slate-800 rounded-2xl p-4 hover:border-[#D9A12E]/70 transition shadow-xs"
          >
            <div className="flex items-start justify-between gap-2">
              <div className={`w-9 h-9 rounded-xl flex items-center justify-center ${card.accent}`}>
                <Icon size={18} />
              </div>
              {card.delta && <DeltaBadge kpi={card.delta} />}
            </div>
            <p className="mt-3 text-[11px] font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
              {card.label}
            </p>
            <p className="text-xl font-extrabold text-slate-900 dark:text-slate-100 leading-tight">
              {card.value}
            </p>
          </Link>
        );
      })}
    </div>
  );
}
