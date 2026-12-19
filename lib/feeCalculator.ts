import { CourseData, FeeData, YearFeeItem } from './collegeTypes';

export interface YearCustomComponentSummary {
  name: string;
  amount: number;
  visible: boolean;
}

export interface YearFeeBreakdown {
  year: number;
  label: string;
  tuitionFee: number;
  admissionFee: number;
  otherCharges: number;
  customComponents: YearCustomComponentSummary[];
  customTotal: number;
  yearTotal: number;
}

export interface OneTimeChargeSummary {
  name: string;
  amount: number;
  refundable: boolean;
}

export interface CourseFeeSummary {
  durationYears: number;
  academicYear: string;
  annualFee: number;
  hasAnyFeeData: boolean;
  years: YearFeeBreakdown[];
  oneTimeCharges: OneTimeChargeSummary[];
  oneTimeTotal: number;
  calculatedTotalFee: number;
  isTotalOverridden: boolean;
  manualTotalOverride: number | null;
  finalCourseFee: number;
  bookingApplicable: boolean;
  bookingAmount: number;
  bookingType: 'included' | 'additional';
  bookingNotes: string;
  remainingBalance: number;
  totalPayable: number;
}

export function cleanFeeNumber(val: string | number | undefined | null): number {
  if (val === null || val === undefined || val === '') return 0;
  if (typeof val === 'number') {
    return Number.isFinite(val) && val >= 0 ? val : 0;
  }
  const trimmed = String(val).trim();
  if (!trimmed || trimmed.startsWith('-')) return 0;
  const cleaned = trimmed.replace(/[^0-9.]/g, '');
  if (!cleaned) return 0;
  const num = Number(cleaned);
  return Number.isFinite(num) && num >= 0 ? num : 0;
}

export function formatINR(num: number): string {
  return `₹${Math.round(num).toLocaleString('en-IN')}`;
}

export function getYearLabel(yr: number): string {
  if (yr === 1) return '1st Year';
  if (yr === 2) return '2nd Year';
  if (yr === 3) return '3rd Year';
  return `${yr}th Year`;
}

/**
 * Parses course duration in years (1–12). Never forces 4 years when duration or
 * yearWiseFees specifies another duration.
 */
export function parseDurationYears(
  duration?: string | null,
  yearWiseFees?: YearFeeItem[] | null,
  durationYearsOverride?: number | null,
  matrixYearCount = 0
): number {
  if (
    durationYearsOverride !== undefined &&
    durationYearsOverride !== null &&
    Number.isFinite(Number(durationYearsOverride)) &&
    Number(durationYearsOverride) >= 1
  ) {
    return Math.min(12, Math.floor(Number(durationYearsOverride)));
  }

  let parsedDuration: number | null = null;
  if (duration && typeof duration === 'string') {
    const match = duration.match(/(\d+(?:\.\d+)?)/);
    if (match) {
      const rawNum = parseFloat(match[1]);
      if (Number.isFinite(rawNum) && rawNum > 0) {
        if (duration.toLowerCase().includes('month')) {
          parsedDuration = Math.max(1, Math.min(12, Math.ceil(rawNum / 12)));
        } else {
          parsedDuration = Math.max(1, Math.min(12, Math.round(rawNum)));
        }
      }
    }
  }

  const yearWiseCount = Math.max(
    Array.isArray(yearWiseFees) ? yearWiseFees.length : 0,
    Number.isFinite(matrixYearCount) ? Math.max(0, Math.floor(matrixYearCount)) : 0
  );

  if (parsedDuration !== null && yearWiseCount > 0) {
    return Math.min(12, Math.max(parsedDuration, yearWiseCount));
  }
  if (parsedDuration !== null) {
    return parsedDuration;
  }
  if (yearWiseCount > 0) {
    return Math.min(12, yearWiseCount);
  }
  return 0;
}

/**
 * Single source of truth for calculating per-year fees, total course fee,
 * manual overrides, and booking policy across Server APIs, Admin Preview,
 * CourseFeeTab, and FeeShareImage.
 */
