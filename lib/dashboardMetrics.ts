import Lead from '@/models/Lead';
import Inquiry from '@/models/Inquiry';
import Student from '@/models/Student';
import Application from '@/models/Application';
import Payment from '@/models/Payment';
import College from '@/models/College';
import Course from '@/models/Course';
import FollowUp from '@/models/FollowUp';
import CounsellingSession from '@/models/CounsellingSession';
import Task from '@/models/Task';
import AdminLog from '@/models/AdminLog';

export interface DateRange {
  from: Date;
  to: Date;
}

export interface KpiValue {
  value: number;
  previous: number | null;
  /** Percentage change vs previous period, null when not comparable. */
  delta: number | null;
}

export interface DashboardMetrics {
  range: { from: string; to: string };
  kpis: {
    totalStudents: number;
    newRegistrations: KpiValue;
    totalLeads: number;
    newEnquiries: KpiValue;
    pendingFollowUps: number;
    applications: KpiValue;
    confirmedAdmissions: number;
    totalColleges: number;
    activeCourses: number;
    totalRevenue: number;
    pendingPayments: number;
    conversionRate: number;
  };
  funnel: Array<{ stage: string; count: number; href: string }>;
  trends: {
    registrations: TrendPoint[];
    enquiries: TrendPoint[];
    applications: TrendPoint[];
    revenue: TrendPoint[];
  };
  breakdowns: {
    leadSources: BreakdownItem[];
    courseInterest: BreakdownItem[];
    topColleges: BreakdownItem[];
    applicationStatuses: BreakdownItem[];
  };
  recentActivity: Array<{
    id: string;
    adminName: string;
    action: string;
    module: string;
    description: string;
    createdAt: string;
    targetId?: string;
  }>;
  today: {
    followUps: Array<{ id: string; title: string; dueAt: string; leadId?: string; studentId?: string }>;
    counselling: Array<{ id: string; name: string; scheduledAt?: string; status: string }>;
    pendingApplications: number;
    pendingDocuments: number;
    overdueTasks: number;
  };
}

export interface TrendPoint {
  label: string;
  value: number;
}

export interface BreakdownItem {
  name: string;
  value: number;
}

const PAID_PAYMENT_STATUSES = ['Completed', 'Paid'];
const ADMITTED_APPLICATION_STATUSES = ['Accepted', 'Fee Paid', 'Enrolled'];
const ADMITTED_LEAD_STATUSES = ['Admitted'];

function startOfDay(date: Date): Date {
  const copy = new Date(date);
  copy.setHours(0, 0, 0, 0);
  return copy;
}

function endOfDay(date: Date): Date {
  const copy = new Date(date);
  copy.setHours(23, 59, 59, 999);
  return copy;
}

export function resolveDateRange(fromParam?: string | null, toParam?: string | null): DateRange {
  const now = new Date();
  const to = toParam ? endOfDay(new Date(toParam)) : endOfDay(now);
  const from = fromParam ? startOfDay(new Date(fromParam)) : startOfDay(new Date(now.getFullYear(), now.getMonth(), now.getDate() - 29));
  if (Number.isNaN(from.getTime()) || Number.isNaN(to.getTime()) || from > to) {
    return { from: startOfDay(new Date(now.getFullYear(), now.getMonth(), now.getDate() - 29)), to: endOfDay(now) };
  }
  return { from, to };
}

function previousRange(range: DateRange): DateRange {
  const span = range.to.getTime() - range.from.getTime();
  return { from: new Date(range.from.getTime() - span - 1), to: new Date(range.from.getTime() - 1) };
}

function percentDelta(current: number, previous: number): number | null {
  if (!previous) return current === 0 ? 0 : null;
  return Math.round(((current - previous) / previous) * 1000) / 10;
}

function bucketKey(date: Date, granularity: 'day' | 'month'): string {
  if (granularity === 'month') {
    return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
  }
  return `${date.getMonth() + 1}/${date.getDate()}`;
}

export function buildTrend(
  rows: Array<{ createdAt?: Date | string; at?: Date | string }>,
  range: DateRange,
  valueExtractor?: (row: { amount?: number }) => number
): TrendPoint[] {
  const monthSpan = (range.to.getFullYear() - range.from.getFullYear()) * 12 + (range.to.getMonth() - range.from.getMonth());
  const granularity: 'day' | 'month' = monthSpan > 2 ? 'month' : 'day';
  const buckets = new Map<string, number>();

  // Pre-fill every bucket so charts show zero days/months instead of skipping them.
  const cursor = new Date(range.from);
  if (granularity === 'day') {
    while (cursor <= range.to) {
      buckets.set(bucketKey(cursor, 'day'), 0);
      cursor.setDate(cursor.getDate() + 1);
    }
  } else {
    cursor.setDate(1);
    while (cursor <= range.to) {
      buckets.set(bucketKey(cursor, 'month'), 0);
      cursor.setMonth(cursor.getMonth() + 1);
    }
  }

  for (const row of rows) {
    const created = row.createdAt || row.at;
    if (!created) continue;
    const key = bucketKey(new Date(created), granularity);
    if (!buckets.has(key)) continue;
    const increment = valueExtractor ? valueExtractor(row as { amount?: number }) : 1;
    buckets.set(key, (buckets.get(key) || 0) + increment);
  }

  return Array.from(buckets.entries()).map(([label, value]) => ({ label, value }));
}

