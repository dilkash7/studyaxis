import { NextRequest, NextResponse } from 'next/server';
import { connectDB } from '@/lib/mongodb';
import CollegeDetail from '@/models/CollegeDetail';
import College from '@/models/College';
import Settings from '@/models/Settings';
import { requireAdmin } from '@/lib/adminAuth';
import mongoose from 'mongoose';

const DEFAULT_SECTION_ORDER = [
  'courses',
  'about',
  'admission',
  'campus',
  'gallery',
  'brochures',
  'location',
  'faq',
  'relatedColleges',
];

function clampInitialCoursesCount(val: unknown): number {
  if (val === null || val === undefined || val === '') return 5;
  const num = Number(val);
  if (!Number.isFinite(num)) return 5;
  return Math.min(8, Math.max(1, Math.round(num)));
}

const DEFAULT_VISIBILITY = {
  hero: true,
  quickInfo: true,
  about: true,
  courses: true,
  admission: true,
  campus: true,
  gallery: true,
  brochures: true,
  location: true,
  faq: true,
  relatedColleges: true,
};

async function resolveCollegeId(id: string) {
  if (mongoose.Types.ObjectId.isValid(id)) {
    return id;
  }
  // If not valid ObjectId, find by slug
  const col = await College.findOne({
    $or: [
      { slug: id },
      { slug: { $regex: new RegExp(`^${id}`, 'i') } },
      { slug: { $regex: new RegExp(id.replace(/-(mangalore|bangalore|karnataka)$/i, ''), 'i') } },
    ],
  }).select('_id').lean();
  return col ? ((col._id as unknown) as mongoose.Types.ObjectId).toString() : null;
}

// GET: Fetch college detail by collegeId or slug
export async function GET(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    await connectDB();
    const { id } = await params;
    const resolvedId = await resolveCollegeId(id);

    // Fetch global template defaults
    const templateDoc = await Settings.findOne({ key: 'college_detail_template' }).lean();
    const globalTemplate = templateDoc?.value || {};

    if (!resolvedId) {
      return NextResponse.json({
        sections: [],
        faqs: [],
        sectionVisibility: globalTemplate.sectionVisibility || DEFAULT_VISIBILITY,
        sectionOrder: globalTemplate.sectionOrder || DEFAULT_SECTION_ORDER,
        sectionHeadings: globalTemplate.sectionHeadings || {},
        initialCoursesCount: clampInitialCoursesCount(globalTemplate.initialCoursesCount),
      });
    }

    const detail = await CollegeDetail.findOne({ collegeId: resolvedId }).lean();
    if (!detail) {
      return NextResponse.json({
        collegeId: resolvedId,
        sections: [],
        faqs: [],
        sectionVisibility: globalTemplate.sectionVisibility || DEFAULT_VISIBILITY,
        sectionOrder: globalTemplate.sectionOrder || DEFAULT_SECTION_ORDER,
        sectionHeadings: globalTemplate.sectionHeadings || {},
        initialCoursesCount: clampInitialCoursesCount(globalTemplate.initialCoursesCount),
        admissionSteps: globalTemplate.defaultAdmissionSteps || [],
        facilities: globalTemplate.defaultFacilities || [],
      });
    }

    // Ensure sectionOrder has fallback if missing in stored document
    const result = {
      ...detail,
      sectionOrder:
        Array.isArray(detail.sectionOrder) && detail.sectionOrder.length > 0
          ? detail.sectionOrder
          : globalTemplate.sectionOrder || DEFAULT_SECTION_ORDER,
      initialCoursesCount: clampInitialCoursesCount(
        detail.initialCoursesCount ?? globalTemplate.initialCoursesCount
      ),
    };

    return NextResponse.json(result);
  } catch (err: unknown) {
    const errorMsg = err instanceof Error ? err.message : 'Internal Server Error';
    console.error('CollegeDetail GET error:', err);
    return NextResponse.json({ error: errorMsg }, { status: 500 });
  }
}

// PUT: Update/create college detail (Admin authentication required)
export async function PUT(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    await connectDB();
    const { id } = await params;
    const resolvedId = await resolveCollegeId(id);
    if (!resolvedId) {
      return NextResponse.json({ error: 'College not found' }, { status: 404 });
    }

    const authorization = await requireAdmin(req, {
      collegeId: resolvedId,
      permission: 'colleges',
    });
    if (!authorization.authorized) {
      return NextResponse.json(
        { error: authorization.error },
        { status: authorization.status }
      );
    }

    const body = await req.json();

    const updateData: Record<string, unknown> = {
      collegeId: resolvedId,
    };
    if (body.collegeName !== undefined) updateData.collegeName = body.collegeName;
    if (body.sectionVisibility !== undefined) updateData.sectionVisibility = body.sectionVisibility;
    if (body.sectionOrder !== undefined) updateData.sectionOrder = body.sectionOrder;
    if (body.initialCoursesCount !== undefined) {
      updateData.initialCoursesCount = clampInitialCoursesCount(body.initialCoursesCount);
    }
    if (body.heroConfig !== undefined) updateData.heroConfig = body.heroConfig;
    if (body.sectionHeadings !== undefined) updateData.sectionHeadings = body.sectionHeadings;
    if (body.admissionSteps !== undefined) updateData.admissionSteps = body.admissionSteps;
    if (body.facilities !== undefined) updateData.facilities = body.facilities;
    if (body.locationDetails !== undefined) updateData.locationDetails = body.locationDetails;
    if (body.highlights !== undefined) updateData.highlights = body.highlights;
    if (body.sections !== undefined) updateData.sections = body.sections;
    if (body.faqs !== undefined) updateData.faqs = body.faqs;
    if (body.relatedCollegeIds !== undefined) updateData.relatedCollegeIds = body.relatedCollegeIds;
    if (body.admissionStatus !== undefined) updateData.admissionStatus = body.admissionStatus;
    if (body.source !== undefined) updateData.source = body.source;

    const detail = await CollegeDetail.findOneAndUpdate(
      { collegeId: resolvedId },
      { $set: updateData },
      { upsert: true, new: true, runValidators: true }
    );

    return NextResponse.json({ success: true, data: detail });
  } catch (err: unknown) {
    const errorMsg = err instanceof Error ? err.message : 'Internal Server Error';
    console.error('CollegeDetail PUT error:', err);
    return NextResponse.json({ error: errorMsg }, { status: 500 });
  }
}
