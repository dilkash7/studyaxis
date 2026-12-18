import mongoose from 'mongoose';

const AdminLogSchema = new mongoose.Schema({
  adminId: { type: mongoose.Schema.Types.ObjectId, ref: 'Admin' },
  adminName: { type: String },
  adminEmail: { type: String },
  action: {
    type: String,
    enum: [
      'login', 'logout', 'create', 'update', 'edit', 'delete', 'view',
      'upload', 'permission_change', 'export', 'import', 'approve',
      'publish', 'verify', 'refund', 'force_logout', 'auto_logout',
      'phone', 'other',
    ],
    required: true,
  },
  module: {
    type: String,
    enum: [
      'auth', 'colleges', 'campuses', 'courses', 'fees', 'categories',
      'media', 'brochures', 'student-records', 'students', 'admins',
      'leads', 'inquiries', 'enquiries', 'follow-ups', 'counselling',
      'applications', 'payments', 'tasks', 'notifications', 'chatbot',
      'settings', 'locations', 'services', 'blog', 'notices', 'faq',
      'reviews', 'testimonials', 'scholarships', 'bulk-import', 'ocr',
      'tickets', 'analytics', 'dashboard', 'archive', 'system',
      // Legacy public-site modules kept so historical entries remain valid.
      'transport', 'timetable', 'seats', 'placements', 'hostels',
      'gallery', 'faculty', 'events', 'departments', 'cutoffs',
      'alumni', 'accreditations', 'ocr_publish', 'other',
    ],
  },
  description: { type: String },
  targetId: { type: String }, // ID of the affected record
  targetName: { type: String }, // Name of the affected record
  metadata: { type: mongoose.Schema.Types.Mixed }, // Extra data (old values, etc.)
  ipAddress: { type: String },
  userAgent: { type: String },
}, { timestamps: true });

// Index for efficient querying
AdminLogSchema.index({ createdAt: -1 });
AdminLogSchema.index({ adminId: 1, createdAt: -1 });
AdminLogSchema.index({ module: 1, action: 1 });

export default mongoose.models.AdminLog || mongoose.model('AdminLog', AdminLogSchema);
