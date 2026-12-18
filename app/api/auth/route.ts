import { NextRequest, NextResponse } from 'next/server';
import { connectDB } from '@/lib/mongodb';
import Admin from '@/models/Admin';
import { signToken } from '@/lib/auth';
import bcrypt from 'bcryptjs';
import { logAdminAction } from '@/lib/adminLog';
import crypto from 'crypto';
import { rateLimiter } from '@/lib/rateLimit';

export async function POST(req: NextRequest) {
  try {
    // Prevent Brute Force Login Attacks (Max 50 attempts per minute for testing)
    const rateLimitResponse = rateLimiter(req, 50);
    if (rateLimitResponse) return rateLimitResponse;

    await connectDB();
    const { email, password } = await req.json();

    const cleanEmail = (typeof email === 'string' ? email : '').trim().toLowerCase();
    const cleanPassword = typeof password === 'string' ? password : '';

    if (!cleanEmail || !cleanPassword) {
      return NextResponse.json({ error: 'Email and password are required' }, { status: 400 });
    }

    const admin = await Admin.findOne({
      $or: [
        { email: cleanEmail },
        { email: { $regex: new RegExp(`^${cleanEmail.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`, 'i') } }
      ]
    });
    if (!admin) return NextResponse.json({ error: 'Invalid credentials' }, { status: 401 });

    if (admin.isActive === false) {
      return NextResponse.json({ error: 'Account is deactivated. Please contact support.' }, { status: 403 });
    }

    const isMatch = await bcrypt.compare(cleanPassword, admin.password);
    if (!isMatch) return NextResponse.json({ error: 'Invalid credentials' }, { status: 401 });

    const sessionToken = crypto.randomUUID();

    // Update active session and last login
    await Admin.findByIdAndUpdate(admin._id, {
      lastLogin: new Date(),
      sessionToken
    });

    const token = signToken({
      id: admin._id,
      email: admin.email,
      role: admin.role,
      name: admin.name,
      sessionToken
    }, '2h'); // 2 hour idle timeout for admins

    // Update last login timestamp
    await Admin.findByIdAndUpdate(admin._id, { lastLogin: new Date() });

    await logAdminAction({
      adminId: admin._id, adminName: admin.name, adminEmail: admin.email,
      action: 'login', module: 'auth', description: `${admin.name} logged in`,
      ipAddress: req.headers.get('x-forwarded-for') || req.headers.get('x-real-ip') || '',
    });

    const res = NextResponse.json({ success: true, token, admin: { name: admin.name, email: admin.email, role: admin.role } });
    // 2 hours cookie expiry
    res.cookies.set('token', token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: 60 * 60 * 2,
      path: '/',
    });
    return res;
  } catch (err) {
    return NextResponse.json({ error: 'Server error' }, { status: 500 });
  }
}

export async function DELETE() {
  const res = NextResponse.json({ success: true });
  res.cookies.delete('token');
  return res;
}
