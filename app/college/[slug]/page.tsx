import { redirect } from 'next/navigation';
import mongoose from 'mongoose';
import { connectDB } from '@/lib/mongodb';
import College from '@/models/College';
import Course from '@/models/Course';
import Fees from '@/models/Fees';
import CollegeMedia from '@/models/CollegeMedia';
import CollegeBrochure from '@/models/CollegeBrochure';
import Campus from '@/models/Campus';
import CollegeDetail from '@/models/CollegeDetail';
import CollegeDetailPageClient from '@/components/college/CollegeDetailPageClient';

export const revalidate = 60;

export default async function CollegePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  let initialData;

  try {
    await connectDB();
    const college = await College.findOne(
      mongoose.Types.ObjectId.isValid(slug) && slug.length === 24
        ? { $or: [{ slug }, { _id: slug }], active: { $ne: false } }
      : { slug, active: { $ne: false } }
    ).lean();

    if (college) {
      if (college.slug && college.slug !== slug) redirect(`/college/${college.slug}`);
      const collegeId = college._id;
      const [courses, fees, media, brochures, campuses, detail] = await Promise.all([
        Course.find({ collegeId, active: { $ne: false } }).sort({ createdAt: -1 }).lean(),
        Fees.find({ collegeId, active: { $ne: false } }).lean(),
        CollegeMedia.find({ collegeId, active: { $ne: false } }).sort({ order: 1, createdAt: -1 }).lean(),
        CollegeBrochure.find({ collegeId, active: { $ne: false } }).sort({ createdAt: -1 }).lean(),
        Campus.find({ collegeId, active: { $ne: false } }).sort({ createdAt: -1 }).lean(),
        CollegeDetail.findOne({ collegeId }).lean(),
      ]);
      initialData = JSON.parse(JSON.stringify({ college, courses, fees, media, brochures, campuses, detail }));
    }
  } catch (error) {
    console.error('College page initial data error:', error);
  }

  return <CollegeDetailPageClient slug={slug} initialData={initialData} />;
}
