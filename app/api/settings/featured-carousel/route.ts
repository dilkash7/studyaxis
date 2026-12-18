import { NextRequest, NextResponse } from 'next/server';
import { connectDB } from '@/lib/mongodb';
import Settings from '@/models/Settings';
import { requireAdmin } from '@/lib/adminAuth';
import { logAdminAction } from '@/lib/adminLog';

const DEFAULT_CAROUSEL_SETTINGS = {
  enabled: true,
  autoplay: true,
  autoplayInterval: 5000,
  speed: 'slow',
  transitionDuration: 900,
  pauseOnHover: true,
  pauseOnInteraction: true,
  resumeDelay: 4000,
  infiniteLoop: true,
  centerScale: 1,
  sideScale: 1,
  cardGap: 18,
  cardsDesktop: 4,
  cardsTablet: 3,
  cardsMobile: 3,
  mobileAutoplay: true,
  mobileSpeed: 'slow',
  showArrows: true,
  showPagination: true,
  reducedMotion: 'respect',
};

function normalizeSettings(value: unknown) {
  const input =
    typeof value === 'object' && value !== null && !Array.isArray(value)
      ? value as Record<string, unknown>
      : {};
  const clamp = (candidate: unknown, fallback: number, min: number, max: number) => {
    const number = Number(candidate);
    return Number.isFinite(number) ? Math.min(max, Math.max(min, Math.round(number))) : fallback;
  };

  return {
    enabled: typeof input.enabled === 'boolean' ? input.enabled : DEFAULT_CAROUSEL_SETTINGS.enabled,
    autoplay: typeof input.autoplay === 'boolean' ? input.autoplay : DEFAULT_CAROUSEL_SETTINGS.autoplay,
    autoplayInterval: clamp(input.autoplayInterval, DEFAULT_CAROUSEL_SETTINGS.autoplayInterval, 3500, 30000),
    speed: input.speed === 'normal' || input.speed === 'fast' ? input.speed : 'slow',
    transitionDuration: clamp(input.transitionDuration, DEFAULT_CAROUSEL_SETTINGS.transitionDuration, 200, 2000),
    pauseOnHover: typeof input.pauseOnHover === 'boolean' ? input.pauseOnHover : DEFAULT_CAROUSEL_SETTINGS.pauseOnHover,
    pauseOnInteraction:
      typeof input.pauseOnInteraction === 'boolean'
        ? input.pauseOnInteraction
        : DEFAULT_CAROUSEL_SETTINGS.pauseOnInteraction,
    resumeDelay: clamp(input.resumeDelay, DEFAULT_CAROUSEL_SETTINGS.resumeDelay, 500, 30000),
    infiniteLoop: typeof input.infiniteLoop === 'boolean' ? input.infiniteLoop : DEFAULT_CAROUSEL_SETTINGS.infiniteLoop,
    centerScale: 1,
    sideScale: 1,
    cardGap: clamp(input.cardGap, DEFAULT_CAROUSEL_SETTINGS.cardGap, 8, 40),
    cardsDesktop: clamp(input.cardsDesktop, DEFAULT_CAROUSEL_SETTINGS.cardsDesktop, 3, 4),
    cardsTablet: clamp(input.cardsTablet, DEFAULT_CAROUSEL_SETTINGS.cardsTablet, 3, 4),
    cardsMobile: clamp(input.cardsMobile, DEFAULT_CAROUSEL_SETTINGS.cardsMobile, 3, 3),
    mobileAutoplay: typeof input.mobileAutoplay === 'boolean' ? input.mobileAutoplay : DEFAULT_CAROUSEL_SETTINGS.mobileAutoplay,
    mobileSpeed: input.mobileSpeed === 'normal' || input.mobileSpeed === 'fast' ? input.mobileSpeed : DEFAULT_CAROUSEL_SETTINGS.mobileSpeed,
    showArrows: typeof input.showArrows === 'boolean' ? input.showArrows : DEFAULT_CAROUSEL_SETTINGS.showArrows,
    showPagination: typeof input.showPagination === 'boolean' ? input.showPagination : DEFAULT_CAROUSEL_SETTINGS.showPagination,
    reducedMotion: input.reducedMotion === 'always-animate' ? 'always-animate' : 'respect',
  };
}

export async function GET() {
  try {
    await connectDB();
    const doc = (await Settings.findOne({ key: 'featured_carousel' }).lean()) as { value?: unknown } | null;
    return NextResponse.json(normalizeSettings(doc?.value));
  } catch (error) {
    console.error('Featured carousel settings read error:', error);
    return NextResponse.json({ error: 'Unable to load carousel settings' }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const authorization = await requireAdmin(req);
    if (!authorization.authorized) {
      return NextResponse.json({ error: authorization.error }, { status: authorization.status });
    }

    let body: unknown;
    try {
      body = await req.json();
    } catch {
      return NextResponse.json({ error: 'Invalid JSON body' }, { status: 400 });
    }
    const settings = normalizeSettings(body);

    await connectDB();
    await Settings.findOneAndUpdate(
      { key: 'featured_carousel' },
      { key: 'featured_carousel', value: settings, label: 'Featured Carousel Settings' },
      { upsert: true, new: true }
    );

    await logAdminAction({
      adminId: authorization.user.id,
      adminName: authorization.user.name,
      adminEmail: authorization.user.email,
      action: 'update',
      module: 'settings',
      description: 'Updated Featured Carousel Settings',
    });

    return NextResponse.json({ success: true, settings });
  } catch (err: unknown) {
    console.error('Featured carousel settings error:', err);
    return NextResponse.json({ error: 'Server error' }, { status: 500 });
  }
}
