import { NextRequest, NextResponse } from 'next/server';
import { connectDB } from '@/lib/mongodb';
import College from '@/models/College';
import Course from '@/models/Course';
import Fees from '@/models/Fees';
import CollegeBrochure from '@/models/CollegeBrochure';
import CollegeDetail from '@/models/CollegeDetail';
import mongoose from 'mongoose';

export async function GET(req: NextRequest) {
  try {
    await connectDB();
    const { searchParams } = new URL(req.url);
    const collegeSlug = searchParams.get('collegeSlug');
    const courseSlug = searchParams.get('courseSlug');

    if (!collegeSlug || !courseSlug) {
      return NextResponse.json({ error: 'Missing parameters: collegeSlug and courseSlug required' }, { status: 400 });
    }

    // Find college by slug or ObjectId
    const isCollegeObjectId = mongoose.Types.ObjectId.isValid(collegeSlug) && collegeSlug.length === 24;
    const collegeQuery = isCollegeObjectId
      ? { $or: [{ slug: collegeSlug }, { _id: collegeSlug }] }
      : { slug: collegeSlug };

    const college = await College.findOne({ ...collegeQuery, active: true }).lean();
    if (!college) {
      return NextResponse.json({ error: 'College not found' }, { status: 404 });
    }

    // Find course by slug or ObjectId within that college
    const isCourseObjectId = mongoose.Types.ObjectId.isValid(courseSlug) && courseSlug.length === 24;
    const courseQuery = isCourseObjectId
      ? {
          collegeId: college._id,
          active: true,
          $or: [{ slug: courseSlug }, { _id: courseSlug }],
        }
      : {
          collegeId: college._id,
          slug: courseSlug,
          active: true,
        };

    let course = await Course.findOne(courseQuery).lean();
    // Fallback search by case-insensitive slug or course name
    if (!course) {
      course = await Course.findOne({
        collegeId: college._id,
        active: true,
        $or: [
          { slug: { $regex: `^${courseSlug}$`, $options: 'i' } },
          { name: { $regex: `^${courseSlug.replace(/-/g, ' ')}$`, $options: 'i' } },
        ],
      }).lean();
    }

    if (!course) {
      return NextResponse.json({ error: 'Course not found' }, { status: 404 });
    }

    // Fetch fee records for this course (include active and legacy unflagged fees)
    const [fees, brochures, collegeDetail] = await Promise.all([
      Fees.find({
        courseId: course._id,
        active: { $ne: false },
      }).lean(),
      CollegeBrochure.find({
        collegeId: college._id,
        active: true,
        documentType: { $in: ['fee-structure', 'admission-brochure', 'prospectus', 'scholarship-brochure'] },
      }).lean(),
      CollegeDetail.findOne({ collegeId: college._id })
        .select('admissionSteps')
        .lean(),
    ]);

    return NextResponse.json({ course, college, fees, brochures, collegeDetail });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Server error';
    console.error('Course lookup by slug error:', err);
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
