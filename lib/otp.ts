import crypto from 'crypto';

interface StoredOTP {
  code: string;
  expiresAt: number;
  attempts: number;
  lastSentAt: number;
}

// In-memory token store for OTPs (with automated garbage collection)
const otpStore = new Map<string, StoredOTP>();

// Auto-cleanup expired entries every 5 minutes
if (typeof setInterval !== 'undefined') {
  setInterval(() => {
    const now = Date.now();
    for (const [key, val] of otpStore.entries()) {
      if (val.expiresAt < now) {
        otpStore.delete(key);
      }
    }
  }, 5 * 60 * 1000).unref?.();
}

function getStoreKey(type: 'email' | 'phone', destination: string): string {
  return `${type}:${destination.trim().toLowerCase()}`;
}

export interface SendOTPResult {
  success: boolean;
  message: string;
  devOtp?: string; // Only returned in development mode when providers are not configured
  cooldownSeconds?: number;
}

/**
 * Generates and dispatches a cryptographically random 6-digit OTP.
 */
export async function sendOTP(
  type: 'email' | 'phone',
  destination: string,
  purpose: 'registration' | 'forgot_password' = 'registration'
): Promise<SendOTPResult> {
  const normalizedDest = destination.trim().toLowerCase();
  const key = getStoreKey(type, normalizedDest);
  const now = Date.now();

  const existing = otpStore.get(key);
  if (existing && now - existing.lastSentAt < 30 * 1000) {
    const remainingCooldown = Math.ceil((30 * 1000 - (now - existing.lastSentAt)) / 1000);
    return {
      success: false,
      message: `Please wait ${remainingCooldown}s before requesting another OTP.`,
      cooldownSeconds: remainingCooldown,
    };
  }

  // Generate 6-digit OTP
  const code = crypto.randomInt(100000, 999999).toString();
  const expiresAt = now + 5 * 60 * 1000; // 5-minute TTL

  otpStore.set(key, {
    code,
    expiresAt,
    attempts: 0,
    lastSentAt: now,
  });

  const isProduction = process.env.NODE_ENV === 'production';

  // 1. Dispatch Email OTP
  if (type === 'email') {
    const hasResend = !!process.env.RESEND_API_KEY;
    const hasSMTP = !!process.env.SMTP_HOST && !!process.env.SMTP_USER;

    if (hasResend) {
      try {
        await fetch('https://api.resend.com/emails', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${process.env.RESEND_API_KEY}`,
          },
          body: JSON.stringify({
            from: process.env.EMAIL_FROM || 'StudyAxis <noreply@studyaxis.in>',
            to: normalizedDest,
            subject: `StudyAxis: Your Verification Code is ${code}`,
            html: `
              <div style="font-family: sans-serif; max-width: 500px; margin: auto; padding: 24px; border: 1px solid #e2e8f0; border-radius: 12px;">
                <h2 style="color: #10264A; margin-bottom: 8px;">StudyAxis Verification</h2>
                <p style="color: #475569; font-size: 14px;">Use the verification code below to complete your ${purpose.replace('_', ' ')}:</p>
                <div style="font-size: 32px; font-weight: bold; letter-spacing: 6px; color: #10264A; background: #F5F7FA; padding: 16px; border-radius: 8px; text-align: center; margin: 20px 0;">
                  ${code}
                </div>
                <p style="color: #94a3b8; font-size: 12px;">This code will expire in 5 minutes. If you did not request this, please ignore this email.</p>
              </div>
            `,
          }),
        });
        return { success: true, message: `OTP sent to ${normalizedDest}` };
      } catch (err: unknown) {
        console.error('Resend dispatch error:', err);
        if (isProduction) {
          return { success: false, message: 'Failed to send OTP via email. Please try again later.' };
        }
      }
    }

    if (isProduction && !hasResend && !hasSMTP) {
      return {
        success: false,
        message: 'Email OTP provider is not configured. Please contact administration.',
      };
    }

    // In non-production or development simulation:
    console.log(`\n========================================`);
    console.log(`[STUDYAXIS DEV EMAIL OTP] To: ${normalizedDest} | Code: ${code} | Valid for 5m`);
    console.log(`========================================\n`);

    return {
      success: true,
      message: `OTP sent successfully to ${normalizedDest}`,
      devOtp: isProduction ? undefined : code,
    };
  }

  // 2. Dispatch SMS OTP
  if (type === 'phone') {
    const hasFast2SMS = !!process.env.FAST2SMS_API_KEY;
    const hasMSG91 = !!process.env.MSG91_AUTH_KEY;
    const hasTwilio = !!process.env.TWILIO_ACCOUNT_SID && !!process.env.TWILIO_AUTH_TOKEN;

    if (hasFast2SMS) {
      try {
        await fetch('https://www.fast2sms.com/dev/bulkV2', {
          method: 'POST',
          headers: {
            authorization: process.env.FAST2SMS_API_KEY!,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            route: 'otp',
            variables_values: code,
            numbers: normalizedDest.replace(/\D/g, '').slice(-10),
          }),
        });
        return { success: true, message: `OTP sent to phone ${normalizedDest}` };
      } catch (err) {
        console.error('Fast2SMS dispatch error:', err);
      }
    }

    if (isProduction && !hasFast2SMS && !hasMSG91 && !hasTwilio) {
      return {
        success: false,
        message: 'SMS provider is not configured. Please contact administration.',
      };
    }

    // In development mode:
    console.log(`\n========================================`);
    console.log(`[STUDYAXIS DEV SMS OTP] To: ${normalizedDest} | Code: ${code} | Valid for 5m`);
    console.log(`========================================\n`);

    return {
      success: true,
      message: `OTP sent successfully to ${normalizedDest}`,
      devOtp: isProduction ? undefined : code,
    };
  }

  return { success: false, message: 'Invalid verification method' };
}

/**
 * Validates the entered OTP code.
 */
export function verifyOTP(type: 'email' | 'phone', destination: string, enteredCode: string): { valid: boolean; message: string } {
  const key = getStoreKey(type, destination);
  const stored = otpStore.get(key);

  if (!stored) {
    return { valid: false, message: 'OTP has expired or was not requested. Please request a new code.' };
  }

  if (Date.now() > stored.expiresAt) {
    otpStore.delete(key);
    return { valid: false, message: 'OTP has expired. Please request a new code.' };
  }

  if (stored.attempts >= 5) {
    otpStore.delete(key);
    return { valid: false, message: 'Too many incorrect attempts. Please request a new OTP.' };
  }

  if (stored.code !== enteredCode.trim()) {
    stored.attempts += 1;
    return { valid: false, message: `Invalid code. ${5 - stored.attempts} attempts remaining.` };
  }

  // OTP verified successfully -> Invalidate immediately to prevent reuse
  otpStore.delete(key);
  return { valid: true, message: 'OTP verified successfully.' };
}
