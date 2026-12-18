import mongoose from 'mongoose';

const TaskSchema = new mongoose.Schema({
  title: { type: String, required: true, trim: true },
  description: { type: String, default: '' },

  // Optional link to whatever the task is about.
  relatedType: { type: String, enum: ['student', 'lead', 'application', 'college', 'other'], default: 'other' },
  relatedId: { type: mongoose.Schema.Types.ObjectId },
  relatedName: { type: String },

  assignedTo: { type: mongoose.Schema.Types.ObjectId, ref: 'Admin' },
  assignedToName: { type: String },

  priority: { type: String, enum: ['low', 'medium', 'high', 'urgent'], default: 'medium' },
  dueDate: { type: Date },
  reminderAt: { type: Date },
  status: { type: String, enum: ['open', 'in_progress', 'completed', 'cancelled'], default: 'open', index: true },
  completedAt: { type: Date },
  completedBy: { type: String },

  createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'Admin' },
  createdByName: { type: String },
}, { timestamps: true });

TaskSchema.index({ assignedTo: 1, status: 1, dueDate: 1 });
TaskSchema.index({ dueDate: 1 });

export default mongoose.models.Task || mongoose.model('Task', TaskSchema);
