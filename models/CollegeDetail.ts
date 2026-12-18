import mongoose from 'mongoose';

// ── Source tracking sub-schema (reusable across models) ──
const ContentSourceSchema = new mongoose.Schema({
  sourceType: {
    type: String,
    enum: ['official', 'admin', 'student', 'third-party'],
    default: 'admin',
  },
  sourceUrl: { type: String },
  uploadedBy: { type: String }, // Admin name
  uploadedById: { type: mongoose.Schema.Types.ObjectId, ref: 'Admin' },
  verified: { type: Boolean, default: false },
  lastUpdated: { type: Date, default: Date.now },
}, { _id: false });

// ── Content Section sub-schema ──
const ContentSectionSchema = new mongoose.Schema({
  sectionType: {
    type: String,
    enum: [
      'admission-process', 'scholarship', 'placement', 'hostel',
      'eligibility', 'documents-required', 'faq', 'about',
      'infrastructure', 'faculty', 'transportation', 'accreditation',
      'custom',
    ],
    required: true,
  },
  title: { type: String, required: true },
  content: { type: String }, // Rich text / HTML
  images: [{ type: String }],
  videos: [{ type: String }], // YouTube URLs or uploaded
  pdfs: [{ type: String }],
  externalLinks: [{
    label: { type: String },
    url: { type: String },
  }],
  source: ContentSourceSchema,
  displayOrder: { type: Number, default: 0 },
  active: { type: Boolean, default: true },
}, { _id: true });

// ── FAQ item sub-schema ──
const FAQSchema = new mongoose.Schema({
  question: { type: String, required: true },
  answer: { type: String, required: true },
  category: { type: String },
  enabled: { type: Boolean, default: true },
  displayOrder: { type: Number, default: 0 },
}, { _id: true });

// ── Admission Step sub-schema ──
const AdmissionStepSchema = new mongoose.Schema({
  stepNumber: { type: Number },
  title: { type: String, required: true },
  description: { type: String, required: true },
  badge: { type: String },
}, { _id: true });

// ── Campus Facility sub-schema ──
const FacilitySchema = new mongoose.Schema({
  name: { type: String, required: true },
  icon: { type: String, default: 'Building2' },
  description: { type: String },
  image: { type: String },
  verified: { type: Boolean, default: false },
  displayOrder: { type: Number, default: 0 },
  enabled: { type: Boolean, default: true },
}, { _id: true });

// ── Main College Detail schema ──
const CollegeDetailSchema = new mongoose.Schema({
  collegeId: { type: mongoose.Schema.Types.ObjectId, ref: 'College', required: true, unique: true },
  collegeName: { type: String },

  // Section visibility controls
  sectionVisibility: {
    hero: { type: Boolean, default: true },
    quickInfo: { type: Boolean, default: true },
    about: { type: Boolean, default: true },
    courses: { type: Boolean, default: true },
    admission: { type: Boolean, default: true },
    campus: { type: Boolean, default: true },
    gallery: { type: Boolean, default: true },
    brochures: { type: Boolean, default: true },
    location: { type: Boolean, default: true },
    faq: { type: Boolean, default: true },
    relatedColleges: { type: Boolean, default: true },
  },

  // Dynamic section order (defaults to standard hierarchy)
  sectionOrder: [{ type: String }],

  // Initial number of courses shown on the College Detail Page (1 to 8, default 5)
  initialCoursesCount: { type: Number, default: 5, min: 1, max: 20 },

  // Hero custom configurations
  heroConfig: {
    coverImage: { type: String },
    showLogo: { type: Boolean, default: true },
    customBadges: [{ type: String }],
    showDescription: { type: Boolean, default: true },
    showEnquireCTA: { type: Boolean, default: true },
    showWhatsAppCTA: { type: Boolean, default: true },
    tagline: { type: String },
    admissionStatus: { type: String },
  },

  // Section titles and subtitles
  sectionHeadings: {
    aboutTitle: { type: String, default: 'About' },
    coursesTitle: { type: String, default: 'Undergraduate Programmes' },
    coursesSubtitle: { type: String, default: 'Explore courses, eligibility and fee details offered at this institution.' },
    admissionTitle: { type: String, default: 'Admission Process' },
    admissionSubtitle: { type: String, default: 'Understand the steps involved in applying to this institution.' },
    campusTitle: { type: String, default: 'Campus & Facilities' },
    campusSubtitle: { type: String, default: 'Explore the learning environment and facilities available at the institution.' },
    galleryTitle: { type: String, default: 'Campus Gallery' },
    gallerySubtitle: { type: String, default: 'Take a visual tour of the campus and academic spaces.' },
    brochuresTitle: { type: String, default: 'Brochures & Downloads' },
    brochuresSubtitle: { type: String, default: 'Official prospectus, admission guides, and fee structures.' },
    locationTitle: { type: String, default: 'Location & Contact' },
    faqTitle: { type: String, default: 'Frequently Asked Questions' },
    relatedTitle: { type: String, default: 'Explore Other Colleges' },
  },

  // Admission Process steps
  admissionSteps: [AdmissionStepSchema],

  // Facilities list
  facilities: [FacilitySchema],

  // Location & Map overrides
  locationDetails: {
    fullAddress: { type: String },
    city: { type: String },
    state: { type: String },
    pincode: { type: String },
    landmarks: { type: String },
    mapUrl: { type: String },
    latitude: { type: Number },
    longitude: { type: Number },
  },

  // Key institutional highlights
  highlights: [{
    label: { type: String },
    value: { type: String },
  }],

  // Structured content sections (backward compatibility)
  sections: [ContentSectionSchema],

  // Standalone FAQ list
  faqs: [FAQSchema],

  // Manual related college selection (fallback to automatic recommendations)
  relatedCollegeIds: [{ type: mongoose.Schema.Types.ObjectId, ref: 'College' }],

  // Admission status override
  admissionStatus: { type: String },

  // Global source information
  source: ContentSourceSchema,
}, { timestamps: true });

CollegeDetailSchema.index({ collegeId: 1 });

export default mongoose.models.CollegeDetail || mongoose.model('CollegeDetail', CollegeDetailSchema);
