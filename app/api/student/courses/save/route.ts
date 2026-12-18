import { NextRequest, NextResponse } from 'next/server';
import mongoose from 'mongoose';
import { connectDB } from '@/lib/mongodb';
import Student from '@/models/Student';
import Course from '@/models/Course';
import { requireStudentAuth } from '@/lib/studentAuth';

export async function POST(req: NextRequest) {
  try {
    const auth = await requireStudentAuth(req);
    if (!auth) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { courseId } = await req.json();
    if (!courseId || !mongoose.isValidObjectId(courseId)) {
      return NextResponse.json({ error: 'Valid course ID required' }, { status: 400 });
    }

    await connectDB();
    const course = await Course.findById(courseId);
    if (!course) {
      return NextResponse.json({ error: 'Course not found' }, { status: 404 });
    }

    const { student } = auth;
    const isSaved = student.savedCourses.some((id: any) => id.toString() === courseId);

    if (isSaved) {
      student.savedCourses = student.savedCourses.filter((id: any) => id.toString() !== courseId);
    } else {
      student.savedCourses.push(new mongoose.Types.ObjectId(courseId));
    }

    await student.save();

    return NextResponse.json({
      success: true,
      saved: !isSaved,
      savedCount: student.savedCourses.length,
      message: isSaved ? 'Course removed from saved items.' : 'Course saved successfully!',
    });
  } catch (err: any) {
    console.error('Save Course Error:', err);
    return NextResponse.json({ error: 'Server error' }, { status: 500 });
  }
}
