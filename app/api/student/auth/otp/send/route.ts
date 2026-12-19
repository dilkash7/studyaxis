import { NextRequest, NextResponse } from 'next/server';
import { connectDB } from '@/lib/mongodb';
import { generateAndSendOTP } from '@/lib/otpService';
import User from '@/models/User';

export async function POST(req: NextRequest) {
  try {
    await connectDB();
    const { contact, type, purpose } = await req.json();

    if (!contact || !type || !['email', 'phone'].includes(type)) {
      return NextResponse.json({ error: 'Valid contact and verification type are required.' }, { status: 400 });
    }

    const normalizedContact = contact.trim().toLowerCase();

    // If purpose is 'register', check if user already exists
    if (purpose === 'register') {
      const existingUser = await User.findOne({
        $or: [{ email: normalizedContact }, { phone: contact.trim() }]
      });
      if (existingUser) {
        return NextResponse.json(
          { error: 'An account with this email or phone number already exists. Please log in.' },
          { status: 400 }
        );
      }
    }

    // If purpose is 'forgot-password', check if user exists
    if (purpose === 'forgot-password') {
      const query = type === 'email' ? { email: normalizedContact } : { phone: contact.trim() };
      const user = await User.findOne(query);
      if (!user) {
        // Generic response for security if account not found
        return NextResponse.json({
          success: true,
          message: 'If an account exists, a verification code has been dispatched.',
        });
      }
    }

    const result = await generateAndSendOTP({
      contact: type === 'email' ? normalizedContact : contact.trim(),
      type
    });

    return NextResponse.json(result);
  } catch (err: any) {
    console.error('Send OTP Error:', err);
    return NextResponse.json({ error: err.message || 'Failed to dispatch verification code.' }, { status: 500 });
  }
}
