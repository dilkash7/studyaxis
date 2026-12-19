import Lead from '@/models/Lead';
import Inquiry from '@/models/Inquiry';
import Student from '@/models/Student';
import Application from '@/models/Application';
import Payment from '@/models/Payment';
import FollowUp from '@/models/FollowUp';
import CounsellingSession from '@/models/CounsellingSession';
import Task from '@/models/Task';
import Admin from '@/models/Admin';
import { buildTrend, type BreakdownItem, type DateRange, type TrendPoint } from '@/lib/dashboardMetrics';

const PAID = ['Completed', 'Paid'];
const ADMITTED_APP = ['Accepted', 'Fee Paid', 'Enrolled'];

function inRange(range: DateRange) {
  return { createdAt: { $gte: range.from, $lte: range.to } };
}

async function groupCount(model: any, field: string, range: DateRange, extra: object = {}, limit = 10): Promise<BreakdownItem[]> {
  const rows = await model.aggregate([
    { $match: { ...inRange(range), ...extra, [field]: { $nin: [null, ''] } } },
    { $group: { _id: `$${field}`, value: { $sum: 1 } } },
    { $sort: { value: -1 } },
    { $limit: limit },
  ]);
  return rows.map((r: any) => ({ name: String(r._id), value: r.value }));
}

async function sumField(model: any, field: string, range: DateRange, match: object = {}): Promise<number> {
  const rows = await model.aggregate([
    { $match: { ...inRange(range), ...match } },
    { $group: { _id: null, total: { $sum: `$${field}` } } },
  ]);
  return rows[0]?.total || 0;
}

export interface AdminAnalytics {
  range: { from: string; to: string };
  overview: {
    registrations: number;
    enquiries: number;
    applications: number;
    admissions: number;
    conversionRate: number;
    revenue: number;
  };
  students: {
    trend: TrendPoint[];
    byCity: BreakdownItem[];
    byCourseInterest: BreakdownItem[];
    byEntranceExam: BreakdownItem[];
    byAccountStatus: BreakdownItem[];
  };
  enquiries: {
    trend: TrendPoint[];
    bySource: BreakdownItem[];
    byStatus: BreakdownItem[];
    byCourse: BreakdownItem[];
  };
  applications: {
    trend: TrendPoint[];
    byStatus: BreakdownItem[];
    byCollege: BreakdownItem[];
    byCourse: BreakdownItem[];
    completionRate: number;
  };
  admissions: {
    trend: TrendPoint[];
    byCollege: BreakdownItem[];
    byCourse: BreakdownItem[];
    total: number;
  };
  colleges: Array<BreakdownItem & { admitted: number }>;
  courseDemand: BreakdownItem[];
  counsellors: Array<{
    id: string;
    name: string;
    role: string;
    leads: number;
    followUpsDone: number;
    followUpsPending: number;
    counselling: number;
    tasksOpen: number;
  }>;
  financial: {
    collected: number;
    pendingAmount: number;
    refunded: number;
    failedCount: number;
    monthlyRevenue: TrendPoint[];
    byMethod: BreakdownItem[];
    byType: BreakdownItem[];
  };
}

