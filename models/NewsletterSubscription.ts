import mongoose from 'mongoose';

const NewsletterSubscriptionSchema = new mongoose.Schema({
  email: { type: String, required: true, unique: true, trim: true, lowercase: true },
  source: { type: String, default: 'Footer' },
  subscribedAt: { type: Date, default: Date.now },
}, { timestamps: true });

const NewsletterSubscription = mongoose.models.NewsletterSubscription || mongoose.model('NewsletterSubscription', NewsletterSubscriptionSchema);
export default NewsletterSubscription;
