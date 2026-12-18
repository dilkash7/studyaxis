import { NextRequest, NextResponse } from 'next/server';
import { connectDB } from '@/lib/mongodb';
import College from '@/models/College';
import Course from '@/models/Course';
import Fees from '@/models/Fees';

export async function GET(req: NextRequest) {
  try {
    await connectDB();
    const { searchParams } = new URL(req.url);
    const courseId = searchParams.get('courseId');
    const collegeId = searchParams.get('collegeId');
    const limit = Math.min(parseInt(searchParams.get('limit') || '6', 10), 20);

    if (!courseId) {
      return NextResponse.json({ error: 'courseId is required' }, { status: 400 });
    }

    const course = await Course.findById(courseId).lean();
    if (!course) {
      return NextResponse.json([]);
    }

    const normalize = (value: unknown) => String(value || '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
    const stopWords = new Set(['with', 'and', 'the', 'for', 'in', 'of', 'by', 'to', 'a']);
    const courseTokens = normalize(`${course.name} ${course.degreeType || ''} ${course.mainCategory || ''} ${course.specialization || ''}`).split(' ').filter(token => token.length > 2 && !stopWords.has(token));
    // Build matching criteria from real course attributes and meaningful title keywords.
    const orClauses: Record<string, unknown>[] = [{ name: course.name }];
    if (course.degreeType && course.mainCategory) {
      orClauses.push({
        degreeType: course.degreeType,
        mainCategory: course.mainCategory,
      });
    } else if (course.degreeType) {
      orClauses.push({ degreeType: course.degreeType });
    } else if (course.mainCategory) {
      orClauses.push({ mainCategory: course.mainCategory });
    }

    if (courseTokens.length) orClauses.push({ name: { $regex: courseTokens.slice(0, 6).join('|'), $options: 'i' } });

    const candidates = await Course.find({
      collegeId: { $ne: collegeId || course.collegeId },
      active: true,
      $or: orClauses,
    })
      .lean();

    const sourceTitle = normalize(course.name);
    const sourceCategory = normalize(course.mainCategory || course.stream);
    const sourceDegree = normalize(course.degreeType);
    const similar = candidates
      .map(candidate => {
        const title = normalize(candidate.name);
        const tokens = new Set(title.split(' '));
        const overlap = courseTokens.filter(token => tokens.has(token)).length;
        let score = overlap * 8;
        if (title === sourceTitle) score += 100;
        if (sourceDegree && normalize(candidate.degreeType) === sourceDegree) score += 25;
        if (sourceCategory && normalize(candidate.mainCategory || candidate.stream) === sourceCategory) score += 20;
        return { candidate, score };
      })
      .filter(item => item.score > 0)
      .sort((a, b) => b.score - a.score)
      .slice(0, limit)
      .map(item => item.candidate);

    if (similar.length === 0) {
      return NextResponse.json([]);
    }

    // Populate college info
    const collegeIds = [...new Set(similar.map(c => String(c.collegeId)))];
    const colleges = await College.find({ _id: { $in: collegeIds }, active: true }).lean();
    const collegeMap = new Map(colleges.map(c => [String(c._id), c]));

    // Attach fees info (include active and legacy unflagged fees)
    const courseIds = similar.map(c => c._id);
    const allFees = await Fees.find({ courseId: { $in: courseIds }, active: { $ne: false } }).lean();
    const feeMap = new Map();
    allFees.forEach(f => {
      if (!feeMap.has(String(f.courseId))) {
        feeMap.set(String(f.courseId), f);
      }
    });

    const results = similar
      .map(c => ({
        ...c,
        college: collegeMap.get(String(c.collegeId)),
        fee: feeMap.get(String(c._id)),
      }))
      .filter(c => c.college);

    return NextResponse.json(results);
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Server error';
    console.error('Similar courses error:', err);
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