export async function getAdminAnalytics(range: DateRange): Promise<AdminAnalytics> {
  const match = inRange(range);

  const [
    registrations,
    enquiries,
    applications,
    studentRows,
    enquiryRows,
    applicationRows,
    admittedAppRows,
    studentByCity,
    studentByCourse,
    studentByExam,
    studentByStatus,
    enquiryBySource,
    enquiryByStatus,
    enquiryByCourse,
    appByStatus,
    appByCollege,
    appByCourse,
    admittedByCollege,
    admittedByCourse,
    collegePerf,
    courseDemandLeads,
    courseDemandApps,
    courseDemandInq,
    admins,
    collected,
    pendingAmount,
    refunded,
    failedCount,
    paymentByMethod,
    paymentByType,
    monthlyRevenueRows,
  ] = await Promise.all([
    Student.countDocuments(match),
    Inquiry.countDocuments(match),
    Application.countDocuments(match),
    Student.find(match).select('createdAt').lean(),
    Inquiry.find(match).select('createdAt').lean(),
    Application.find(match).select('createdAt').lean(),
    Application.find({ ...match, status: { $in: ADMITTED_APP } }).select('createdAt').lean(),
    groupCount(Student, 'address.city', range),
    groupCount(Student, 'preferences.preferredCourse', range),
    groupCount(Student, 'academicProfile.entranceExamName', range),
    Student.aggregate([
      { $group: { _id: '$accountStatus', value: { $sum: 1 } } },
      { $sort: { value: -1 } },
    ]),
    groupCount(Inquiry, 'source', range),
    groupCount(Inquiry, 'status', range),
    groupCount(Inquiry, 'course', range),
    groupCount(Application, 'status', range),
    groupCount(Application, 'collegeName', range),
    groupCount(Application, 'course', range),
    groupCount(Application, 'collegeName', range, { status: { $in: ADMITTED_APP } }),
    groupCount(Application, 'course', range, { status: { $in: ADMITTED_APP } }),
    Application.aggregate([
      { $match: match },
      { $group: { _id: '$collegeName', applications: { $sum: 1 }, admitted: { $sum: { $cond: [{ $in: ['$status', ADMITTED_APP] }, 1, 0] } } } },
      { $sort: { applications: -1 } },
      { $limit: 10 },
    ]),
    groupCount(Lead, 'course', range),
    groupCount(Application, 'course', range),
    groupCount(Inquiry, 'course', range),
    Admin.find({ role: { $in: ['counsellor', 'admin'] }, isActive: { $ne: false } })
      .select('_id name role')
      .lean(),
    sumField(Payment, 'amount', range, { status: { $in: PAID } }),
    sumField(Payment, 'amount', range, { status: 'Pending' }),
    sumField(Payment, 'amount', range, { status: 'Refunded' }),
    Payment.countDocuments({ ...match, status: 'Failed' }),
    groupCount(Payment, 'method', range, { status: { $in: PAID } }),
    groupCount(Payment, 'type', range, { status: { $in: PAID } }),
    Payment.aggregate([
      { $match: { ...match, status: { $in: PAID } } },
      {
        $group: {
          _id: { $dateToString: { format: '%Y-%m', date: '$createdAt' } },
          total: { $sum: '$amount' },
        },
      },
      { $sort: { _id: 1 } },
    ]),
  ]);

  // Counsellor workload
  const counsellorIds = admins.map((a: any) => a._id);
  const [leadCounts, fuDone, fuPending, counsellingCounts, taskOpen] = counsellorIds.length
    ? await Promise.all([
        Lead.aggregate([
          { $match: { assignedTo: { $in: counsellorIds } } },
          { $group: { _id: '$assignedTo', value: { $sum: 1 } } },
        ]),
        FollowUp.aggregate([
          { $match: { assignedTo: { $in: counsellorIds }, status: 'completed' } },
          { $group: { _id: '$assignedTo', value: { $sum: 1 } } },
        ]),
        FollowUp.aggregate([
          { $match: { assignedTo: { $in: counsellorIds }, status: 'pending' } },
          { $group: { _id: '$assignedTo', value: { $sum: 1 } } },
        ]),
        CounsellingSession.aggregate([
          { $match: { counsellorId: { $in: counsellorIds } } },
          { $group: { _id: '$counsellorId', value: { $sum: 1 } } },
        ]),
        Task.aggregate([
          { $match: { assignedTo: { $in: counsellorIds }, status: { $in: ['open', 'in_progress'] } } },
          { $group: { _id: '$assignedTo', value: { $sum: 1 } } },
        ]),
      ])
    : [[], [], [], [], []];

  const countBy = (rows: any[]) =>
    new Map(rows.map((r: any) => [String(r._id), r.value || r.total || 0]));
  const leadMap = countBy(leadCounts);
  const fuDoneMap = countBy(fuDone);
  const fuPendingMap = countBy(fuPending);
  const counsellingMap = countBy(counsellingCounts);
  const taskMap = countBy(taskOpen);

  // Merge course demand across sources
  const demandMap = new Map<string, number>();
  for (const source of [courseDemandLeads, courseDemandApps, courseDemandInq]) {
    for (const item of source) demandMap.set(item.name, (demandMap.get(item.name) || 0) + item.value);
  }
  const courseDemand = Array.from(demandMap.entries())
    .map(([name, value]) => ({ name, value }))
    .sort((a, b) => b.value - a.value)
    .slice(0, 12);

  const leadsTotal = await Lead.countDocuments(match);
  const conversionRate = leadsTotal ? Math.round((admittedAppRows.length / leadsTotal) * 1000) / 10 : 0;

  return {
    range: { from: range.from.toISOString(), to: range.to.toISOString() },
    overview: {
      registrations,
      enquiries,
      applications,
      admissions: admittedAppRows.length,
      conversionRate,
      revenue: collected,
    },
    students: {
      trend: buildTrend(studentRows, range),
      byCity: studentByCity,
      byCourseInterest: studentByCourse,
      byEntranceExam: studentByExam,
      byAccountStatus: studentByStatus.map((r: any) => ({ name: String(r._id || 'Unknown'), value: r.value })),
    },
    enquiries: {
      trend: buildTrend(enquiryRows, range),
      bySource: enquiryBySource,
      byStatus: enquiryByStatus,
      byCourse: enquiryByCourse,
    },
    applications: {
      trend: buildTrend(applicationRows, range),
      byStatus: appByStatus,
      byCollege: appByCollege,
      byCourse: appByCourse,
      completionRate: applications
        ? Math.round(
            (appByStatus
              .filter((s) => ['Accepted', 'Fee Paid', 'Enrolled'].includes(s.name))
              .reduce((sum, s) => sum + s.value, 0) /
              applications) *
              1000
          ) / 10
        : 0,
    },
    admissions: {
      trend: buildTrend(admittedAppRows, range),
      byCollege: admittedByCollege,
      byCourse: admittedByCourse,
      total: admittedAppRows.length,
    },
    colleges: collegePerf.map((r: any) => ({
      name: String(r._id || 'Unknown'),
      value: r.applications,
      admitted: r.admitted,
    })) as Array<BreakdownItem & { admitted: number }>,
    courseDemand,
    counsellors: admins.map((a: any) => ({
      id: String(a._id),
      name: a.name,
      role: a.role,
      leads: leadMap.get(String(a._id)) || 0,
      followUpsDone: fuDoneMap.get(String(a._id)) || 0,
      followUpsPending: fuPendingMap.get(String(a._id)) || 0,
      counselling: counsellingMap.get(String(a._id)) || 0,
      tasksOpen: taskMap.get(String(a._id)) || 0,
    })),
    financial: {
      collected,
      pendingAmount,
      refunded,
      failedCount,
      monthlyRevenue: monthlyRevenueRows.map((r: any) => ({
        label: r._id,
        value: r.total,
      })),
      byMethod: paymentByMethod,
      byType: paymentByType,
    },
  };
}
