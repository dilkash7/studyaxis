import crypto from 'crypto';
import bcrypt from 'bcryptjs';
import StudentOTP from '@/models/StudentOTP';

interface SendOTPParams {
  contact: string;
  type: 'email' | 'phone';
}

export async function generateAndSendOTP({ contact, type }: SendOTPParams) {
  const normalizedContact = contact.trim().toLowerCase();

  // 1. Check existing active OTP for cooldown
  const existing = await StudentOTP.findOne({ contact: normalizedContact, type });
  const now = new Date();

  if (existing && existing.resendCooldownUntil && existing.resendCooldownUntil > now) {
    const remainingSecs = Math.ceil((existing.resendCooldownUntil.getTime() - now.getTime()) / 1000);
    throw new Error(`Please wait ${remainingSecs} seconds before requesting a new OTP.`);
  }

  // 2. Generate cryptographically strong 6-digit random OTP
  const rawOtp = crypto.randomInt(100000, 999999).toString();
  const salt = await bcrypt.genSalt(10);
  const otpHash = await bcrypt.hash(rawOtp, salt);

  const expiresAt = new Date(Date.now() + 5 * 60 * 1000); // 5 minutes validity
  const resendCooldownUntil = new Date(Date.now() + 30 * 1000); // 30 seconds cooldown

  const isDev = process.env.NODE_ENV !== 'production';

  // 3. Upsert OTP record
  await StudentOTP.findOneAndUpdate(
    { contact: normalizedContact, type },
    {
      contact: normalizedContact,
      type,
      otpHash,
      // Store preview string only in non-production for dev simulation banner
      plainOtpPreview: isDev ? rawOtp : undefined,
      expiresAt,
      resendCooldownUntil,
      attempts: 0,
      verified: false,
    },
    { upsert: true, new: true }
  );

  // 4. Dispatch via configured provider or development simulation
  const hasSmtpConfigured = !!(process.env.SMTP_HOST && process.env.SMTP_USER);
  const hasSmsConfigured = !!process.env.SMS_PROVIDER_API_KEY;

  if (type === 'email') {
    if (hasSmtpConfigured) {
      // Production SMTP dispatch
      // await sendEmail({ to: normalizedContact, subject: 'Your StudyAxis Verification Code', text: `Your OTP is ${rawOtp}` });
    } else if (!isDev) {
      throw new Error('Email service integration is not configured in production.');
    } else {
      console.log(`[DEV SIMULATION] Email OTP for ${normalizedContact}: ${rawOtp}`);
    }
  } else {
    if (hasSmsConfigured) {
      // Production SMS dispatch
    } else if (!isDev) {
      throw new Error('SMS service integration is not configured in production.');
    } else {
      console.log(`[DEV SIMULATION] Phone OTP for ${normalizedContact}: ${rawOtp}`);
    }
  }

  return {
    success: true,
    contact: normalizedContact,
    type,
    expiresInSeconds: 300,
    cooldownSeconds: 30,
    // Return dev OTP in response if running in development, for simulation banner
    devOtp: isDev ? rawOtp : undefined,
  };
}

export async function verifyOTP(contact: string, type: 'email' | 'phone', otp: string) {
  const normalizedContact = contact.trim().toLowerCase();
  const record = await StudentOTP.findOne({ contact: normalizedContact, type });

  if (!record) {
    return { success: false, error: 'OTP expired or not requested. Please request a new code.' };
  }

  if (new Date() > record.expiresAt) {
    await StudentOTP.deleteOne({ _id: record._id });
    return { success: false, error: 'OTP has expired. Please request a new code.' };
  }

  if (record.attempts >= 5) {
    await StudentOTP.deleteOne({ _id: record._id });
    return { success: false, error: 'Too many incorrect attempts. Please request a new OTP.' };
  }

  const isValid = await bcrypt.compare(otp.trim(), record.otpHash);
  if (!isValid) {
    record.attempts += 1;
    await record.save();
    return { success: false, error: `Invalid verification code. ${5 - record.attempts} attempts remaining.` };
  }

  // Mark verified and clean up
  record.verified = true;
  await record.save();

  return { success: true };
}
