'use client';

import { Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import Navbar from '@/components/frontend/Navbar';
import Footer from '@/components/frontend/Footer';
import StudyAxisEnquiryForm from '@/components/enquiry/StudyAxisEnquiryForm';

export default function EnquiryPage() {
  return <Suspense fallback={<div className="min-h-screen bg-[#F5F8FC]" />}><EnquiryPageContent /></Suspense>;
}

function EnquiryPageContent() {
  const params = useSearchParams();
  return <div className="min-h-screen bg-[#F5F8FC] text-[#10264B]"><Navbar /><main className="px-4 py-10 sm:px-6 lg:py-16"><StudyAxisEnquiryForm prefilledCollege={params.get('college') || ''} prefilledCity={params.get('city') || ''} initialCourse={params.get('course') || ''} source="Dedicated Enquiry Page" /></main><Footer /></div>;
}
