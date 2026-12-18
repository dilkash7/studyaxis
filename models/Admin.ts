import mongoose from 'mongoose';

const AdminSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true, trim: true, lowercase: true },
  password: { type: String, required: true },

  role: {
    type: String,
    enum: ['superadmin', 'admin', 'college-admin', 'counsellor'],
    default: 'admin'
  },

  // 4-Digit Admin Security PIN for Password Visibility
  // Hashed with bcrypt, select: false so it is never exposed in normal queries
  securityPin: { type: String, select: false },
  securityPinAttempts: { type: Number, default: 0 },
  securityPinLockedUntil: { type: Date },
  securityPinLastChanged: { type: Date },

  // College Assignment (for college-admin)
  assignedCollegeId: { type: mongoose.Schema.Types.ObjectId, ref: 'College' },
  assignedCollegeName: { type: String },

  // Permissions - backward compatible
  permissions: {
    type: [String],
    default: ['dashboard', 'colleges', 'leads', 'locations', 'courses', 'fees', 'chatbot', 'students'],
  },

  // Detailed Permissions - new system
  detailedPermissions: {
    dashboard: { type: Boolean, default: true },
    analytics: { type: Boolean, default: false },
    auditLogs: { type: Boolean, default: false },
    colleges: { type: Boolean, default: true },
    courses: { type: Boolean, default: true },
    fees: { type: Boolean, default: true },
    leads: { type: Boolean, default: true },
    locations: { type: Boolean, default: true },
    chatbot: { type: Boolean, default: false },
    campuses: { type: Boolean, default: false },
    media: { type: Boolean, default: false },
    brochures: { type: Boolean, default: false },
    categories: { type: Boolean, default: false },
    studentRecords: { type: Boolean, default: false },
    students: { type: Boolean, default: true }, // Student Management
    admins: { type: Boolean, default: false }, // Only for superadmin
    settings: { type: Boolean, default: false },
    enquiries: { type: Boolean, default: false },
    followUps: { type: Boolean, default: false },
    counselling: { type: Boolean, default: false },
    applications: { type: Boolean, default: false },
    counsellors: { type: Boolean, default: false },
    feeTemplates: { type: Boolean, default: false },
    scholarships: { type: Boolean, default: false },
    content: { type: Boolean, default: false },
    communications: { type: Boolean, default: false },
    notifications: { type: Boolean, default: false },
    payments: { type: Boolean, default: false },
    bulkImport: { type: Boolean, default: false },
    ocr: { type: Boolean, default: false },
    tickets: { type: Boolean, default: false },
    archive: { type: Boolean, default: false },
    systemHealth: { type: Boolean, default: false },
    failedOperations: { type: Boolean, default: false },
    roles: { type: Boolean, default: false },
    tasks: { type: Boolean, default: false },
    calendar: { type: Boolean, default: false },
    automation: { type: Boolean, default: false },
  },

  isActive: { type: Boolean, default: true },
  lastLogin: { type: Date },
  sessionToken: { type: String },
}, { timestamps: true });

export default mongoose.models.Admin || mongoose.model('Admin', AdminSchema);