export function calculateCourseFeeSummary(
  fee?: Partial<FeeData> | null,
  course?: Partial<CourseData> | null
): CourseFeeSummary {
  const matrixYearCount = Math.max(
    0,
    ...(fee?.feeMatrixComponents || []).flatMap(component =>
      (component.yearWiseAmounts || []).map(yearAmount => yearAmount.year)
    )
  );
  const durationYears = parseDurationYears(
    course?.duration,
    fee?.yearWiseFees,
    fee?.durationYears,
    matrixYearCount
  );
  const annualFee = cleanFeeNumber(fee?.annualFee ?? course?.annualFee);

  const legacyOtherPerYear =
    cleanFeeNumber(fee?.developmentFee) +
    cleanFeeNumber(fee?.libraryFee) +
    cleanFeeNumber(fee?.computerLabFee) +
    cleanFeeNumber(fee?.sportsComplexFee) +
    cleanFeeNumber(fee?.hostelFee) +
    cleanFeeNumber(fee?.transportFee) +
    cleanFeeNumber(fee?.examFee) +
    cleanFeeNumber(fee?.uniformFee);

  const fallbackTuition = cleanFeeNumber(
    fee?.yearWiseFees?.[0]?.tuitionFee ??
      fee?.yearWiseFees?.[0]?.amount ??
      fee?.annualFee ??
      course?.annualFee
  );

  const years: YearFeeBreakdown[] = [];

  for (let i = 0; i < durationYears; i++) {
    const yr = i + 1;
    const row = fee?.yearWiseFees?.[i];

    const hasStructured =
      row !== undefined &&
      (row.tuitionFee !== undefined ||
        row.admissionFee !== undefined ||
        row.otherCharges !== undefined ||
        (Array.isArray(row.customComponents) && row.customComponents.length > 0));

    let tuitionFee = 0;
    let admissionFee = 0;
    let otherCharges = 0;
    const customComponents: YearCustomComponentSummary[] = [];

    if (hasStructured && row) {
      tuitionFee = cleanFeeNumber(row.tuitionFee);
      admissionFee = cleanFeeNumber(row.admissionFee);
      otherCharges = cleanFeeNumber(row.otherCharges);
      if (Array.isArray(row.customComponents)) {
        for (const comp of row.customComponents) {
          const amt = cleanFeeNumber(comp.amount);
          customComponents.push({
            name: String(comp.name || '').trim() || 'Custom Component',
            amount: amt,
            visible: comp.visible !== false,
          });
        }
      }
    } else {
      tuitionFee =
        row?.amount !== undefined && row?.amount !== ''
          ? cleanFeeNumber(row.amount)
          : fallbackTuition;
      admissionFee = 0;
      otherCharges = legacyOtherPerYear;
    }

    // Include active annual feeMatrixComponents if present
    if (Array.isArray(fee?.feeMatrixComponents)) {
      for (const comp of fee.feeMatrixComponents) {
        if (comp.active === false || comp.frequency === 'one-time') continue;
        const yrEntry = comp.yearWiseAmounts?.find(y => y.year === yr);
        const amt = cleanFeeNumber(yrEntry ? yrEntry.amount : comp.amount);
        if (amt > 0) {
          customComponents.push({
            name: comp.name,
            amount: amt,
            visible: true,
          });
        }
      }
    }

    const customTotal = customComponents
      .filter(c => c.visible)
      .reduce((sum, c) => sum + c.amount, 0);

    const yearTotal = tuitionFee + admissionFee + otherCharges + customTotal;

    years.push({
      year: yr,
      label: row?.label?.trim() || getYearLabel(yr),
      tuitionFee,
      admissionFee,
      otherCharges,
      customComponents,
      customTotal,
      yearTotal,
    });
  }

  // One-time charges (excluding bookingAmount, which is governed by Booking Policy)
  const oneTimeCharges: OneTimeChargeSummary[] = [];
  if (Array.isArray(fee?.oneTimeFeeComponents)) {
    for (const item of fee.oneTimeFeeComponents) {
      if (item.active === false) continue;
      const amt = cleanFeeNumber(item.amount);
      if (amt > 0) {
        oneTimeCharges.push({
          name: item.name,
          amount: amt,
          refundable: Boolean(item.refundable),
        });
      }
    }
  }

  if (Array.isArray(fee?.feeMatrixComponents)) {
    for (const component of fee.feeMatrixComponents) {
      if (component.active === false || component.frequency !== 'one-time') continue;
      const amount = cleanFeeNumber(
        component.yearWiseAmounts?.find(item => item.year === 1)?.amount ?? component.amount
      );
      if (amount > 0) {
        const duplicate = oneTimeCharges.some(
          item => item.name.trim().toLowerCase() === component.name.trim().toLowerCase() &&
            item.amount === amount
        );
        if (!duplicate) {
          oneTimeCharges.push({
            name: component.name.trim() || 'One-Time Fee',
            amount,
            refundable: Boolean(component.refundable),
          });
        }
      }
    }
  }

  const appFee = cleanFeeNumber(fee?.applicationFee);
  if (appFee > 0) {
    oneTimeCharges.push({
      name: 'Application Fee (One Time)',
      amount: appFee,
      refundable: false,
    });
  }

  const caution = cleanFeeNumber(fee?.cautionDeposit);
  if (caution > 0) {
    oneTimeCharges.push({
      name: 'Caution Deposit (Refundable)',
      amount: caution,
      refundable: true,
    });
  }

  const oneTimeTotal = oneTimeCharges.reduce((sum, c) => sum + c.amount, 0);
  const calculatedTotalFee =
    years.reduce((sum, y) => sum + y.yearTotal, 0) + oneTimeTotal;
  const hasRecurringFeeData = years.some(year => year.yearTotal > 0);

  const hasValidOverride =
    Boolean(fee?.isTotalOverridden) &&
    fee?.manualTotalOverride !== undefined &&
    fee?.manualTotalOverride !== null &&
    String(fee.manualTotalOverride).trim() !== '' &&
    Number.isFinite(Number(fee.manualTotalOverride)) &&
    Number(fee.manualTotalOverride) >= 0;

  const manualTotalOverride = hasValidOverride
    ? Number(fee!.manualTotalOverride)
    : null;

  const finalCourseFee =
    hasValidOverride && manualTotalOverride !== null
      ? manualTotalOverride
      : hasRecurringFeeData
      ? calculatedTotalFee
      : cleanFeeNumber(fee?.totalFee || course?.totalFee);

  // Booking Policy
  const bookingAmount = cleanFeeNumber(fee?.bookingAmount);
  const bookingApplicable = Boolean(fee?.bookingApplicable) && bookingAmount > 0;
  const bookingType: 'included' | 'additional' =
    fee?.bookingType === 'additional' ? 'additional' : 'included';
  const bookingNotes = (fee?.bookingNotes || '').trim();

  let remainingBalance = finalCourseFee;
  let totalPayable = finalCourseFee;

  if (bookingApplicable) {
    if (bookingType === 'included') {
      remainingBalance = Math.max(0, finalCourseFee - bookingAmount);
      totalPayable = finalCourseFee;
    } else {
      remainingBalance = finalCourseFee;
      totalPayable = finalCourseFee + bookingAmount;
    }
  }

  const hasAnyFeeData =
    years.some(y => y.yearTotal > 0) ||
    oneTimeTotal > 0 ||
    annualFee > 0 ||
    finalCourseFee > 0 ||
    bookingApplicable;

  return {
    durationYears,
    academicYear: fee?.academicYear?.trim() || '',
    annualFee,
    hasAnyFeeData,
    years,
    oneTimeCharges,
    oneTimeTotal,
    calculatedTotalFee,
    isTotalOverridden: hasValidOverride,
    manualTotalOverride,
    finalCourseFee,
    bookingApplicable,
    bookingAmount,
    bookingType,
    bookingNotes,
    remainingBalance,
    totalPayable,
  };
}

