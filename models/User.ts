import mongoose from 'mongoose';

const UserSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true, index: true },
  phone: { type: String, required: true, unique: true, index: true },
  password: { type: String, required: true }, // Bcrypt hash for login verification

  // Dual-storage: Reversible AES-256-GCM encrypted password copy
  // Protected with { select: false } so it is NEVER returned in normal queries
  encryptedPassword: {
    ciphertext: { type: String, select: false },
    iv: { type: String, select: false },
    tag: { type: String, select: false },
    version: { type: Number, default: 1, select: false },
  },

  // Role & Permissions
  role: { 
    type: String, 
    enum: ['student', 'admin', 'superadmin'], 
    default: 'student' 
  },

  // Security Policies
  mustChangePassword: { type: Boolean, default: false },
  isTemporaryPassword: { type: Boolean, default: false },
  lastPasswordChange: { type: Date, default: Date.now },
  failedLoginAttempts: { type: Number, default: 0 },
  lockoutUntil: { type: Date },

  // Verification & Contacts
  isEmailVerified: { type: Boolean, default: false },
  isPhoneVerified: { type: Boolean, default: false },
  verificationMethod: { type: String, enum: ['email', 'phone'], default: 'email' },

  // Account Lifecycle
  isActive: { type: Boolean, default: true },
  lastLogin: { type: Date },
  sessionToken: { type: String }, // For forceful invalidation

  // Profile Information
  dateOfBirth: { type: Date },
  gender: { type: String, enum: ['Male', 'Female', 'Other'] },
  address: { type: String },
  city: { type: String },
  state: { type: String },
  pincode: { type: String },

  // Academic Background
  highestQualification: { type: String },
  percentage: { type: String },
  passingYear: { type: String },

  // Interests (For Recommendation Engine)
  interestedCourses: [{ type: String }],
  preferredLocations: [{ type: String }],

  // Saved Items
  savedColleges: [{ type: mongoose.Schema.Types.ObjectId, ref: 'College' }],
}, { timestamps: true });

UserSchema.index({ email: 1 });
UserSchema.index({ phone: 1 });

export default mongoose.models.User || mongoose.model('User', UserSchema);
