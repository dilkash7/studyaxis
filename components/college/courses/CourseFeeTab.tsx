'use client';
import React, { useState, useMemo } from 'react';
import {
  Share2,
  Download,
  Info,
  Building2,
  FileText,
  ChevronRight,
  MessageCircle,
  CheckCircle2,
  CreditCard,
} from 'lucide-react';
import { CourseData, FeeData, BrochureData } from '@/lib/collegeTypes';
import { CollegeData } from '@/lib/collegeTypes';
import { calculateCourseFeeSummary, formatINR } from '@/lib/feeCalculator';
import StudyAxisEnquiryForm from '@/components/enquiry/StudyAxisEnquiryForm';

interface CourseFeeTabProps {
  course: CourseData;
  college: CollegeData;
  fees: FeeData[];
  brochures?: BrochureData[];
  selectedFeeIndex?: number;
  onSelectFeeIndex?: (idx: number) => void;
  onShareClick: () => void;
  onEnquire: () => void;
}

export default function CourseFeeTab({
  course,
  college,
  fees,
  brochures = [],
  selectedFeeIndex: controlledFeeIndex,
  onSelectFeeIndex,
  onShareClick,
  onEnquire,
}: CourseFeeTabProps) {
  const [internalFeeIndex, setInternalFeeIndex] = useState(0);
  const selectedFeeIndex =
    controlledFeeIndex !== undefined ? controlledFeeIndex : internalFeeIndex;
  const setSelectedFeeIndex = (idx: number) => {
    setInternalFeeIndex(idx);
    onSelectFeeIndex?.(idx);
  };
  const [feeViewTab, setFeeViewTab] = useState<'year-wise' | 'components'>('year-wise');

  const activeFee: FeeData | undefined = fees[selectedFeeIndex] || fees[0];

  const summary = useMemo(
    () => calculateCourseFeeSummary(activeFee, course),
    [activeFee, course]
  );
  const durationLabel =
    summary.durationYears > 0
      ? `${summary.durationYears} ${summary.durationYears === 1 ? 'Year' : 'Years'}`
      : '';
  const academicYearLabel = summary.academicYear ? ` (${summary.academicYear})` : '';

  // Fee-related brochures from database
  const feeBrochures = brochures.filter(
    b =>
      b.documentType === 'fee-structure' ||
      b.documentType === 'admission-brochure' ||
      b.documentType === 'prospectus'
  );

  const handleWhatsAppShare = () => {
    const url = typeof window !== 'undefined' ? window.location.href : 'https://studyaxis.in';
    const feeLine =
      summary.finalCourseFee > 0
        ? `Published Total Course Fee: ${formatINR(summary.finalCourseFee)}`
        : 'Fee details have not been published.';
    const durationLine = durationLabel ? ` (${durationLabel})` : '';
    const text = encodeURIComponent(
      `Check out the fee information for *${course.name}*${durationLine}:\n${feeLine}\n${url}`
    );
    window.open(`https://api.whatsapp.com/send?text=${text}`, '_blank');
  };

  return (
    <div className="grid min-w-0 gap-6 lg:grid-cols-[minmax(0,1fr)_330px] lg:items-start">
      <div className="min-w-0 space-y-8">
      {/* Category Tabs if multiple fee quotas exist */}
      {fees.length > 1 && (
        <div className="bg-white rounded-2xl p-4 border border-slate-200/90 shadow-2xs">
          <span className="text-[10px] uppercase font-bold text-slate-400 block mb-2">
            Select Admission Category / Quota
          </span>
          <div className="flex items-center gap-2 overflow-x-auto no-scrollbar">
            {fees.map((f, idx) => (
              <button
                key={f._id || idx}
                onClick={() => setSelectedFeeIndex(idx)}
                className={`px-4 py-2 rounded-xl text-xs font-bold transition cursor-pointer shrink-0 ${
                  selectedFeeIndex === idx
                    ? 'bg-[#0D2348] text-white shadow-xs'
                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                }`}
              >
                {f.admissionCategoryName || f.feeCategory || `Quota ${idx + 1}`}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Main Fee Section */}
      <div className="bg-white rounded-3xl p-4 sm:p-8 border border-slate-200 shadow-2xs space-y-6">
        {/* Header & Subtitle */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <div className="flex items-center gap-2">
              <Building2 size={22} className="text-[#0D2348] shrink-0" />
              <h2 className="text-xl sm:text-2xl font-black text-[#0D2348] tracking-tight">
                Fee Structure{academicYearLabel}
              </h2>
            </div>
            <p className="text-xs sm:text-sm text-slate-500 mt-1">
              {durationLabel
                ? `Published fee information for ${durationLabel.toLowerCase()} of ${course.name}.`
                : `Published fee information for ${course.name}.`}
            </p>
          </div>

          {/* Quick Top Actions: Download PNG & WhatsApp */}
          {summary.hasAnyFeeData && (
            <div className="flex items-center gap-2 flex-wrap">
              <button
                onClick={onShareClick}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-[#0D2348] text-[#0D2348] hover:bg-[#0D2348] hover:text-white text-xs font-black transition cursor-pointer"
              >
                <Download size={14} />
                <span>Download PNG</span>
              </button>
              <button
                onClick={handleWhatsAppShare}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#25D366] hover:bg-[#1fb857] text-white text-xs font-black transition cursor-pointer"
              >
                <MessageCircle size={14} />
                <span>Share on WhatsApp</span>
              </button>
            </div>
          )}
        </div>

        {summary.hasAnyFeeData && <div className="grid gap-3 sm:grid-cols-2">
          {summary.bookingApplicable && <div className="rounded-2xl bg-emerald-50 p-4"><span className="block text-xs font-bold text-emerald-800">Booking Amount</span><strong className="mt-1 block text-2xl font-black text-emerald-800">{formatINR(summary.bookingAmount)}</strong></div>}
          {summary.finalCourseFee > 0 && <div className="rounded-2xl bg-blue-50 p-4"><span className="block text-xs font-bold text-[#10294F]">Total Course Fee{durationLabel ? ` (${durationLabel})` : ''}</span><strong className="mt-1 block text-2xl font-black text-[#12489A]">{formatINR(summary.finalCourseFee)}</strong></div>}
        </div>}

        {/* View Toggle: [Year-wise Fee] [Fee Components] */}
        <div className="flex items-center gap-2 border-b border-slate-100 pb-4">
          <button
            onClick={() => setFeeViewTab('year-wise')}
            className={`px-4 py-2 rounded-xl text-xs font-black transition cursor-pointer ${
              feeViewTab === 'year-wise'
                ? 'bg-[#0D2348] text-white shadow-xs'
                : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
            }`}
          >
            Year-wise Fee
          </button>
          <button
            onClick={() => setFeeViewTab('components')}
            className={`px-4 py-2 rounded-xl text-xs font-black transition cursor-pointer ${
              feeViewTab === 'components'
                ? 'bg-[#0D2348] text-white shadow-xs'
                : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
            }`}
          >
            Fee Summary
          </button>
        </div>

        {summary.hasAnyFeeData ? (
          <div className="space-y-6">
            {summary.years.length === 0 ? (
              <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4 space-y-3">
                {summary.annualFee > 0 && (
                  <div className="flex items-center justify-between gap-3">
                    <span className="text-sm font-bold text-slate-700">Annual Fee</span>
                    <span className="text-base font-black text-[#0D2348]">
                      {formatINR(summary.annualFee)}
                    </span>
                  </div>
                )}
                <p className="text-sm text-slate-700">
                  A year-wise fee total cannot be calculated because the course duration or annual breakdown has not been published.
                </p>
              </div>
            ) : feeViewTab === 'year-wise' ? (
              <>
                {/* Mobile Single-Column Stacked Year Cards (Zero Horizontal Overflow) */}
                <div className="space-y-3 sm:hidden">
                  {summary.years.map(yr => (
                    <div
                      key={yr.year}
                      className="rounded-2xl border border-slate-200 bg-slate-50/70 p-4 space-y-2.5"
                    >
                      <div className="flex items-center justify-between border-b border-slate-200 pb-2">
                        <span className="text-sm font-black text-[#0D2348]">{yr.label}</span>
                        <span className="text-sm font-black text-[#0D2348]">
                          {yr.yearTotal > 0 ? formatINR(yr.yearTotal) : 'Contact for Fees'}
                        </span>
                      </div>
                      <div className="space-y-1.5 text-xs">
                        <div className="flex justify-between text-slate-700">
                          <span>Tuition Fee</span>
                          <span className="font-bold text-slate-900">
                            {yr.tuitionFee > 0 ? formatINR(yr.tuitionFee) : '—'}
                          </span>
                        </div>
                        {yr.admissionFee > 0 && (
                          <div className="flex justify-between text-slate-700">
                            <span>Admission Fee</span>
                            <span className="font-bold text-slate-900">
                              {formatINR(yr.admissionFee)}
                            </span>
                          </div>
                        )}
                        {yr.otherCharges > 0 && (
                          <div className="flex justify-between text-slate-700">
                            <span>Other Charges</span>
                            <span className="font-bold text-slate-900">
                              {formatINR(yr.otherCharges)}
                            </span>
                          </div>
                        )}
                        {yr.customComponents
                          .filter(c => c.visible && c.amount > 0)
                          .map((c, cIdx) => (
                            <div key={cIdx} className="flex justify-between text-slate-700">
                              <span>{c.name}</span>
                              <span className="font-bold text-slate-900">
                                {formatINR(c.amount)}
                              </span>
                            </div>
                          ))}
                      </div>
                    </div>
                  ))}
                </div>

                <div className="hidden overflow-hidden rounded-2xl border border-slate-200 sm:block">
                  <div className="grid grid-cols-[1.1fr_repeat(3,minmax(0,1fr))] bg-slate-100 px-4 py-3 text-xs font-black text-[#10294F]">
                    <span>Year</span><span className="text-right">Tuition Fee</span><span className="text-right">Other Fees</span><span className="text-right">Total (Per Year)</span>
                  </div>
                  {summary.years.map(yr => {
                    const otherFees = yr.admissionFee + yr.otherCharges + yr.customTotal;
                    return <div key={yr.year} className="grid grid-cols-[1.1fr_repeat(3,minmax(0,1fr))] items-center border-t border-slate-100 px-4 py-4 text-sm"><span className="font-bold text-[#10294F]">{yr.label}</span><span className="text-right font-semibold text-slate-700">{yr.tuitionFee > 0 ? formatINR(yr.tuitionFee) : '—'}</span><span className="text-right font-semibold text-slate-700">{otherFees > 0 ? formatINR(otherFees) : '—'}</span><span className="rounded-lg bg-[#FFF5D8] py-2 text-right font-black text-[#10294F]">{yr.yearTotal > 0 ? formatINR(yr.yearTotal) : 'On Request'}</span></div>;
                  })}
                </div>

                {/* Vertical year cards keep every fee component readable without horizontal scrolling. */}
                <div className="hidden space-y-3">
                  {summary.years.map(yr => {
                    const rows = [
                      yr.tuitionFee > 0 && ['Tuition Fee', formatINR(yr.tuitionFee)],
                      yr.admissionFee > 0 && ['Admission Fee', formatINR(yr.admissionFee)],
                      yr.otherCharges > 0 && ['Other Charges', formatINR(yr.otherCharges)],
                      ...yr.customComponents.filter(c => c.visible && c.amount > 0).map(c => [c.name, formatINR(c.amount)]),
                    ].filter(Boolean) as string[][];
                    return <section key={yr.year} className="rounded-2xl border border-slate-200 bg-white overflow-hidden">
                      <div className="flex items-center justify-between gap-3 bg-[#10294F] px-4 py-3 text-white">
                        <span className="text-sm font-black uppercase tracking-wide">{yr.label}</span>
                        <span className="text-base font-black text-[#F4C044]">{yr.yearTotal > 0 ? formatINR(yr.yearTotal) : 'On Request'}</span>
                      </div>
                      <div className="divide-y divide-slate-100 px-4">
                        {rows.length > 0 ? rows.map(([label, amount]) => <div key={label} className="flex items-center justify-between gap-4 py-3 text-sm"><span className="text-slate-600">{label}</span><span className="font-bold text-slate-900">{amount}</span></div>) : <p className="py-4 text-sm text-slate-500">No itemized fee components have been published for this year.</p>}
                      </div>
                    </section>;
                  })}
                </div>
              </>
            ) : (
              /* Fee Summary / Components View */
              <div className="border border-slate-200 rounded-2xl overflow-hidden shadow-2xs divide-y divide-slate-100">
                <div className="p-4 bg-slate-50 flex items-center justify-between font-black text-xs text-[#0D2348]">
                  <span>Academic Year / Item</span>
                  <span>Amount</span>
                </div>
                {summary.years.map(yr => (
                  <div
                    key={yr.year}
                    className="p-4 flex items-center justify-between text-xs font-semibold"
                  >
                    <span className="text-slate-700">{yr.label} Total</span>
                    <span className="font-bold text-[#0D2348]">
                      {yr.yearTotal > 0 ? formatINR(yr.yearTotal) : 'Contact for Fees'}
                    </span>
                  </div>
                ))}
                {summary.oneTimeCharges.map((item, idx) => (
                  <div
                    key={idx}
                    className="p-4 flex items-center justify-between text-xs font-semibold"
                  >
                    <span className="text-slate-700">{item.name}</span>
                    <span className="font-bold text-[#0D2348]">{formatINR(item.amount)}</span>
                  </div>
                ))}
              </div>
            )}

            {/* One-Time Charges Table */}
            {summary.oneTimeCharges.length > 0 && (
              <div className="space-y-2">
                <h3 className="text-xs font-black uppercase tracking-wider text-slate-500">
                  One-Time / Additional Institutional Charges
                </h3>
                <div className="border border-slate-200 rounded-2xl overflow-hidden shadow-2xs">
                  <table className="w-full text-left text-xs sm:text-sm border-collapse">
                    <tbody className="divide-y divide-slate-100 text-slate-700">
                      {summary.oneTimeCharges.map((item, idx) => (
                        <tr key={idx} className="hover:bg-slate-50/50">
                          <td className="py-3 px-4 font-medium text-slate-800">
                            {item.name}
                          </td>
                          <td className="py-3 px-4 text-right font-black text-slate-900">
                            {formatINR(item.amount)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* Total Course Fee Summary Card */}
            {summary.finalCourseFee > 0 && (
              <div className="rounded-2xl border-2 border-[#0D2348]/15 bg-gradient-to-br from-slate-50 to-amber-50/40 p-4 sm:p-5 space-y-3">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div>
                    <span className="text-[11px] font-black uppercase tracking-wider text-slate-500 block">
                      {summary.isTotalOverridden
                        ? 'Final Payable Course Fee'
                        : durationLabel
                          ? `Total Course Fee (${durationLabel})`
                          : 'Total Course Fee'}
                    </span>
                    {summary.isTotalOverridden && summary.calculatedTotalFee > 0 && (
                      <span className="text-xs text-slate-500 mt-0.5 block">
                        Calculated Component Total:{' '}
                        <span className="line-through font-semibold">
                          {formatINR(summary.calculatedTotalFee)}
                        </span>{' '}
                        <span className="inline-block px-1.5 py-0.5 rounded bg-amber-100 text-amber-800 text-[10px] font-bold">
                          Special Package / Adjusted
                        </span>
                      </span>
                    )}
                  </div>
                  <div className="text-2xl sm:text-3xl font-black text-[#0D2348]">
                    {formatINR(summary.finalCourseFee)}
                  </div>
                </div>
              </div>
            )}

            {/* Booking Amount Policy Card (Only shown when bookingApplicable && bookingAmount > 0) */}
            {summary.bookingApplicable && (
              <div className="rounded-2xl border border-emerald-200 bg-emerald-50/60 p-4 sm:p-5 space-y-3">
                <div className="flex items-center gap-2">
                  <CreditCard size={18} className="text-emerald-700 shrink-0" />
                  <h3 className="text-sm font-black text-emerald-950">
                    Seat Booking &amp; Payment Breakdown
                  </h3>
                  <span className="ml-auto px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase bg-emerald-100 text-emerald-800 border border-emerald-200">
                    {summary.bookingType === 'included'
                      ? 'Included in Course Fee'
                      : 'Additional Booking Charge'}
                  </span>
                </div>

                {summary.finalCourseFee > 0 ? (
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div className="bg-white rounded-xl p-3 border border-emerald-100">
                      <span className="text-[10px] font-bold uppercase text-slate-400 block">
                        Booking Amount
                      </span>
                      <span className="text-base font-black text-emerald-700">
                        {formatINR(summary.bookingAmount)}
                      </span>
                    </div>

                    {summary.bookingType === 'included' ? (
                      <>
                        <div className="bg-white rounded-xl p-3 border border-emerald-100">
                          <span className="text-[10px] font-bold uppercase text-slate-400 block">
                            Remaining Course Fee
                          </span>
                          <span className="text-base font-black text-[#0D2348]">
                            {formatINR(summary.remainingBalance)}
                          </span>
                        </div>
                        <div className="bg-white rounded-xl p-3 border border-emerald-100">
                          <span className="text-[10px] font-bold uppercase text-slate-400 block">
                            Total Course Fee
                          </span>
                          <span className="text-base font-black text-[#0D2348]">
                            {formatINR(summary.totalPayable)}
                          </span>
                        </div>
                      </>
                    ) : (
                      <>
                        <div className="bg-white rounded-xl p-3 border border-emerald-100">
                          <span className="text-[10px] font-bold uppercase text-slate-400 block">
                            Course Fee
                          </span>
                          <span className="text-base font-black text-[#0D2348]">
                            {formatINR(summary.remainingBalance)}
                          </span>
                        </div>
                        <div className="bg-white rounded-xl p-3 border border-emerald-100">
                          <span className="text-[10px] font-bold uppercase text-slate-400 block">
                            Total Payable (Fee + Booking)
                          </span>
                          <span className="text-base font-black text-[#0D2348]">
                            {formatINR(summary.totalPayable)}
                          </span>
                        </div>
                      </>
                    )}
                  </div>
                ) : (
                  <p className="text-sm text-emerald-900">
                    The booking amount is published, but the course total and remaining balance are not available.
                  </p>
                )}

                {summary.bookingNotes && (
                  <p className="text-xs text-emerald-900 flex items-start gap-1.5 pt-1">
                    <CheckCircle2 size={14} className="text-emerald-600 shrink-0 mt-0.5" />
                    <span>{summary.bookingNotes}</span>
                  </p>
                )}
              </div>
            )}

            {/* Note Disclaimer Box */}
            <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 text-xs text-slate-600 flex items-start gap-2.5">
              <Info size={16} className="text-[#0D2348] shrink-0 mt-0.5" />
              <p className="leading-relaxed">
                <strong>Note:</strong> {activeFee?.remarks || 'Fees are indicative and may vary. Please contact the institution for the latest fee details.'}
                {summary.academicYear && ` The published fee record is for ${summary.academicYear}.`}
              </p>
            </div>

            {(activeFee?.loanAvailable || activeFee?.hostelFee || activeFee?.transportFee || feeBrochures.some(b => b.documentType === 'fee-structure')) && <div className="flex flex-col gap-3 border-t border-slate-100 pt-4 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex flex-wrap items-center gap-4 text-sm font-semibold text-[#10294F]">
                {activeFee?.loanAvailable && <span>▣ Bank Loan Available</span>}
                {activeFee?.hostelFee && <span>▤ Hostel Assistance</span>}
                {activeFee?.transportFee && <span>Transport: {formatINR(Number(String(activeFee.transportFee).replace(/[^0-9.]/g, '')) || 0)}</span>}
              </div>
              {(activeFee?.feeStructurePdf || feeBrochures.find(b => b.documentType === 'fee-structure')) && <a href={activeFee?.feeStructurePdf || feeBrochures.find(b => b.documentType === 'fee-structure')?.fileUrl} target="_blank" rel="noreferrer" className="inline-flex items-center justify-center gap-2 rounded-xl border border-[#10294F] px-4 py-3 text-xs font-black text-[#10294F] transition hover:bg-[#10294F] hover:text-white"><Download size={15} /> Download Fee Structure (PDF)</a>}
            </div>}

            {/* Bottom Actions */}
            <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-2">
              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 w-full sm:w-auto">
                <button
                  onClick={onShareClick}
                  className="w-full sm:w-auto px-5 py-3 rounded-xl border-2 border-[#0D2348] text-[#0D2348] hover:bg-[#0D2348] hover:text-white font-black text-xs transition flex items-center justify-center gap-2 cursor-pointer"
                >
                  <Share2 size={15} />
                  <span>Download PNG / Share</span>
                </button>
                <button
                  onClick={handleWhatsAppShare}
                  className="w-full sm:w-auto px-5 py-3 rounded-xl border-2 border-[#25D366] text-[#128C7E] hover:bg-emerald-50 font-black text-xs transition flex items-center justify-center gap-2 cursor-pointer"
                >
                  <MessageCircle size={15} className="text-[#25D366]" />
                  <span>Share on WhatsApp</span>
                </button>
              </div>

              <button
                onClick={onEnquire}
                className="w-full sm:w-auto px-7 py-3.5 rounded-xl bg-[#EBA51B] hover:bg-[#d99516] active:bg-[#c48410] text-[#0D2348] font-black text-xs shadow-xs hover:shadow-md transition flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <span>Enquire Now</span>
                <ChevronRight size={16} />
              </button>
            </div>
          </div>
        ) : (
          <div className="text-center py-12 bg-slate-50 rounded-2xl border border-dashed border-slate-200 p-6 space-y-3">
            <Info size={32} className="mx-auto text-slate-400" />
            <h3 className="text-base font-bold text-slate-800">Fee Schedule on Request</h3>
            <p className="text-xs text-slate-500 max-w-sm mx-auto">
              Contact StudyAxis for verified quota fee details, payment schedules, and admission assistance.
            </p>
            <button
              onClick={onEnquire}
              className="px-5 py-2.5 rounded-xl bg-[#EBA51B] text-[#0D2348] text-xs font-black hover:bg-[#d99516] transition cursor-pointer"
            >
              Enquire for Fee Breakdown
            </button>
          </div>
        )}
      </div>

      {/* Official Course Documents / Brochures */}
      {feeBrochures.length > 0 && (
        <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200 shadow-2xs space-y-4">
          <div className="flex items-center gap-2">
            <FileText size={20} className="text-[#0D2348]" />
            <h3 className="text-base font-black text-[#0D2348]">
              Course Documents &amp; Downloads
            </h3>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {feeBrochures.map(b => (
              <a
                key={b._id}
                href={b.fileUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-between p-3.5 rounded-2xl border border-slate-200 bg-slate-50 hover:bg-slate-100 transition group"
              >
                <div className="min-w-0 flex-1 pr-3">
                  <span className="text-xs font-bold text-slate-800 block truncate group-hover:text-[#0D2348]">
                    {b.title}
                  </span>
                  <span className="text-[10px] text-slate-400 uppercase font-semibold">
                    PDF • Verified Official
                  </span>
                </div>
                <Download size={15} className="text-[#0D2348] shrink-0" />
              </a>
            ))}
          </div>
        </div>
      )}
      </div>
      <StudyAxisEnquiryForm compact prefilledCollege={college.name} prefilledCity={college.city} initialCourse={course.name} source="Course Fee Enquiry" />
    </div>
  );
}
