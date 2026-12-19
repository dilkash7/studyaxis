import mongoose from 'mongoose';
import { NextRequest, NextResponse } from 'next/server';
import { connectDB } from '@/lib/mongodb';
import User from '@/models/User';
import Student from '@/models/Student';
import College from '@/models/College';
import Course from '@/models/Course';
import Application from '@/models/Application';
import Lead from '@/models/Lead';
import StudentDocument from '@/models/StudentDocument';
import { requireStudentAuth } from '@/lib/studentAuth';

export const dynamic = 'force-dynamic';

export async function GET(req: NextRequest) {
  try {
    const auth = await requireStudentAuth(req);
    if (!auth) {
      return NextResponse.json({ error: 'Unauthorized or session expired.' }, { status: 401 });
    }

    const { user, student } = auth;
    await connectDB();

    // 1. Fetch Shortlisted Colleges
    const savedCollegeIds = Array.isArray(student.savedColleges)
      ? student.savedColleges.filter((id: any) => mongoose.isValidObjectId(id))
      : [];

    const savedColleges = savedCollegeIds.length > 0
      ? await College.find({ _id: { $in: savedCollegeIds } })
          .select('name city state slug image logo rating accreditation type')
          .lean()
      : [];

    // 2. Fetch Shortlisted Courses
    const savedCourseIds = Array.isArray(student.savedCourses)
      ? student.savedCourses.filter((id: any) => mongoose.isValidObjectId(id))
      : [];

    const savedCourses = savedCourseIds.length > 0
      ? await Course.find({ _id: { $in: savedCourseIds } })
          .select('name degreeType duration eligibility collegeId collegeName')
          .lean()
      : [];

    // 3. Fetch Enquiries / Leads linked to student's verified email or phone
    const enquiries = await Lead.find({
      $or: [
        { email: student.email },
        { phone: student.phone },
      ]
    })
      .sort({ createdAt: -1 })
      .lean();

    const activeEnquiriesCount = enquiries.filter(e => !['Admitted', 'Lost', 'Paid'].includes(e.status)).length;

    // 4. Fetch Applications
    const applications = await Application.find({
      $or: [
        { userId: user._id },
        { email: student.email },
        { phone: student.phone },
      ]
    })
      .populate('college', 'name city slug image')
      .sort({ createdAt: -1 })
      .lean();

    const applicationsInProgressCount = applications.filter(a => !['Enrolled', 'Cancelled', 'Rejected'].includes(a.status)).length;

    // 5. Fetch Documents count & verified status
    const documents = await StudentDocument.find({ studentId: student._id }).lean();
    const verifiedDocsCount = documents.filter(d => d.verificationStatus === 'Verified').length;

    // 6. Calculate Admission Journey Progress
    // Stage 1: Account Created -> always true
    // Stage 2: Profile Completed -> checks DOB, gender, 10th/12th
    const isProfileCompleted = !!(
      student.personalProfile?.dateOfBirth &&
      student.personalProfile?.gender &&
      student.academicProfile?.tenthBoard &&
      student.academicProfile?.twelfthBoard
    );
    // Stage 3: Colleges Shortlisted -> savedColleges.length > 0
    const isCollegesShortlisted = savedColleges.length > 0;
    // Stage 4: Counselling Requested -> enquiry of type callback/counselling exists
    const isCounsellingRequested = enquiries.some(e => e.callbackRequested || e.source?.includes('Counselling'));
    // Stage 5: Application Submitted -> applications.length > 0
    const isApplicationSubmitted = applications.length > 0;

    const admissionJourney = [
      { id: 1, label: 'Account Created', completed: true, timestamp: student.createdAt },
      { id: 2, label: 'Profile Completed', completed: isProfileCompleted, description: isProfileCompleted ? 'Profile 100% Complete' : 'Complete personal & academic info' },
      { id: 3, label: 'Colleges Shortlisted', completed: isCollegesShortlisted, count: savedColleges.length, description: `${savedColleges.length} colleges saved` },
      { id: 4, label: 'Counselling Requested', completed: isCounsellingRequested, description: isCounsellingRequested ? 'Counselling session active' : 'Request expert 1-on-1 guidance' },
      { id: 5, label: 'Application Submitted', completed: isApplicationSubmitted, count: applications.length, description: isApplicationSubmitted ? `${applications.length} application(s) submitted` : 'Submit to shortlisted colleges' },
    ];

    // 7. Recent Activity Timeline
    const recentActivity: any[] = [];

    // Add recent saved colleges
    savedColleges.slice(0, 2).forEach((c: any) => {
      recentActivity.push({
        id: `saved-${c._id}`,
        type: 'save',
        title: `Saved ${c.name}`,
        subtitle: `${c.city || 'India'}`,
        timestamp: c.createdAt || student.updatedAt,
      });
    });

    // Add recent enquiries
    enquiries.slice(0, 2).forEach((e: any) => {
      recentActivity.push({
        id: `enq-${e._id}`,
        type: 'enquiry',
        title: `Submitted an enquiry for ${e.course || e.college || 'Admission'}`,
        subtitle: `Status: ${e.status}`,
        timestamp: e.createdAt,
      });
    });

    // Add recent applications
    applications.slice(0, 2).forEach((a: any) => {
      recentActivity.push({
        id: `app-${a._id}`,
        type: 'application',
        title: `Application for ${a.course || 'Degree'} at ${a.collegeName || 'Institution'}`,
        subtitle: `Current Status: ${a.status}`,
        timestamp: a.createdAt,
      });
    });

    // Add recent documents
    documents.slice(0, 2).forEach((d: any) => {
      recentActivity.push({
        id: `doc-${d._id}`,
        type: 'document',
        title: `Uploaded ${d.documentCategory}`,
        subtitle: `Status: ${d.verificationStatus}`,
        timestamp: d.createdAt,
      });
    });

    recentActivity.sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());

    // 8. Fetch Recommended Colleges (top featured or accredited colleges)
    const recommendedColleges = await College.find({ featured: true })
      .select('name city state slug image logo rating accreditation type')
      .limit(3)
      .lean();

    return NextResponse.json({
      success: true,
      student: {
        id: student._id,
        fullName: student.fullName,
        email: student.email,
        phone: student.phone,
        emailVerified: student.emailVerified,
        phoneVerified: student.phoneVerified,
        avatarUrl: student.personalProfile?.avatarUrl,
        accountStatus: student.accountStatus,
        passwordMustChange: student.passwordMustChange,
      },
      stats: {
        savedColleges: savedColleges.length,
        savedCourses: savedCourses.length,
        activeEnquiries: activeEnquiriesCount,
        applicationsInProgress: applicationsInProgressCount,
        totalDocuments: documents.length,
        verifiedDocuments: verifiedDocsCount,
      },
      admissionJourney,
      recentActivity: recentActivity.slice(0, 5),
      recommendedColleges,
      savedColleges,
      savedCourses,
      applications,
      enquiries,
    });
  } catch (err: any) {
    console.error('Student Dashboard API Error:', err);
    return NextResponse.json({ error: 'Failed to load dashboard data.' }, { status: 500 });
  }
}
