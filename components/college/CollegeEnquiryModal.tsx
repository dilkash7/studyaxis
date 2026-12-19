'use client';

import StudyAxisEnquiryForm from '@/components/enquiry/StudyAxisEnquiryForm';

interface CollegeEnquiryModalProps {
  isOpen: boolean;
  onClose: () => void;
  collegeName: string;
  collegeCity?: string;
  initialCourseName?: string;
  availableCourses?: string[];
}

export default function CollegeEnquiryModal({ isOpen, onClose, collegeName, collegeCity = '', initialCourseName = '' }: CollegeEnquiryModalProps) {
  if (!isOpen) return null;
  return <div role="dialog" aria-modal="true" aria-label="College enquiry form" className="fixed inset-0 z-50 overflow-y-auto bg-[#0B1D3A]/70 px-3 py-5 backdrop-blur-sm sm:px-6 sm:py-10" onClick={onClose}><div className="mx-auto max-w-7xl" onClick={(event) => event.stopPropagation()}><div className="mb-3 flex justify-end"><button type="button" onClick={onClose} aria-label="Close enquiry form" className="rounded-full bg-white px-4 py-2 text-sm font-bold text-[#10264B] shadow-lg">Close</button></div><StudyAxisEnquiryForm prefilledCollege={collegeName} prefilledCity={collegeCity} initialCourse={initialCourseName} source="College Detail Enquiry" /></div></div>;
}
