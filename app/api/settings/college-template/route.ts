import { NextRequest, NextResponse } from 'next/server';
import { connectDB } from '@/lib/mongodb';
import Settings from '@/models/Settings';
import { requireAdminToken } from '@/lib/adminGuard';

const DEFAULT_COLLEGE_TEMPLATE = {
  sectionOrder: [
    'about',
    'courses',
    'admission',
    'campus',
    'gallery',
    'brochures',
    'location',
    'faq',
    'relatedColleges',
  ],
  sectionVisibility: {
    hero: true,
    quickInfo: true,
    about: true,
    courses: true,
    admission: true,
    campus: true,
    gallery: true,
    brochures: true,
    location: true,
    faq: true,
    relatedColleges: true,
  },
  sectionHeadings: {
    aboutTitle: 'About',
    coursesTitle: 'Undergraduate Programmes',
    coursesSubtitle: 'Explore courses, eligibility and fee details offered at this institution.',
    admissionTitle: 'Admission Process',
    admissionSubtitle: 'Understand the steps involved in applying to this institution.',
    campusTitle: 'Campus & Facilities',
    campusSubtitle: 'Explore the learning environment and facilities available at the institution.',
    galleryTitle: 'Campus Gallery',
    gallerySubtitle: 'Take a visual tour of the campus and academic spaces.',
    brochuresTitle: 'Brochures & Downloads',
    brochuresSubtitle: 'Official prospectus, admission guides, and fee structures.',
    locationTitle: 'Location & Contact',
    faqTitle: 'Frequently Asked Questions',
    relatedTitle: 'Explore Other Colleges',
  },
  ctaLabels: {
    enquire: 'Enquire Now',
    whatsapp: 'Chat on WhatsApp',
    apply: 'Apply Now',
    brochure: 'Download Brochure',
    directions: 'Get Directions',
  },
  defaultAdmissionSteps: [
    {
      stepNumber: 1,
      title: 'Check Eligibility',
      description: 'Review academic qualifications, required subject combinations, and minimum score criteria for your chosen programme.',
      badge: 'Step 01',
    },
    {
      stepNumber: 2,
      title: 'Entrance Examination / Merit',
      description: 'Check applicable state/national entrance exam cutoff (NEET, KCET, COMEDK) or qualifying board merit criteria.',
      badge: 'Step 02',
    },
    {
      stepNumber: 3,
      title: 'Application Submission',
      description: 'Submit your admission application along with academic marks, personal details, and course preference.',
      badge: 'Step 03',
    },
    {
      stepNumber: 4,
      title: 'Document Verification',
      description: 'Submit original academic certificates, transfer certificate, conduct certificate, and identity proofs for official validation.',
      badge: 'Step 04',
    },
    {
      stepNumber: 5,
      title: 'Admission Confirmation',
      description: 'Pay the initial booking / tuition fee instalment to reserve your seat and receive your official admission provisional letter.',
      badge: 'Step 05',
    },
  ],
  defaultFacilities: [
    { name: 'Central Library', icon: 'LibraryBig', description: 'Extensive collection of textbooks, reference volumes, research journals, and quiet study zones.', enabled: true },
    { name: 'Advanced Laboratories', icon: 'FlaskConical', description: 'Modern, well-equipped practical laboratories meeting council and university safety standards.', enabled: true },
    { name: 'Hostel Accommodation', icon: 'BedDouble', description: 'Separate secure hostel facilities for male and female students with 24/7 security and dining.', enabled: true },
    { name: 'Sports & Fitness Arena', icon: 'Trophy', description: 'Multi-sport outdoor grounds, indoor recreation courts, gymnasium, and athletic tracks.', enabled: true },
    { name: 'Cafeteria & Dining', icon: 'Utensils', description: 'Hygienic multi-cuisine food court catering nutritious meals, snacks, and beverages daily.', enabled: true },
    { name: 'Campus Transportation', icon: 'Bus', description: 'Dedicated fleet of college buses serving key transit points across the district.', enabled: true },
    { name: 'High-Speed Wi-Fi', icon: 'Wifi', description: 'High-bandwidth wireless internet connectivity accessible across academic blocks.', enabled: true },
    { name: 'Medical & Health Centre', icon: 'HeartPulse', description: 'In-house first-aid clinic, doctor on call, and emergency transport with affiliated hospital support.', enabled: true },
    { name: 'Computer & AI Labs', icon: 'Monitor', description: 'Contemporary workstation computing labs with high-speed internet and development software.', enabled: true },
    { name: 'Auditoriums & Seminar Halls', icon: 'Presentation', description: 'Acoustically engineered air-conditioned halls for guest lectures, seminars, and conferences.', enabled: true },
  ],
};

export async function GET() {
  try {
    await connectDB();
    const doc = await Settings.findOne({ key: 'college_detail_template' }).lean();
    if (!doc || !doc.value) {
      return NextResponse.json(DEFAULT_COLLEGE_TEMPLATE);
    }
    return NextResponse.json({ ...DEFAULT_COLLEGE_TEMPLATE, ...doc.value });
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const user = requireAdminToken(req);
    if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    await connectDB();
    const body = await req.json();
    const updated = await Settings.findOneAndUpdate(
      { key: 'college_detail_template' },
      {
        key: 'college_detail_template',
        value: body,
        label: 'College Detail Page Global Template Settings',
      },
      { upsert: true, new: true }
    );
    return NextResponse.json({ success: true, data: updated.value });
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
