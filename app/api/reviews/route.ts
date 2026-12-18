import { NextRequest, NextResponse } from 'next/server';
import { connectDB } from '@/lib/mongodb';
import Review from '@/models/Review';
import { requireAdminApi } from '@/lib/adminGuard';

export async function GET(req: NextRequest) {
  const params = new URL(req.url).searchParams;
  const collegeId = params.get('collegeId');
  const approvedOnly = params.get('approved') === 'true';

  // Public callers may only read approved reviews; the moderation queue needs admin access.
  let isAdminRequest = false;
  if (!approvedOnly) {
    const guard = await requireAdminApi(req, { permission: 'content', action: 'view' });
    if (!guard.ok) return guard.response;
    isAdminRequest = true;
  }

  await connectDB();
  const filter: Record<string, unknown> = {};
  if (collegeId) filter.college = collegeId;
  if (!isAdminRequest) filter.isApproved = true;
  return NextResponse.json(await Review.find(filter).sort({ createdAt: -1 }).lean());
}

export async function POST(req: NextRequest) {
  await connectDB();
  const body = await req.json();
  if (!body.userName || !body.content || !body.overallRating || !body.college) {
    return NextResponse.json({ error: 'Name, content, rating, and college are required' }, { status: 400 });
  }
  // Public endpoint — no auth needed for submitting reviews
  const review = await Review.create(body);
  return NextResponse.json({ success: true, message: 'Review submitted for approval', id: review._id }, { status: 201 });
}
