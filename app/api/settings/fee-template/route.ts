import { NextRequest, NextResponse } from 'next/server';
import { connectDB } from '@/lib/mongodb';
import Settings from '@/models/Settings';
import { getDefaultFeeTemplates, type FeeTemplate } from '@/lib/feeTemplates';
import { requireAdminApi } from '@/lib/adminGuard';

type Assignment = {
  templateId: string;
  collegeId?: string;
  department?: string;
  courseId?: string;
  enabled?: boolean;
};

export async function GET(req: NextRequest) {
  try {
    const guard = await requireAdminApi(req, { permission: 'fees', action: 'view' });
    if (!guard.ok) return guard.response;

    await connectDB();
    const value = (await Settings.findOne({ key: 'feeTemplates' }).lean())?.value as
      | FeeTemplate[]
      | { templates?: FeeTemplate[]; assignments?: Assignment[] }
      | undefined;
    const templates = Array.isArray(value) ? value : value?.templates;
    const assignments = Array.isArray(value) ? [] : value?.assignments || [];
    const available = templates?.length ? templates : getDefaultFeeTemplates();
    const params = req.nextUrl.searchParams;
    const courseId = params.get('courseId') || '';
    const collegeId = params.get('collegeId') || '';
    const department = (params.get('department') || '').trim().toLowerCase();
    const match = assignments.find(item => item.enabled !== false && item.courseId === courseId)
      || assignments.find(item => item.enabled !== false && item.collegeId === collegeId && item.department?.trim().toLowerCase() === department && department)
      || assignments.find(item => item.enabled !== false && item.collegeId === collegeId && !item.department && !item.courseId)
      || assignments.find(item => item.enabled !== false && !item.collegeId && !item.department && !item.courseId);
    const selected = available.find(item => item.enabled !== false && item.id === match?.templateId)
      || available.find(item => item.enabled !== false && item.isDefault)
      || available.find(item => item.enabled !== false)
      || getDefaultFeeTemplates()[0];
    return NextResponse.json(selected);
  } catch {
    return NextResponse.json(getDefaultFeeTemplates()[0]);
  }
}
