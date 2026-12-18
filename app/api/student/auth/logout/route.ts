import { NextRequest, NextResponse } from 'next/server';
import { requireStudentAuth } from '@/lib/studentAuth';
import User from '@/models/User';
import crypto from 'crypto';

export async function POST(req: NextRequest) {
  try {
    const auth = await requireStudentAuth(req);
    if (auth && auth.user) {
      // Invalidate sessionToken on server
      await User.findByIdAndUpdate(auth.user._id, { sessionToken: crypto.randomUUID() });
    }

    const response = NextResponse.json({ success: true, message: 'Logged out successfully.' });
    response.cookies.delete('studentToken');
    return response;
  } catch (err: any) {
    console.error('Logout Error:', err);
    return NextResponse.json({ error: 'Failed to logout.' }, { status: 500 });
  }
}
