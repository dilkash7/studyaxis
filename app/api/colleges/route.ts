import { NextRequest, NextResponse } from 'next/server';
import mongoose from 'mongoose';
import { connectDB } from '@/lib/mongodb';
import College from '@/models/College';
import Course from '@/models/Course';
import { logAdminAction } from '@/lib/adminLog';
import { generateSlug, generateSEO } from '@/lib/courseClassifier';
import { cleanObjectId } from '@/lib/objectId';
import { normalizeCourseTags } from '@/lib/courseTags';
import { requireAdminToken } from '@/lib/adminGuard';

function escapeRegex(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

export async function GET(req: NextRequest) {
  try {
    await connectDB();
    const { searchParams } = new URL(req.url);
    const type = searchParams.get('type');
    const city = searchParams.get('city');
    const country = searchParams.get('country');
    const course = searchParams.get('course');
    const featured = searchParams.get('featured');
    const all = searchParams.get('all') === 'true';
    const limitParam = searchParams.get('limit');
    const rawPage = Number.parseInt(searchParams.get('page') || '1', 10);
    const rawLimit = Number.parseInt(limitParam || '50', 10);
    const page = Number.isFinite(rawPage) && rawPage >= 1 ? rawPage : 1;
    const limit = Number.isFinite(rawLimit) && rawLimit >= 1 ? rawLimit : 50;

    const filter: Record<string, unknown> = {};
    const ids = searchParams.get('ids');
    if (ids !== null && ids.trim() !== '') {
      const validIds = ids
        .split(',')
        .map((s) => s.trim())
        .filter((s) => s.length > 0 && mongoose.Types.ObjectId.isValid(s));
      filter._id = { $in: validIds };
    }
    if (type) filter.type = type;
    if (city) filter.city = { $regex: escapeRegex(city), $options: 'i' };
    if (country) filter.country = { $regex: escapeRegex(country), $options: 'i' };
    if (featured === 'true') {
      filter.featured = true;
    } else if (featured === 'false') {
      filter.featured = false;
    }

    // Filter by course/stream through Course collection and College.courses field
    if (course) {
      const safeCourse = escapeRegex(course);
      const matchingCourses = await Course.find({
        active: true,
        $or: [
          { name: { $regex: safeCourse, $options: 'i' } },
          { specialization: { $regex: safeCourse, $options: 'i' } },
          { degreeType: { $regex: safeCourse, $options: 'i' } },
          { mainCategory: { $regex: safeCourse, $options: 'i' } },
        ],
      })
        .select('collegeId')
        .lean();

      const collegeIdsFromCourse = matchingCourses
        .map((c) => c.collegeId?.toString())
        .filter(Boolean);

      filter.$or = [
        { _id: { $in: collegeIdsFromCourse } },
        { courses: { $regex: safeCourse, $options: 'i' } },
      ];
    }

    // Strict Publish/Draft visibility system
    if (!all) {
      filter.active = true;
    }

    const paginate = searchParams.get('paginate') === 'true';
    const total = paginate ? await College.countDocuments(filter) : 0;
    const sort: Record<string, 1 | -1> =
      featured === 'true'
        ? { featuredOrder: 1, createdAt: -1 }
        : { featured: -1, createdAt: -1 };
    const shouldApplyLimit = !(all && !paginate && limitParam === null);
    const baseQuery = College.find(filter).sort(sort);
    const colleges = await (shouldApplyLimit
      ? baseQuery.skip((page - 1) * limit).limit(limit)
      : baseQuery
    ).lean();

    const derivedByCollege = new Map<string, string[]>();
    if (colleges.length > 0) {
      const collegeIds = colleges
        .map((college) => (college as { _id?: unknown })._id)
        .filter((id) => id !== undefined && id !== null);

      if (collegeIds.length > 0) {
        const courses = await Course.find({
          collegeId: { $in: collegeIds },
          active: true,
        })
          .select('collegeId name degreeType mainCategory featured displayOrder')
          .sort({ featured: -1, displayOrder: 1, name: 1 })
          .lean();

        const seenByCollege = new Map<string, Set<string>>();
        for (const courseDoc of courses) {
          const cid = courseDoc.collegeId ? String(courseDoc.collegeId) : '';
          if (!cid) continue;

          let tags = derivedByCollege.get(cid);
          let seen = seenByCollege.get(cid);
          if (!tags || !seen) {
            tags = [];
            seen = new Set<string>();
            derivedByCollege.set(cid, tags);
            seenByCollege.set(cid, seen);
          }

          const extracted = normalizeCourseTags(courseDoc as { name?: string; degreeType?: string });
          for (const tag of extracted) {
            const key = tag.toLowerCase();
            if (!seen.has(key)) {
              seen.add(key);
              tags.push(tag);
            }
          }
        }
      }
    }

    const enrichedColleges = colleges.map((college) => {
      const cid = (college as { _id?: unknown })._id ? String((college as { _id?: unknown })._id) : '';
      return {
        ...college,
        derivedCourses: derivedByCollege.get(cid) ?? [],
      };
    });

    if (paginate) {
      return NextResponse.json({
        data: enrichedColleges,
        total,
        page,
        limit,
        pages: Math.ceil(total / limit),
      });
    }
    return NextResponse.json(enrichedColleges);
  } catch (err) {
    console.error('Colleges GET error:', err instanceof Error ? err.message : 'Unknown error');
    return NextResponse.json({ error: 'Server error' }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const user = requireAdminToken(req);
    if (!user || user.role === 'student') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
    await connectDB();
    const rawBody = (await req.json()) as Record<string, unknown>;
    const body: Record<string, unknown> = { ...rawBody };

    delete body._id;
    delete body.__v;
    delete body.createdAt;
    delete body.updatedAt;
    delete body.derivedCourses;

    if ('locationId' in body) {
      const cleanedLoc = cleanObjectId(body.locationId);
      if (cleanedLoc) {
        body.locationId = cleanedLoc;
      } else {
        delete body.locationId;
      }
    }
    for (const refField of ['campuses', 'categories', 'media', 'brochures'] as const) {
      if (refField in body) {
        if (Array.isArray(body[refField])) {
          body[refField] = (body[refField] as unknown[])
            .map((v) => cleanObjectId(v))
            .filter((v): v is mongoose.Types.ObjectId => v !== null);
        } else {
          delete body[refField];
        }
      }
    }

    // Auto-generate slug + SEO
    if (!body.slug && typeof body.name === 'string' && body.name) {
      body.slug = generateSlug(body.name);
    }
    if (!body.metaTitle && typeof body.name === 'string' && body.name) {
      const seo = generateSEO(body.name);
      body.metaTitle = seo.metaTitle;
      body.metaDescription = seo.metaDescription;
    }

    const college = await College.create(body);
    const collegeName = typeof body.name === 'string' ? body.name : '';
    await logAdminAction({
      adminId: user.id,
      adminName: user.name,
      adminEmail: user.email,
      action: 'create',
      module: 'colleges',
      description: `Created college: ${collegeName}`,
      targetId: college._id,
      targetName: collegeName,
    });
    return NextResponse.json({ success: true, college });
  } catch (err) {
    console.error('Colleges POST error:', err instanceof Error ? err.message : 'Unknown error');
    return NextResponse.json({ error: 'Server error' }, { status: 500 });
  }
}