/**
 * Validates all monetary fields in an incoming fee payload.
 * Returns an error message string if invalid, or null if valid.
 */
export function validateFeePayload(body: Record<string, unknown>): string | null {
  const checkAmount = (val: unknown, label: string): string | null => {
    if (val === undefined || val === null || val === '') return null;
    if (typeof val === 'number') {
      if (!Number.isFinite(val) || val < 0) {
        return `${label} must be a non-negative finite number`;
      }
      return null;
    }
    if (typeof val === 'string') {
      const trimmed = val.trim();
      if (!trimmed) return null;
      if (trimmed.startsWith('-')) {
        return `${label} cannot be negative`;
      }
      const stripped = trimmed.replace(/[₹,\s]/g, '');
      const num = Number(stripped);
      if (!Number.isFinite(num) || num < 0) {
        return `${label} must be a valid non-negative number`;
      }
      return null;
    }
    return `${label} must be a number or numeric string`;
  };

  const scalarFields: [string, string][] = [
    ['bookingAmount', 'Booking Amount'],
    ['manualTotalOverride', 'Manual Total Override'],
    ['annualFee', 'Annual Fee'],
    ['totalFee', 'Total Fee'],
    ['applicationFee', 'Application Fee'],
    ['developmentFee', 'Development Fee'],
    ['libraryFee', 'Library Fee'],
    ['sportsComplexFee', 'Sports Complex Fee'],
    ['computerLabFee', 'Computer Lab Fee'],
    ['hostelFee', 'Hostel Fee'],
    ['transportFee', 'Transport Fee'],
    ['examFee', 'Exam Fee'],
    ['uniformFee', 'Uniform Fee'],
    ['cautionDeposit', 'Caution Deposit'],
  ];

  for (const [key, label] of scalarFields) {
    const err = checkAmount(body[key], label);
    if (err) return err;
  }

  if (body.durationYears !== undefined && body.durationYears !== null && body.durationYears !== '') {
    const dur = Number(body.durationYears);
    if (!Number.isFinite(dur) || dur < 1 || dur > 12) {
      return 'Duration years must be between 1 and 12';
    }
  }

  if (Array.isArray(body.yearWiseFees)) {
    for (let i = 0; i < body.yearWiseFees.length; i++) {
      const row = body.yearWiseFees[i] as Record<string, unknown>;
      if (!row || typeof row !== 'object') continue;
      for (const [k, lbl] of [
        ['amount', `Year ${i + 1} Amount`],
        ['tuitionFee', `Year ${i + 1} Tuition Fee`],
        ['admissionFee', `Year ${i + 1} Admission Fee`],
        ['otherCharges', `Year ${i + 1} Other Charges`],
      ] as const) {
        const err = checkAmount(row[k], lbl);
        if (err) return err;
      }
      if (Array.isArray(row.customComponents)) {
        for (let j = 0; j < row.customComponents.length; j++) {
          const comp = row.customComponents[j] as Record<string, unknown>;
          if (!comp || typeof comp !== 'object') continue;
          const err = checkAmount(comp.amount, `Year ${i + 1} Custom Component ${j + 1}`);
          if (err) return err;
        }
      }
    }
  }

  if (Array.isArray(body.oneTimeFeeComponents)) {
    for (let i = 0; i < body.oneTimeFeeComponents.length; i++) {
      const item = body.oneTimeFeeComponents[i] as Record<string, unknown>;
      if (!item || typeof item !== 'object') continue;
      const err = checkAmount(item.amount, `One-Time Component ${i + 1}`);
      if (err) return err;
    }
  }

  if (Array.isArray(body.feeMatrixComponents)) {
    for (let i = 0; i < body.feeMatrixComponents.length; i++) {
      const comp = body.feeMatrixComponents[i] as Record<string, unknown>;
      if (!comp || typeof comp !== 'object') continue;
      const err = checkAmount(comp.amount, `Matrix Component ${i + 1}`);
      if (err) return err;
      if (Array.isArray(comp.yearWiseAmounts)) {
        for (let j = 0; j < comp.yearWiseAmounts.length; j++) {
          const ya = comp.yearWiseAmounts[j] as Record<string, unknown>;
          if (!ya || typeof ya !== 'object') continue;
          const yErr = checkAmount(ya.amount, `Matrix Component ${i + 1} Year ${j + 1}`);
          if (yErr) return yErr;
        }
      }
    }
  }

  return null;
}
