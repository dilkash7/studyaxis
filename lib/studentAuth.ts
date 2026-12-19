import { NextRequest } from 'next/server';
import jwt from 'jsonwebtoken';
import { connectDB } from '@/lib/mongodb';
import User from '@/models/User';
import Student from '@/models/Student';

const JWT_SECRET = process.env.JWT_SECRET || '';

export interface StudentAuthPayload {
  id: string; // User ID
  studentId?: string; // Student ID
  role: 'student';
  sessionToken: string;
}

export function signStudentToken(payload: StudentAuthPayload, expiresIn: string = '7d') {
  if (!JWT_SECRET) throw new Error('JWT_SECRET environment variable is not configured');
  return jwt.sign(payload, JWT_SECRET, { expiresIn } as jwt.SignOptions);
}

export function verifyStudentToken(token: string): StudentAuthPayload | null {
  if (!JWT_SECRET) return null;
  try {
    return jwt.verify(token, JWT_SECRET) as StudentAuthPayload;
  } catch {
    return null;
  }
}

export function getStudentTokenFromRequest(req: NextRequest): string | null {
  const auth = req.headers.get('authorization');
  if (auth && auth.startsWith('Bearer ')) return auth.slice(7);
  return req.cookies.get('studentToken')?.value || null;
}

export async function requireStudentAuth(req: NextRequest) {
  const token = getStudentTokenFromRequest(req);
  if (!token) return null;

  const payload = verifyStudentToken(token);
  if (!payload || payload.role !== 'student') return null;

  await connectDB();
  const user = await User.findById(payload.id);
  if (!user || !user.isActive) return null;

  // Remote forced logout check
  if (user.sessionToken && payload.sessionToken && user.sessionToken !== payload.sessionToken) {
    return null;
  }

  // Find associated student profile
  let student = await Student.findOne({ userId: user._id });
  if (!student) {
    // Graceful automatic bridge for legacy users without a Student document
    student = await Student.create({
      userId: user._id,
      fullName: user.name || 'Student',
      email: user.email,
      phone: user.phone,
      emailVerified: user.isEmailVerified || false,
      phoneVerified: user.isPhoneVerified || false,
      savedColleges: user.savedColleges || [],
      accountStatus: user.isActive ? 'Active' : 'Suspended',
    });
  }

  if (student.accountStatus === 'Suspended' || student.accountStatus === 'Locked' || student.accountStatus === 'Deactivated') {
    return null;
  }

  return { user, student, payload };
}
