import { NextRequest, NextResponse } from 'next/server';
import { connectDB } from '@/lib/mongodb';
import Course from '@/models/Course';
import { requireAdminToken } from '@/lib/adminGuard';

export async function POST(req: NextRequest) {
  try {
    const user = requireAdminToken(req);
    if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    await connectDB();

    const coursesWithoutSlugs = await Course.find({
      $or: [{ slug: null }, { slug: '' }, { slug: { $exists: false } }],
    });

    let updated = 0;
    for (const course of coursesWithoutSlugs) {
      await course.save(); // Triggers pre-save hook
      updated++;
    }

    return NextResponse.json({ success: true, updated, totalScanned: coursesWithoutSlugs.length });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Server error';
    console.error('Slug generation error:', err);
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
