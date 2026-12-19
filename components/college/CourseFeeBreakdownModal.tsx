'use client';
import { useEffect } from 'react';
import { X, DollarSign, Building2, Home, FileText } from 'lucide-react';
import { CourseData, FeeData, YearFeeItem } from '@/lib/collegeTypes';

interface CourseFeeBreakdownModalProps {
  isOpen: boolean;
  onClose: () => void;
  course: (CourseData & { feeData?: FeeData | null }) | null;
  collegeName: string;
  onEnquire: (courseName: string) => void;
}

function parseFormattedAmount(val: string | number | null | undefined): string | null {
  if (val === null || val === undefined || val === '') return null;
  const clean = String(val).replace(/[^0-9.]/g, '');
  const num = Number(clean);
  if (isNaN(num) || num <= 0) return null;
  return `₹${num.toLocaleString('en-IN')}`;
}

export default function CourseFeeBreakdownModal({
  isOpen,
  onClose,
  course,
  collegeName,
  onEnquire,
}: CourseFeeBreakdownModalProps) {
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isOpen) onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen || !course) return null;

  const feeData = course.feeData;
  const annualFeeFormatted = parseFormattedAmount(feeData?.annualFee);
  const totalFeeFormatted = parseFormattedAmount(feeData?.totalFee || course.totalFee);
  const hostelFeeFormatted = parseFormattedAmount(feeData?.hostelFee);
  const bookingAmountFormatted = parseFormattedAmount(feeData?.bookingAmount);
  const additionalCharges = feeData?.additionalCharges;
  const yearWiseFees = feeData?.yearWiseFees || [];

  return (
    <div
      role="dialog"
      aria-modal="true"
      className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4"
      onClick={onClose}
    >
      <div
        className="bg-white rounded-t-3xl sm:rounded-2xl max-w-lg w-full max-h-[90vh] overflow-y-auto p-6 shadow-2xl border border-slate-100 relative"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Mobile handle indicator */}
        <div className="w-12 h-1.5 bg-slate-200 rounded-full mx-auto mb-4 sm:hidden" />

        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-5 right-5 text-slate-400 hover:text-slate-600 p-1.5 rounded-full hover:bg-slate-100 transition cursor-pointer"
          aria-label="Close fee breakdown"
        >
          <X size={20} />
        </button>

        {/* Header */}
        <div className="border-b border-slate-100 pb-4 mb-5">
          <span className="text-[11px] font-bold uppercase tracking-wider text-[#916207] bg-[#EBA51B]/15 px-2.5 py-0.5 rounded-md inline-block mb-1.5">
            Transparent Fee Structure
          </span>
          <h3 className="text-xl font-black text-[#0D2348]">
            {course.name}
          </h3>
          <p className="text-xs text-slate-500 mt-0.5">
            {collegeName} • {course.duration || 'Undergraduate Programme'}
          </p>
        </div>

        {/* Fee Details List */}
        <div className="space-y-3">
          {/* 1. Annual Tuition Fee */}
          <div className="bg-slate-50 rounded-xl p-3.5 border border-slate-200/80 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-lg bg-[#EBA51B]/15 text-[#916207] flex items-center justify-center shrink-0">
                <DollarSign size={18} />
              </div>
              <div>
                <span className="block text-xs font-semibold text-slate-500">Annual Tuition Fee</span>
                <span className="text-sm font-black text-[#0D2348]">
                  {annualFeeFormatted ? `${annualFeeFormatted} / year` : 'Contact StudyAxis for fee information.'}
                </span>
              </div>
            </div>
            <span className="text-[10px] font-bold text-slate-400 uppercase">Yearly</span>
          </div>

          {/* 2. Total Programme Fee */}
          <div className="bg-slate-50 rounded-xl p-3.5 border border-slate-200/80 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-lg bg-blue-50 text-blue-700 flex items-center justify-center shrink-0">
                <Building2 size={18} />
              </div>
              <div>
                <span className="block text-xs font-semibold text-slate-500">Total Tuition Fee</span>
                <span className="text-sm font-black text-[#0D2348]">
                  {totalFeeFormatted ? `${totalFeeFormatted} (Full Programme)` : 'Contact StudyAxis for fee information.'}
                </span>
              </div>
            </div>
            <span className="text-[10px] font-bold text-slate-400 uppercase">Overall</span>
          </div>

          {/* 3. Hostel Fee (if available) */}
          {hostelFeeFormatted && (
            <div className="bg-slate-50 rounded-xl p-3.5 border border-slate-200/80 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-lg bg-emerald-50 text-emerald-700 flex items-center justify-center shrink-0">
                  <Home size={18} />
                </div>
                <div>
                  <span className="block text-xs font-semibold text-slate-500">Hostel & Accommodation</span>
                  <span className="text-sm font-black text-[#0D2348]">
                    {hostelFeeFormatted} / year (Approx.)
                  </span>
                </div>
              </div>
              <span className="text-[10px] font-bold text-emerald-700 bg-emerald-100 px-2 py-0.5 rounded-md">Optional</span>
            </div>
          )}

          {/* 4. One-time Admission / Booking Charges */}
          {bookingAmountFormatted && (
            <div className="bg-slate-50 rounded-xl p-3.5 border border-slate-200/80 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-lg bg-purple-50 text-purple-700 flex items-center justify-center shrink-0">
                  <FileText size={18} />
                </div>
                <div>
                  <span className="block text-xs font-semibold text-slate-500">Initial Seat Booking / Admission</span>
                  <span className="text-sm font-black text-[#0D2348]">
                    {bookingAmountFormatted}
                  </span>
                </div>
              </div>
              <span className="text-[10px] font-bold text-slate-400">One-Time</span>
            </div>
          )}

          {/* 5. Additional Charges (if any) */}
          {additionalCharges && (
            <div className="bg-slate-50 rounded-xl p-3.5 border border-slate-200/80 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-lg bg-amber-50 text-amber-700 flex items-center justify-center shrink-0">
                  <FileText size={18} />
                </div>
                <div>
                  <span className="block text-xs font-semibold text-slate-500">Additional Charges & University Fees</span>
                  <span className="text-xs font-bold text-slate-700">
                    {additionalCharges}
                  </span>
                </div>
              </div>
            </div>
          )}

          {/* 6. Year-wise Breakup (if available) */}
          {yearWiseFees.length > 0 && (
            <div className="pt-2">
              <span className="block text-xs font-bold text-slate-700 mb-2">Year-wise Fee Schedule:</span>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                {yearWiseFees.map((y: YearFeeItem & { year?: number }, idx: number) => {
                  const amtFormatted = parseFormattedAmount(y.amount);
                  return (
                    <div key={idx} className="bg-white p-2.5 rounded-xl border border-slate-200 text-center">
                      <span className="block text-[10px] font-bold text-slate-400 uppercase">
                        {y.label || `Year ${y.year || idx + 1}`}
                      </span>
                      <span className="text-xs font-extrabold text-[#0D2348]">
                        {amtFormatted || 'On Request'}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        {/* Modal CTAs */}
        <div className="pt-5 mt-5 border-t border-slate-100 flex items-center gap-3">
          <button
            onClick={() => {
              onClose();
              onEnquire(course.name);
            }}
            className="flex-1 py-3 px-4 rounded-xl bg-[#EBA51B] hover:bg-[#d99516] active:bg-[#c48410] text-[#0D2348] font-black text-xs shadow-sm transition cursor-pointer flex items-center justify-center gap-1.5"
          >
            <span>Enquire for {course.name}</span>
            <span className="text-sm font-bold">→</span>
          </button>

          <button
            onClick={onClose}
            className="py-3 px-4 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs transition cursor-pointer"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}
