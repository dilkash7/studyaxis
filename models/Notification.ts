import mongoose from 'mongoose';

const NotificationSchema = new mongoose.Schema({
  // Who should see the notification. Admins see notifications addressed to them,
  // superadmins see everything through role filtering.
  recipientId: { type: mongoose.Schema.Types.ObjectId, ref: 'Admin', index: true },

  type: {
    type: String,
    enum: [
      'new_lead',
      'new_enquiry',
      'new_registration',
      'follow_up',
      'counselling',
      'application',
      'document',
      'payment',
      'system',
      'security',
    ],
    default: 'system',
  },
  title: { type: String, required: true },
  message: { type: String, default: '' },

  // Where clicking the notification should take the admin.
  link: { type: String },

  relatedType: { type: String },
  relatedId: { type: mongoose.Schema.Types.ObjectId },

  readAt: { type: Date, default: null, index: true },
}, { timestamps: true });

NotificationSchema.index({ recipientId: 1, readAt: 1, createdAt: -1 });

export default mongoose.models.Notification || mongoose.model('Notification', NotificationSchema);
