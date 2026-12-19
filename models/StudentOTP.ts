import mongoose from 'mongoose';

const StudentOTPSchema = new mongoose.Schema({
  contact: { type: String, required: true, index: true }, // Normalized email or phone
  type: { type: String, enum: ['email', 'phone'], required: true },
  otpHash: { type: String, required: true },
  plainOtpPreview: { type: String }, // Stored ONLY in development mode for simulation banner
  expiresAt: { type: Date, required: true, index: { expires: '5m' } },
  attempts: { type: Number, default: 0 },
  resendCooldownUntil: { type: Date, required: true },
  verified: { type: Boolean, default: false },
}, { timestamps: true });

StudentOTPSchema.index({ contact: 1, type: 1 });

export default mongoose.models.StudentOTP || mongoose.model('StudentOTP', StudentOTPSchema);
