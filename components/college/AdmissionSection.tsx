'use client';
import { CollegeDetailData, AdmissionStepData, CollegeData } from '@/lib/collegeTypes';

interface AdmissionSectionProps {
  college?: CollegeData | null;
  detail?: CollegeDetailData | null;
  title?: string;
  subtitle?: string;
  onEnquireClick?: () => void;
}

const DEFAULT_STEPS: AdmissionStepData[] = [
  {
    stepNumber: 1,
    title: 'Check Eligibility',
    description: 'Review the course-wise eligibility criteria (qualification, marks, etc.)',
    badge: '01',
  },
  {
    stepNumber: 2,
    title: 'Select Your Course',
    description: 'Explore available programmes and choose the right course for you.',
    badge: '02',
  },
  {
    stepNumber: 3,
    title: 'Submit Enquiry',
    description: 'Fill in your details to express your interest in admission.',
    badge: '03',
  },
  {
    stepNumber: 4,
    title: 'Complete Admission Requirements',
    description:
      "Follow the university's instructions, submit the required documents and complete the admission formalities.",
    badge: '04',
  },
];

export default function AdmissionSection({
  college,
  detail,
  title = 'Admissions',
  subtitle,
}: AdmissionSectionProps) {
  const collegeName = college?.name || 'this institution';
  const effectiveSubtitle =
    subtitle || `Step-by-step admission instructions for ${collegeName}.`;

  const steps: AdmissionStepData[] =
    detail?.admissionSteps && detail.admissionSteps.length > 0
      ? detail.admissionSteps
      : DEFAULT_STEPS;

  return (
    <section id="admissions" className="scroll-mt-28 sm:scroll-mt-32 space-y-4">
      <div className="pb-2 border-b border-slate-200/80">
        <h2 className="text-lg sm:text-xl font-extrabold text-[#0B2348] tracking-tight">
          {title}
        </h2>
        <p className="text-xs sm:text-sm text-slate-500 mt-0.5">{effectiveSubtitle}</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        {steps.slice(0, 5).map((step, idx) => {
          const stepNum = String(step.stepNumber || idx + 1).padStart(2, '0');
          return (
            <div
              key={idx}
              className="bg-white rounded-xl p-4 border border-slate-200/80 space-y-1.5"
            >
              <span className="inline-block text-[11px] font-bold text-[#916207] bg-[#EBA51B]/15 px-2 py-0.5 rounded">
                Step {stepNum}
              </span>
              <h3 className="text-sm font-bold text-[#0B2348] leading-snug">
                {step.title}
              </h3>
              <p className="text-xs text-slate-600 leading-relaxed">{step.description}</p>
            </div>
          );
        })}
      </div>
    </section>
  );
}