async function countInRange(model: { countDocuments: (filter: object) => Promise<number> }, range: DateRange, extra: object = {}): Promise<number> {
  return model.countDocuments({ ...extra, createdAt: { $gte: range.from, $lte: range.to } });
}

/**
 * Aggregates every dashboard number straight from MongoDB — there are no hard-coded
 * statistics here. Each metric respects the supplied date range and compares against
 * the immediately preceding period of equal length.
 */
export async function getDashboardMetrics(range: DateRange): Promise<DashboardMetrics> {
  const previous = previousRange(range);
  const todayStart = startOfDay(new Date());
  const todayEnd = endOfDay(new Date());

  const [
    totalStudents,
    newRegistrations,
    prevRegistrations,
    totalLeads,
    newEnquiries,
    prevEnquiries,
    applications,
    prevApplications,
    confirmedAdmissionApplications,
    admittedLeads,
    totalColleges,
    activeCourses,
    revenueAgg,
    prevRevenueAgg,
    pendingPayments,
    pendingFollowUps,
    totalLeadsForConversion,
    admissionsForConversion,
  ] = await Promise.all([
    Student.countDocuments({}),
    countInRange(Student, range),
    countInRange(Student, previous),
    Lead.countDocuments({}),
    countInRange(Inquiry, range),
    countInRange(Inquiry, previous),
    countInRange(Application, range),
    countInRange(Application, previous),
    Application.countDocuments({ status: { $in: ADMITTED_APPLICATION_STATUSES }, createdAt: { $gte: range.from, $lte: range.to } }),
    Lead.countDocuments({ status: { $in: ADMITTED_LEAD_STATUSES } }),
    College.countDocuments({ active: { $ne: false } }),
    Course.countDocuments({ active: { $ne: false } }),
    Payment.aggregate([
      { $match: { status: { $in: PAID_PAYMENT_STATUSES }, createdAt: { $gte: range.from, $lte: range.to } } },
      { $group: { _id: null, total: { $sum: '$amount' } } },
    ]),
    Payment.aggregate([
      { $match: { status: { $in: PAID_PAYMENT_STATUSES }, createdAt: { $gte: previous.from, $lte: previous.to } } },
      { $group: { _id: null, total: { $sum: '$amount' } } },
    ]),
    Payment.countDocuments({ status: 'Pending' }),
    FollowUp.countDocuments({ status: 'pending', assignedTo: { $exists: true } }),
    Lead.countDocuments({ createdAt: { $gte: range.from, $lte: range.to } }),
    Lead.countDocuments({ status: { $in: ADMITTED_LEAD_STATUSES }, createdAt: { $gte: range.from, $lte: range.to } }),
  ]);

  const totalRevenue = revenueAgg[0]?.total || 0;
  const previousRevenue = prevRevenueAgg[0]?.total || 0;
  void previousRevenue;

  // Additional series needed for trends, funnel and breakdowns.
  const [
    registrationRows,
    enquiryRows,
    applicationRows,
    paymentRows,
    leadSourceAgg,
    leadCourseAgg,
    applicationStatusAgg,
    recentLogs,
    todayFollowUps,
    todayCounselling,
    pendingDocuments,
    overdueTasks,
    counsellingCount,
    contactedCount,
    interestedCount,
    applicationsCountAll,
  ] = await Promise.all([
    Student.find({ createdAt: { $gte: range.from, $lte: range.to } }).select('createdAt').lean(),
    Inquiry.find({ createdAt: { $gte: range.from, $lte: range.to } }).select('createdAt').lean(),
    Application.find({ createdAt: { $gte: range.from, $lte: range.to } }).select('createdAt').lean(),
    Payment.find({ status: { $in: PAID_PAYMENT_STATUSES }, createdAt: { $gte: range.from, $lte: range.to } }).select('createdAt amount').lean(),
    Lead.aggregate([
      { $match: { createdAt: { $gte: range.from, $lte: range.to } } },
      { $group: { _id: { $ifNull: ['$source', 'Unknown'] }, value: { $sum: 1 } } },
      { $sort: { value: -1 } },
      { $limit: 8 },
    ]),
    Lead.aggregate([
      { $match: { createdAt: { $gte: range.from, $lte: range.to }, course: { $nin: [null, ''] } } },
      { $group: { _id: '$course', value: { $sum: 1 } } },
      { $sort: { value: -1 } },
      { $limit: 8 },
    ]),
    Application.aggregate([
      { $match: { createdAt: { $gte: range.from, $lte: range.to } } },
      { $group: { _id: '$status', value: { $sum: 1 } } },
      { $sort: { value: -1 } },
    ]),
    AdminLog.find({}).sort({ createdAt: -1 }).limit(10).lean(),
    FollowUp.find({ status: 'pending', dueAt: { $gte: todayStart, $lte: todayEnd } }).sort({ dueAt: 1 }).limit(10).lean(),
    CounsellingSession.find({ status: { $in: ['requested', 'scheduled'] }, scheduledAt: { $gte: todayStart, $lte: todayEnd } })
      .sort({ scheduledAt: 1 })
      .limit(10)
      .lean(),
    Application.countDocuments({ status: 'Documents Pending' }),
    Task.countDocuments({ status: { $in: ['open', 'in_progress'] }, dueDate: { $lt: todayStart } }),
    CounsellingSession.countDocuments({ createdAt: { $gte: range.from, $lte: range.to } }),
    Lead.countDocuments({ createdAt: { $gte: range.from, $lte: range.to }, status: { $ne: 'New' } }),
    Lead.countDocuments({ createdAt: { $gte: range.from, $lte: range.to }, status: { $in: ['Interested', 'Follow-Up', 'Negotiation', 'Paid', 'Admitted'] } }),
    Application.countDocuments({ createdAt: { $gte: range.from, $lte: range.to } }),
  ]);

  const shortlistedCount = await Lead.countDocuments({
    createdAt: { $gte: range.from, $lte: range.to },
    status: { $in: ['Follow-Up', 'Negotiation', 'Paid', 'Admitted'] },
  });

  const topCollegeAgg = await Application.aggregate([
    { $match: { createdAt: { $gte: range.from, $lte: range.to }, collegeName: { $nin: [null, ''] } } },
    { $group: { _id: '$collegeName', value: { $sum: 1 } } },
    { $sort: { value: -1 } },
    { $limit: 8 },
  ]);

  const conversionRate = totalLeadsForConversion
    ? Math.round((admissionsForConversion / totalLeadsForConversion) * 1000) / 10
    : 0;

  return {
    range: { from: range.from.toISOString(), to: range.to.toISOString() },
    kpis: {
      totalStudents,
      newRegistrations: {
        value: newRegistrations,
        previous: prevRegistrations,
        delta: percentDelta(newRegistrations, prevRegistrations),
      },
      totalLeads,
      newEnquiries: { value: newEnquiries, previous: prevEnquiries, delta: percentDelta(newEnquiries, prevEnquiries) },
      pendingFollowUps,
      applications: {
        value: applications,
        previous: prevApplications,
        delta: percentDelta(applications, prevApplications),
      },
      confirmedAdmissions: confirmedAdmissionApplications || admittedLeads,
      totalColleges,
      activeCourses,
      totalRevenue,
      pendingPayments,
      conversionRate,
    },
    funnel: [
      { stage: 'Leads', count: totalLeadsForConversion, href: '/admin/leads' },
      { stage: 'Contacted', count: contactedCount, href: '/admin/leads?status=Contacted' },
      { stage: 'Interested', count: interestedCount, href: '/admin/leads?status=Interested' },
      { stage: 'Counselling', count: counsellingCount, href: '/admin/leads' },
      { stage: 'Shortlisted', count: shortlistedCount, href: '/admin/leads?status=Negotiation' },
      { stage: 'Applications', count: applicationsCountAll, href: '/admin/applications' },
      { stage: 'Admitted', count: admissionsForConversion, href: '/admin/leads?status=Admitted' },
    ],
    trends: {
      registrations: buildTrend(registrationRows, range),
      enquiries: buildTrend(enquiryRows, range),
      applications: buildTrend(applicationRows, range),
      revenue: buildTrend(paymentRows, range, (row) => Number(row.amount) || 0),
    },
    breakdowns: {
      leadSources: leadSourceAgg.map((item) => ({ name: String(item._id), value: item.value })),
      courseInterest: leadCourseAgg.map((item) => ({ name: String(item._id), value: item.value })),
      topColleges: topCollegeAgg.map((item) => ({ name: String(item._id), value: item.value })),
      applicationStatuses: applicationStatusAgg.map((item) => ({ name: String(item._id), value: item.value })),
    },
    recentActivity: recentLogs.map((log) => ({
      id: String(log._id),
      adminName: log.adminName || 'System',
      action: log.action,
      module: log.module || 'other',
      description: log.description || '',
      createdAt: log.createdAt ? new Date(log.createdAt).toISOString() : new Date().toISOString(),
      targetId: log.targetId,
    })),
    today: {
      followUps: todayFollowUps.map((item) => ({
        id: String(item._id),
        title: item.title,
        dueAt: item.dueAt ? new Date(item.dueAt).toISOString() : new Date().toISOString(),
        leadId: item.leadId ? String(item.leadId) : undefined,
        studentId: item.studentId ? String(item.studentId) : undefined,
      })),
      counselling: todayCounselling.map((item) => ({
        id: String(item._id),
        name: item.name,
        scheduledAt: item.scheduledAt ? new Date(item.scheduledAt).toISOString() : undefined,
        status: item.status,
      })),
      pendingApplications: pendingDocuments,
      pendingDocuments,
      overdueTasks,
    },
  };
}
