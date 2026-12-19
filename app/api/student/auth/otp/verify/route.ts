import { NextRequest, NextResponse } from 'next/server';
import { connectDB } from '@/lib/mongodb';
import { verifyOTP } from '@/lib/otpService';

export async function POST(req: NextRequest) {
  try {
    await connectDB();
    const { contact, type, otp } = await req.json();

    if (!contact || !type || !otp) {
      return NextResponse.json({ error: 'Contact, type, and 6-digit OTP code are required.' }, { status: 400 });
    }

    const result = await verifyOTP(contact, type, otp);

    if (!result.success) {
      return NextResponse.json({ error: result.error }, { status: 400 });
    }

    return NextResponse.json({
      success: true,
      message: 'OTP verified successfully.',
      verifiedContact: contact,
      verificationType: type,
    });
  } catch (err: any) {
    console.error('Verify OTP Error:', err);
    return NextResponse.json({ error: err.message || 'OTP verification failed.' }, { status: 500 });
  }
}
