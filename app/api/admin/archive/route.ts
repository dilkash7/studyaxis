import { NextRequest, NextResponse } from 'next/server';
import { connectDB } from '@/lib/mongodb';
import { requireAdminApi } from '@/lib/adminGuard';
import Student from '@/models/Student';
import Lead from '@/models/Lead';
import Application from '@/models/Application';
import College from '@/models/College';
import Course from '@/models/Course';
import Campus from '@/models/Campus';

export const dynamic = 'force-dynamic';

// GET /api/admin/archive — inactive/archived records across modules, grouped for recovery.
export async function GET(req: NextRequest) {
  try {
    const guard = await requireAdminApi(req, { permission: 'archive', action: 'view' });
    if (!guard.ok) return guard.response;

    await connectDB();

    const [inactiveStudents, lostLeads, closedApplications, inactiveColleges, inactiveCourses, inactiveCampuses] =
      await Promise.all([
        Student.find({ accountStatus: { $in: ['Suspended', 'Locked', 'Deactivated'] } })
          .select('fullName email phone accountStatus updatedAt assignedCounsellorName')
          .sort({ updatedAt: -1 })
          .limit(200)
          .lean(),
        Lead.find({ status: 'Lost' })
          .select('name phone email course college status assignedToName updatedAt')
          .sort({ updatedAt: -1 })
          .limit(200)
          .lean(),
        Application.find({ status: { $in: ['Rejected', 'Cancelled'] } })
          .select('studentName applicationNumber collegeName course status updatedAt')
          .sort({ updatedAt: -1 })
          .limit(200)
          .lean(),
        College.find({ active: false })
          .select('name city state active updatedAt')
          .sort({ updatedAt: -1 })
          .limit(200)
          .lean(),
        Course.find({ active: false })
          .select('name collegeName active updatedAt')
          .sort({ updatedAt: -1 })
          .limit(200)
          .lean(),
        Campus.find({ active: false })
          .select('name collegeName active updatedAt')
          .sort({ updatedAt: -1 })
          .limit(200)
          .lean(),
      ]);

    const section = (items: any[], map: (i: any) => any) => items.map(map);

    return NextResponse.json({
      success: true,
      sections: {
        students: section(inactiveStudents as any[], (s) => ({
          id: String(s._id),
          title: s.fullName,
          subtitle: `${s.email || s.phone || ''} · ${s.accountStatus}`,
          status: s.accountStatus,
          updatedAt: s.updatedAt,
          restore: { type: 'student', status: 'Active' },
        })),
        leads: section(lostLeads as any[], (l) => ({
          id: String(l._id),
          title: l.name,
          subtitle: `${l.phone} · ${l.course || ''} ${l.college || ''}`.trim(),
          status: l.status,
          updatedAt: l.updatedAt,
          restore: { type: 'lead', status: 'New' },
        })),
        applications: section(closedApplications as any[], (a) => ({
          id: String(a._id),
          title: `${a.studentName} — ${a.applicationNumber}`,
          subtitle: `${a.collegeName || ''} · ${a.course || ''}`.trim(),
          status: a.status,
          updatedAt: a.updatedAt,
          restore: { type: 'application', status: 'Submitted' },
        })),
        colleges: section(inactiveColleges as any[], (c) => ({
          id: String(c._id),
          title: c.name,
          subtitle: `${c.city || ''}, ${c.state || ''}`.replace(/^, |, $/g, ''),
          status: 'Inactive',
          updatedAt: c.updatedAt,
          restore: { type: 'college', active: true },
        })),
        courses: section(inactiveCourses as any[], (c) => ({
          id: String(c._id),
          title: c.name,
          subtitle: c.collegeName || '',
          status: 'Inactive',
          updatedAt: c.updatedAt,
          restore: { type: 'course', active: true },
        })),
        campuses: section(inactiveCampuses as any[], (c) => ({
          id: String(c._id),
          title: c.name,
          subtitle: c.collegeName || '',
          status: 'Inactive',
          updatedAt: c.updatedAt,
          restore: { type: 'campus', active: true },
        })),
      },
    });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Server error';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
