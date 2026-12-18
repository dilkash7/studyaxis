import { NextRequest, NextResponse } from 'next/server';
import mongoose from 'mongoose';
import { connectDB } from '@/lib/mongodb';
import Student from '@/models/Student';
import User from '@/models/User';
import College from '@/models/College';
import { requireStudentAuth } from '@/lib/studentAuth';

export async function POST(req: NextRequest) {
  try {
    const auth = await requireStudentAuth(req);
    if (!auth) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { collegeId } = await req.json();
    if (!collegeId || !mongoose.isValidObjectId(collegeId)) {
      return NextResponse.json({ error: 'Valid college ID required' }, { status: 400 });
    }

    await connectDB();
    const college = await College.findById(collegeId);
    if (!college) {
      return NextResponse.json({ error: 'College not found' }, { status: 404 });
    }

    const { student, user } = auth;
    const isSaved = student.savedColleges.some((id: any) => id.toString() === collegeId);

    if (isSaved) {
      // Remove from saved
      student.savedColleges = student.savedColleges.filter((id: any) => id.toString() !== collegeId);
      user.savedColleges = (user.savedColleges || []).filter((id: any) => id.toString() !== collegeId);
    } else {
      // Add to saved (prevent duplicates)
      student.savedColleges.push(new mongoose.Types.ObjectId(collegeId));
      if (!user.savedColleges) user.savedColleges = [];
      if (!user.savedColleges.some((id: any) => id.toString() === collegeId)) {
        user.savedColleges.push(new mongoose.Types.ObjectId(collegeId));
      }
    }

    await student.save();
    await user.save();

    return NextResponse.json({
      success: true,
      saved: !isSaved,
      savedCount: student.savedColleges.length,
      message: isSaved ? 'College removed from shortlisted items.' : 'College saved successfully!',
    });
  } catch (err: any) {
    console.error('Save College Error:', err);
    return NextResponse.json({ error: 'Server error' }, { status: 500 });
  }
}
