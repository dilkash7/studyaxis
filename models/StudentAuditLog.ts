import mongoose from 'mongoose';

const StudentAuditLogSchema = new mongoose.Schema({
  studentId: { type: mongoose.Schema.Types.ObjectId, ref: 'Student', required: true, index: true },
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  eventType: {
    type: String,
    enum: [
      'ACCOUNT_CREATED',
      'ACCOUNT_ACTIVATED',
      'EMAIL_VERIFIED',
      'PHONE_VERIFIED',
      'PASSWORD_INITIAL_SET',
      'PASSWORD_CHANGED',
      'PASSWORD_RESET_REQUESTED',
      'PASSWORD_RESET_BY_ADMIN',
      'PASSWORD_CHANGE_REQUIRED',
      'PASSWORD_REVEAL_REQUESTED',
      'SECURITY_PIN_SETUP',
      'SECURITY_PIN_CHANGED',
      'SECURITY_PIN_FAILED',
      'SECURITY_PIN_LOCKED',
      'FAILED_LOGIN',
      'ACCOUNT_LOCKED',
      'ACCOUNT_UNLOCKED',
      'ACCOUNT_SUSPENDED',
      'ACCOUNT_REACTIVATED',
      'DOCUMENT_UPLOADED',
      'DOCUMENT_VERIFIED',
      'DOCUMENT_REJECTED',
    ],
    required: true,
  },
  initiatedBy: { type: String, enum: ['student', 'admin', 'system'], default: 'student' },
  adminId: { type: mongoose.Schema.Types.ObjectId, ref: 'Admin' },
  adminName: { type: String },
  ipAddress: { type: String },
  userAgent: { type: String },
  metadata: { type: mongoose.Schema.Types.Mixed },
}, { timestamps: true });

StudentAuditLogSchema.index({ studentId: 1, createdAt: -1 });

export default mongoose.models.StudentAuditLog || mongoose.model('StudentAuditLog', StudentAuditLogSchema);
