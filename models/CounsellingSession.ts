import mongoose from 'mongoose';

const CounsellingSessionSchema = new mongoose.Schema({
  // Whoever asked for counselling — usually a lead, optionally a registered student.
  leadId: { type: mongoose.Schema.Types.ObjectId, ref: 'Lead', index: true },
  studentId: { type: mongoose.Schema.Types.ObjectId, ref: 'Student', index: true },

  name: { type: String, required: true },
  phone: { type: String, required: true },
  email: { type: String },

  interest: { type: String },
  notes: { type: String },

  counsellorId: { type: mongoose.Schema.Types.ObjectId, ref: 'Admin', index: true },
  counsellorName: { type: String },

  scheduledAt: { type: Date, index: true },
  durationMinutes: { type: Number, default: 30 },
  mode: { type: String, enum: ['call', 'video', 'in_person', 'whatsapp'], default: 'call' },
  status: {
    type: String,
    enum: ['requested', 'scheduled', 'completed', 'cancelled', 'no_show'],
    default: 'requested',
    index: true,
  },
  outcome: { type: String },
  rescheduledFrom: { type: Date },

  createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'Admin' },
  createdByName: { type: String },
}, { timestamps: true });

CounsellingSessionSchema.index({ status: 1, scheduledAt: 1 });

export default mongoose.models.CounsellingSession || mongoose.model('CounsellingSession', CounsellingSessionSchema);
