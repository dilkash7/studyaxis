import { NextRequest, NextResponse } from 'next/server';
import { connectDB } from '@/lib/mongodb';
import { defaultFooterSettings, normalizeFooterSettings } from '@/lib/footerSettings';
import { requireAdmin } from '@/lib/adminAuth';
import { logAdminAction } from '@/lib/adminLog';
import Settings from '@/models/Settings';

export async function GET(req: NextRequest) {
  try {
    await connectDB();
    const draftMode = new URL(req.url).searchParams.get('mode') === 'draft';
    const [footer, publishedFooter, homepage] = await Promise.all([
      Settings.findOne({ key: draftMode ? 'footerDraft' : 'footer' }).lean() as Promise<{ value?: unknown } | null>,
      draftMode ? Settings.findOne({ key: 'footer' }).lean() as Promise<{ value?: unknown } | null> : Promise.resolve(null),
      Settings.findOne({ key: 'homepage' }).lean() as Promise<{ value?: unknown } | null>,
    ]);

    const defaults = defaultFooterSettings();
    const storedValue = footer?.value ?? publishedFooter?.value;
    const storedSettings = typeof storedValue === 'object' && storedValue !== null ? storedValue as Record<string, unknown> : {};
    const homepageValue =
      typeof homepage?.value === 'object' && homepage.value !== null
        ? homepage.value as Record<string, unknown>
        : {};
    const legacySettings = {
      ...defaults,
      siteName: homepageValue.siteName || defaults.siteName,
      phone: homepageValue.phone || defaults.phone,
      whatsapp: homepageValue.whatsapp || defaults.whatsapp,
      email: homepageValue.email || defaults.email,
      address: homepageValue.address || defaults.address,
      socialLinks: {
        instagram: {
          url: homepageValue.instagramUrl || defaults.socialLinks.instagram.url,
          enabled: true,
        },
        youtube: {
          url: homepageValue.youtubeUrl || defaults.socialLinks.youtube.url,
          enabled: true,
        },
        linkedin: {
          url: homepageValue.linkedinUrl || defaults.socialLinks.linkedin.url,
          enabled: true,
        },
      },
    };

    return NextResponse.json(normalizeFooterSettings({
      ...legacySettings,
      ...storedSettings,
    }));
  } catch (error) {
    console.error('Footer settings read error:', error);
    return NextResponse.json({ error: 'Unable to load footer settings' }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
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
  if (typeof body !== 'object' || body === null || Array.isArray(body)) {
    return NextResponse.json({ error: 'Footer settings must be an object' }, { status: 400 });
  }

  try {
    const input = body as Record<string, unknown>;
    const mode = input.__mode === 'draft' ? 'draft' : 'publish';
    const settings = normalizeFooterSettings(input);
    await connectDB();
    await Settings.findOneAndUpdate(
      { key: mode === 'draft' ? 'footerDraft' : 'footer' },
      { key: mode === 'draft' ? 'footerDraft' : 'footer', value: settings, label: mode === 'draft' ? 'Footer Draft' : 'Footer Settings' },
      { upsert: true, new: true }
    );

    if (mode === 'publish') {
      await Settings.findOneAndUpdate({ key: 'footerDraft' }, { key: 'footerDraft', value: settings, label: 'Footer Draft' }, { upsert: true, new: true });
    }

    await logAdminAction({
      adminId: authorization.user.id,
      adminName: authorization.user.name,
      adminEmail: authorization.user.email,
      action: 'update',
      module: 'settings',
      description: `${mode === 'draft' ? 'Saved Footer Draft' : 'Published Footer Settings'}`,
    });

    return NextResponse.json({ success: true, mode, settings });
  } catch (error) {
    console.error('Footer settings save error:', error);
    return NextResponse.json({ error: 'Unable to save footer settings' }, { status: 500 });
  }
}
