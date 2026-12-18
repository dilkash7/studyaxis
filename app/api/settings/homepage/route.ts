import { NextRequest, NextResponse } from 'next/server';
import { connectDB } from '@/lib/mongodb';
import Settings from '@/models/Settings';
import { requireAdmin } from '@/lib/adminAuth';

const DEFAULT_HOMEPAGE = {
  badge: 'ADMISSIONS OPEN 2026 – 27',
  showBadge: true,
  heroTitle: 'Your Future.\nOur Guidance.',
  heroSubtitle: 'Explore colleges, discover undergraduate courses and find the right admission opportunities in India and abroad.',
  btn1Text: 'Explore Colleges',
  btn1Link: '/india',
  btn2Text: 'Get Free Counselling',
  btn2Link: 'https://wa.me/919148528115?text=Hi%20StudyAxis%2C%20I%20would%20like%20to%20get%20free%20counselling%20for%20admission%20guidance.',
  heroImage: '',
  logoUrl: '',
  stats: [
    { value: '500+', label: 'Colleges' },
    { value: '10K+', label: 'Students' },
    { value: '15+', label: 'Countries' },
    { value: '98%', label: 'Success Rate' },
  ],
  siteName: 'StudyAxis',
  phone: '+91 98765 43210',
  whatsapp: '919876543210',
  email: 'info@studyaxis.in',
  address: 'Mangalore, Karnataka',
  instagramUrl: '',
  developerName: '',
  developerUrl: '',
};

export async function GET() {
  try {
    await connectDB();
    const settings = (await Settings.findOne({ key: 'homepage' }).lean()) as {
      value?: Record<string, unknown>;
    } | null;
    return NextResponse.json({ ...DEFAULT_HOMEPAGE, ...(settings?.value || {}) });
  } catch (error) {
    console.error('Homepage settings read error:', error);
    return NextResponse.json({ error: 'Unable to load homepage settings' }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const authorization = await requireAdmin(req);
    if (!authorization.authorized) {
      return NextResponse.json({ error: authorization.error }, { status: authorization.status });
    }
    await connectDB();
    const body = await req.json();
    await Settings.findOneAndUpdate(
      { key: 'homepage' },
      { key: 'homepage', value: body, label: 'Homepage Settings' },
      { upsert: true, new: true }
    );
    return NextResponse.json({ success: true });
  } catch (err) {
    console.error('Homepage settings save error:', err);
    return NextResponse.json({ error: 'Server error' }, { status: 500 });
  }
}
