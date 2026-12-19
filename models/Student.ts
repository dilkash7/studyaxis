import mongoose from 'mongoose';

const StudentSchema = new mongoose.Schema({
  // Relational link to the User model (which holds authentication credentials)
  userId: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: 'User', 
    required: true, 
    unique: true, 
    index: true 
  },
  
  // Basic & Verification
  fullName: { type: String, required: true },
  email: { type: String, required: true, lowercase: true, trim: true },
  phone: { type: String, required: true, trim: true },
  emailVerified: { type: Boolean, default: false },
  phoneVerified: { type: Boolean, default: false },
  verificationMethod: { type: String, enum: ['email', 'phone'], default: 'email' },
  verificationDate: { type: Date },

  // Account Lifecycle & Permissions
  role: { type: String, default: 'student' },
  accountStatus: { 
    type: String, 
    enum: ['Active', 'Pending Verification', 'Pending Activation', 'Suspended', 'Locked', 'Deactivated'], 
    default: 'Active' 
  },
  
  // Security Policies
  passwordMustChange: { type: Boolean, default: false },
  isTemporaryPassword: { type: Boolean, default: false },
  lastPasswordChange: { type: Date, default: Date.now },
  vaultIv: { type: String, select: false },
  vaultTag: { type: String, select: false },
  vaultData: { type: String, select: false },
  vaultUpdatedAt: { type: Date },
  failedLoginAttempts: { type: Number, default: 0 },
  lockoutUntil: { type: Date },

  // Personal Information
  personalProfile: {
    avatarUrl: { type: String },
    dateOfBirth: { type: String },
    gender: { type: String, enum: ['Male', 'Female', 'Other', ''] },
    nationality: { type: String, default: 'Indian' },
    category: { type: String, default: 'General' },
    fatherName: { type: String },
    motherName: { type: String },
  },

  // Address
  address: {
    street: { type: String },
    city: { type: String },
    state: { type: String },
    pincode: { type: String },
    country: { type: String, default: 'India' },
  },

  // Academic Profile
  academicProfile: {
    tenthBoard: { type: String },
    tenthSchool: { type: String },
    tenthPassingYear: { type: String },
    tenthMarks: { type: String },

    twelfthBoard: { type: String },
    twelfthCollege: { type: String },
    twelfthStream: { type: String },
    twelfthPassingYear: { type: String },
    twelfthMarks: { type: String },

    entranceExamName: { type: String },
    entranceExamRollNo: { type: String },
    entranceExamScore: { type: String },
    entranceExamRank: { type: String },
  },

  // Education Preferences
  preferences: {
    preferredCourse: { type: String },
    preferredSpecialisation: { type: String },
    preferredCity: { type: String },
    preferredCollege: { type: String },
    budgetRange: { type: String },
    admissionYear: { type: String },
  },

  // Shortlisted Items
  savedColleges: [{ type: mongoose.Schema.Types.ObjectId, ref: 'College' }],
  savedCourses: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Course' }],

  // Assigned Counsellor
  assignedCounsellorId: { type: mongoose.Schema.Types.ObjectId, ref: 'Admin' },
  assignedCounsellorName: { type: String },
  internalNotes: { type: String },

  // Timestamps
  lastLoginAt: { type: Date },
}, { timestamps: true });

// Compound Indexes for fast directory queries & filters
StudentSchema.index({ email: 1 });
StudentSchema.index({ phone: 1 });
StudentSchema.index({ accountStatus: 1, createdAt: -1 });

export default mongoose.models.Student || mongoose.model('Student', StudentSchema);
