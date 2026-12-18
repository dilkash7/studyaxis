import mongoose from 'mongoose';

const FollowUpSchema = new mongoose.Schema({
  // The follow-up always belongs to a lead or a student — never a loose record.
  leadId: { type: mongoose.Schema.Types.ObjectId, ref: 'Lead', index: true },
  studentId: { type: mongoose.Schema.Types.ObjectId, ref: 'Student', index: true },
  title: { type: String, required: true, trim: true },
  notes: { type: String, default: '' },

  assignedTo: { type: mongoose.Schema.Types.ObjectId, ref: 'Admin', index: true },
  assignedToName: { type: String },

  dueAt: { type: Date, required: true, index: true },
  reminderAt: { type: Date },
  priority: { type: String, enum: ['low', 'medium', 'high', 'urgent'], default: 'medium' },
  status: {
    type: String,
    enum: ['pending', 'completed', 'cancelled'],
    default: 'pending',
    index: true,
  },
  outcome: { type: String },
  completedAt: { type: Date },
  completedBy: { type: String },

  createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'Admin' },
  createdByName: { type: String },
}, { timestamps: true });

FollowUpSchema.index({ assignedTo: 1, status: 1, dueAt: 1 });

export default mongoose.models.FollowUp || mongoose.model('FollowUp', FollowUpSchema);
