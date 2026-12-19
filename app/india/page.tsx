import { connectDB } from '@/lib/mongodb';
import College from '@/models/College';
import Settings from '@/models/Settings';
import IndiaPageClient from '@/components/india/IndiaPageClient';
import { CarouselSettings, College as FeaturedCollege, DEFAULT_SETTINGS } from '@/components/india/FeaturedCollegesSection';

// Keep the public page fast while allowing admin-published college changes to refresh regularly.
export const revalidate = 60;

export default async function IndiaPage() {
  let colleges: FeaturedCollege[] = [];
  let carouselSettings: CarouselSettings = DEFAULT_SETTINGS;
  try {
    await connectDB();
    const [collegeDocs, settingsDoc] = await Promise.all([
      College.find({ type: 'india', active: true, featured: true }).sort({ featuredOrder: 1, createdAt: -1 }).limit(24).lean(),
      Settings.findOne({ key: 'featured_carousel' }).select('value').lean(),
    ]);
    colleges = JSON.parse(JSON.stringify(collegeDocs));
    const savedSettings = settingsDoc?.value;
    if (savedSettings && typeof savedSettings === 'object' && !Array.isArray(savedSettings)) {
      carouselSettings = { ...DEFAULT_SETTINGS, ...(savedSettings as Partial<CarouselSettings>), centerScale: 1, sideScale: 1, cardsDesktop: 4, cardsMobile: 3 };
    }
  } catch (error) {
    console.error('India page initial data error:', error);
  }
  return <IndiaPageClient initialColleges={colleges} initialCarouselSettings={carouselSettings} />;
}
