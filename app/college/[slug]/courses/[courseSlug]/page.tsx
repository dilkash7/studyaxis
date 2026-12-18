import { redirect } from 'next/navigation';
import { connectDB } from '@/lib/mongodb';
import College from '@/models/College';
import Course from '@/models/Course';
import Fees from '@/models/Fees';
import CollegeBrochure from '@/models/CollegeBrochure';
import CollegeDetail from '@/models/CollegeDetail';
import CourseDetailPage, { CourseDetailPageProps } from '@/components/college/courses/CourseDetailPage';
import mongoose from 'mongoose';

export default async function CourseDetailRoute({
  params,
}: {
  params: Promise<{ slug: string; courseSlug: string }>;
}) {
  const { slug, courseSlug } = await params;

  // Detect if either parameter is a 24-character MongoDB hex ObjectId
  const isCollegeObjectId = mongoose.Types.ObjectId.isValid(slug) && slug.length === 24;
  const isCourseObjectId = mongoose.Types.ObjectId.isValid(courseSlug) && courseSlug.length === 24;

  if (isCollegeObjectId || isCourseObjectId) {
    try {
      await connectDB();
      const college = await College.findOne(
        isCollegeObjectId ? { $or: [{ slug }, { _id: slug }] } : { slug }
      ).lean();

      if (college) {
        const course = await Course.findOne(
          isCourseObjectId
            ? { collegeId: college._id, $or: [{ slug: courseSlug }, { _id: courseSlug }] }
            : { collegeId: college._id, slug: courseSlug }
        ).lean();

        if (course) {
          const targetCollegeSlug = college.slug || String(college._id);
          const targetCourseSlug = course.slug || String(course._id);

          // If either was an ObjectId, perform a permanent redirect to the SEO slug
          if (targetCollegeSlug !== slug || targetCourseSlug !== courseSlug) {
            redirect(`/college/${targetCollegeSlug}/courses/${targetCourseSlug}`);
          }
        }
      }
    } catch (err: unknown) {
      // If Next.js redirect threw NEXT_REDIRECT, rethrow it
      if ((err as Error)?.message?.includes('NEXT_REDIRECT')) {
        throw err;
      }
      console.error('Server redirect resolution error:', err);
    }
  }

  let initialData: CourseDetailPageProps['initialData'];

  try {
    await connectDB();
    const college = await College.findOne({ slug, active: true }).lean();
    if (college) {
      let course = await Course.findOne({ collegeId: college._id, slug: courseSlug, active: true }).lean();
      if (!course) {
        course = await Course.findOne({
          collegeId: college._id,
          active: true,
          $or: [
            { slug: { $regex: `^${courseSlug}$`, $options: 'i' } },
            { name: { $regex: `^${courseSlug.replace(/-/g, ' ')}$`, $options: 'i' } },
          ],
        }).lean();
      }

      if (course) {
        const [fees, brochures, collegeDetail] = await Promise.all([
          Fees.find({ courseId: course._id, active: { $ne: false } }).lean(),
          CollegeBrochure.find({
            collegeId: college._id,
            active: true,
            documentType: { $in: ['fee-structure', 'admission-brochure', 'prospectus', 'scholarship-brochure'] },
          }).lean(),
          CollegeDetail.findOne({ collegeId: college._id }).select('admissionSteps').lean(),
        ]);

        // Convert Mongoose ObjectIds/Dates into values safe for a client component.
        initialData = JSON.parse(JSON.stringify({ college, course, fees, brochures, collegeDetail }));
      }
    }
  } catch (err) {
    console.error('Course page server preload error:', err);
  }

  return <CourseDetailPage collegeSlug={slug} courseSlug={courseSlug} initialData={initialData} />;
}
