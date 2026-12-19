import { NextRequest, NextResponse } from 'next/server';
import { connectDB } from '@/lib/mongodb';
import Fees from '@/models/Fees';
import Course from '@/models/Course';
import { logAdminAction } from '@/lib/adminLog';
import {
  calculateCourseFeeSummary,
  cleanFeeNumber,
  validateFeePayload,
} from '@/lib/feeCalculator';
import { CourseData, FeeData, YearFeeItem } from '@/lib/collegeTypes';
import { requireAdminToken } from '@/lib/adminGuard';

// Helper: clean empty ObjectId fields & normalize yearWiseFees
function cleanBody(body: Record<string, unknown>): Record<string, unknown> {
  const cleaned: Record<string, unknown> = { ...body };
  const objectIdFields = ['courseId', 'collegeId', 'campusId', 'admissionCategory'];
  for (const field of objectIdFields) {
    if (cleaned[field] === '' || cleaned[field] === null || cleaned[field] === undefined) {
      delete cleaned[field];
    }
  }

  if (Array.isArray(cleaned.yearWiseFees)) {
    cleaned.yearWiseFees = cleaned.yearWiseFees.map((item: unknown) => {
      const r = (item || {}) as Record<string, unknown>;
      const row: Record<string, unknown> = {
        label: typeof r.label === 'string' ? r.label : '',
        amount: r.amount !== undefined && r.amount !== null ? String(r.amount) : '',
      };
      if (r.tuitionFee !== undefined && r.tuitionFee !== '' && r.tuitionFee !== null) {
        row.tuitionFee = cleanFeeNumber(r.tuitionFee as string | number);
      }
      if (r.admissionFee !== undefined && r.admissionFee !== '' && r.admissionFee !== null) {
        row.admissionFee = cleanFeeNumber(r.admissionFee as string | number);
      }
      if (r.otherCharges !== undefined && r.otherCharges !== '' && r.otherCharges !== null) {
        row.otherCharges = cleanFeeNumber(r.otherCharges as string | number);
      }
      if (Array.isArray(r.customComponents)) {
        row.customComponents = r.customComponents.map((comp: unknown) => {
          const c = (comp || {}) as Record<string, unknown>;
          return {
            name: String(c.name || '').trim() || 'Custom Fee',
            amount: cleanFeeNumber(c.amount as string | number),
            visible: c.visible !== false,
          };
        });
      }
      return row;
    });
  }

  if (
    cleaned.manualTotalOverride !== undefined &&
    cleaned.manualTotalOverride !== '' &&
    cleaned.manualTotalOverride !== null
  ) {
    cleaned.manualTotalOverride = cleanFeeNumber(cleaned.manualTotalOverride as string | number);
  } else {
    cleaned.manualTotalOverride = null;
  }

  if (
    cleaned.durationYears !== undefined &&
    cleaned.durationYears !== '' &&
    cleaned.durationYears !== null
  ) {
    cleaned.durationYears = Number(cleaned.durationYears);
  } else {
    delete cleaned.durationYears;
  }

  if (cleaned.source && typeof cleaned.source === 'object') {
    const src = { ...(cleaned.source as Record<string, unknown>) };
    delete src._id;
    cleaned.source = src;
  }
  delete cleaned._id;
  delete cleaned.__v;
  delete cleaned.createdAt;
  delete cleaned.updatedAt;
  return cleaned;
}

export async function PUT(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const user = requireAdminToken(req);
    if (!user || user.role === 'student') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
    const { id } = await params;
    await connectDB();
    const body = (await req.json()) as Record<string, unknown>;

    const validationError = validateFeePayload(body);
    if (validationError) {
      return NextResponse.json({ error: validationError }, { status: 400 });
    }

    const cleaned = cleanBody(body);
    let resolvedCourseId = cleaned.courseId;
    if (!resolvedCourseId) {
      const existingFee = (await Fees.findById(id).select('courseId').lean()) as {
        courseId?: unknown;
      } | null;
      if (existingFee?.courseId) {
        resolvedCourseId = existingFee.courseId;
      }
    }
    const course = resolvedCourseId
      ? ((await Course.findById(resolvedCourseId).lean()) as Partial<CourseData> | null)
      : null;

    // Server-side recalculation (never blindly trust client-submitted totals)
    const summary = calculateCourseFeeSummary(cleaned as Partial<FeeData>, course);
    cleaned.calculatedTotalFee = summary.calculatedTotalFee;
    cleaned.totalFee = String(summary.finalCourseFee);
    cleaned.durationYears = summary.durationYears;

    if (Array.isArray(cleaned.yearWiseFees)) {
      cleaned.yearWiseFees = (cleaned.yearWiseFees as YearFeeItem[]).map((r, idx) => ({
        ...r,
        amount:
          summary.years[idx] !== undefined
            ? String(summary.years[idx].yearTotal)
            : r.amount,
      }));
    }

    const fees = await Fees.findByIdAndUpdate(id, cleaned, {
      returnDocument: 'after',
      runValidators: true,
    });
    if (!fees) return NextResponse.json({ error: 'Fee record not found' }, { status: 404 });
    await logAdminAction({
      adminId: user.id,
      adminName: user.name,
      action: 'update',
      module: 'fees',
      description: `Updated fee record`,
      targetId: id,
    });
    return NextResponse.json({ success: true, fees });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Server error';
    console.error('Fees PUT error:', message);
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const user = requireAdminToken(req);
    if (!user || user.role === 'student') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
    const { id } = await params;
    await connectDB();
    await Fees.findByIdAndDelete(id);
    await logAdminAction({
      adminId: user.id,
      adminName: user.name,
      action: 'delete',
      module: 'fees',
      description: `Deleted fee record`,
      targetId: id,
    });
    return NextResponse.json({ success: true });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Server error';
    console.error('Fees DELETE error:', message);
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
