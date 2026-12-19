import mongoose from 'mongoose';

const StudentDocumentSchema = new mongoose.Schema({
  studentId: { type: mongoose.Schema.Types.ObjectId, ref: 'Student', required: true, index: true },
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  
  documentCategory: {
    type: String,
    enum: [
      '10th Marksheet',
      '12th Marksheet',
      'Transfer Certificate',
      'ID Proof (Aadhaar/PAN)',
      'Passport Size Photo',
      'Signature',
      'Entrance Exam Scorecard',
      'Income Certificate',
      'Other Documents'
    ],
    required: true,
  },
  
  documentName: { type: String, required: true },
  fileName: { type: String, required: true },
  fileSize: { type: Number, required: true },
  fileType: { type: String, required: true },
  
  // Private storage path or Cloudinary asset identifier
  storageUrl: { type: String, required: true },
  storageKey: { type: String },
  isPrivate: { type: Boolean, default: true },

  verificationStatus: {
    type: String,
    enum: ['Uploaded', 'Pending Review', 'Verified', 'Rejected', 'Replacement Required'],
    default: 'Uploaded',
  },
  
  adminFeedback: { type: String },
  verifiedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'Admin' },
  verifiedByName: { type: String },
  verifiedAt: { type: Date },
}, { timestamps: true });

StudentDocumentSchema.index({ studentId: 1, documentCategory: 1 });

export default mongoose.models.StudentDocument || mongoose.model('StudentDocument', StudentDocumentSchema);
