'use client';

import StudyAxisEnquiryForm from '@/components/enquiry/StudyAxisEnquiryForm';

interface IndiaEnquirySectionProps {
  prefilledCollege?: string;
  prefilledCity?: string;
}

export default function IndiaEnquirySection({ prefilledCollege = '', prefilledCity = '' }: IndiaEnquirySectionProps) {
  return <section id="enquiry" className="border-b border-[#E5E7EB] bg-[#F5F8FC] px-4 py-10 sm:px-6 lg:py-14"><StudyAxisEnquiryForm prefilledCollege={prefilledCollege} prefilledCity={prefilledCity} source="Study in India Landing Page" /></section>;
}
