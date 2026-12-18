'use client';

import React, { forwardRef, useEffect, useMemo, useState } from 'react';
import QRCode from 'qrcode';
import {
  CalendarDays,
  Coins,
  GraduationCap,
  MapPin,
  Ticket,
} from 'lucide-react';
import { CollegeData, CourseData, FeeData } from '@/lib/collegeTypes';
import { calculateCourseFeeSummary, formatINR } from '@/lib/feeCalculator';
import { type FeeTemplate } from '@/lib/feeTemplates';

interface FeeShareImageProps {
  college: CollegeData;
  course: CourseData;
  fee?: FeeData | null;
  academicYear?: string;
  courseUrl?: string;
  template?: FeeTemplate;
}

const FALLBACK_TEMPLATE: FeeTemplate = {
  id: 'modern-wave',
  name: 'Modern Wave',
  description: '',
  builtIn: true,
  enabled: true,
  isDefault: true,
  background: '#F7FAFF',
  accent: '#F4B51E',
  navy: '#10294F',
  layout: 'modern',
};

function displayValue(value: string | number | undefined | null) {
  return value === undefined || value === null || String(value).trim() === ''
    ? 'On request'
    : String(value);
}

export const FeeShareImage = forwardRef<HTMLDivElement, FeeShareImageProps>(function FeeShareImage(
  { college, course, fee, academicYear, courseUrl, template = FALLBACK_TEMPLATE },
  ref,
) {
  const [qrCode, setQrCode] = useState('');
  const summary = useMemo(() => calculateCourseFeeSummary(fee, course), [fee, course]);
  const layout = template.layout || 'modern';
  const isCorporate = layout === 'corporate';
  const isMinimal = layout === 'minimal';
  const isClassic = layout === 'classic';
  const ink = isCorporate ? '#FFFFFF' : template.navy;
  const muted = isCorporate ? '#CBD5E1' : isClassic ? '#6B5A3D' : '#526174';
  const panel = isCorporate ? '#183B72' : isClassic ? '#FFF7E7' : '#F1F5F9';
  const border = isClassic ? '#B58A3A' : isCorporate ? '#3566A8' : '#D7DEE8';
  const displayAcademicYear = academicYear?.trim() || summary.academicYear;
  const location = [college.city, college.state].filter(Boolean).join(', ');
  const duration = course.duration?.trim() || (summary.durationYears ? `${summary.durationYears} Years` : '');
  const level = [course.courseType?.trim(), course.degreeType ? `(${course.degreeType})` : '']
    .filter(Boolean)
    .join(' ');
  const stream = course.mainCategory?.trim() || course.stream?.trim() || '';

  useEffect(() => {
    let cancelled = false;
    if (!courseUrl) {
      return () => { cancelled = true; };
    }
    QRCode.toDataURL(courseUrl, {
      width: 180,
      margin: 1,
      errorCorrectionLevel: 'M',
      color: { dark: '#10294F', light: '#FFFFFF' },
    }).then((dataUrl) => {
      if (!cancelled) setQrCode(dataUrl);
    }).catch(() => {
      if (!cancelled) setQrCode('');
    });
    return () => { cancelled = true; };
  }, [courseUrl]);

  const logo = college.logo || college.featuredLogo;
  const titleStyle: React.CSSProperties = {
    fontSize: '26px',
    lineHeight: 1.06,
    fontWeight: 950,
    letterSpacing: '-0.035em',
    color: ink,
    textTransform: 'uppercase',
  };
  const moneyStyle: React.CSSProperties = {
    fontSize: '26px',
    lineHeight: 1,
    fontWeight: 950,
    color: isCorporate ? '#10294F' : template.navy,
    whiteSpace: 'nowrap',
  };

  return (
    <div
      ref={ref}
      style={{
        width: '720px',
        boxSizing: 'border-box',
        overflow: 'hidden',
        position: 'relative',
        padding: isClassic ? '30px' : '26px',
        backgroundColor: template.background,
        color: ink,
        border: `3px solid ${isClassic ? '#9D6A10' : isCorporate ? '#234B80' : '#10294F'}`,
        borderRadius: isClassic ? '0' : '26px',
        fontFamily: isClassic ? 'Georgia, serif' : 'Arial, Helvetica, sans-serif',
      }}
    >
      <header style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '20px', paddingBottom: '16px', borderBottom: `1px solid ${border}` }}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/images/studyaxis-logo.png" alt="StudyAxis" crossOrigin="anonymous" style={{ width: '210px', height: 'auto', objectFit: 'contain', filter: isCorporate ? 'brightness(0) invert(1)' : 'none' }} />
        <div style={{ padding: '10px 22px', borderRadius: isClassic ? '0' : '999px', backgroundColor: template.accent, color: isCorporate ? '#10294F' : template.navy, fontSize: '17px', fontWeight: 950, letterSpacing: '0.02em', whiteSpace: 'nowrap' }}>
          FEE STRUCTURE{displayAcademicYear ? ` · ${displayAcademicYear}` : ''}
        </div>
      </header>

      <section style={{ display: 'flex', alignItems: 'center', gap: '20px', padding: '22px 0 18px', borderBottom: `1px solid ${border}` }}>
        <div style={{ width: '96px', height: '96px', flexShrink: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', border: `2px solid ${border}`, borderRadius: isClassic ? '18px' : '24px', backgroundColor: '#FFFFFF', overflow: 'hidden' }}>
          {logo ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={logo} alt={college.name} crossOrigin="anonymous" style={{ width: '88%', height: '88%', objectFit: 'contain' }} />
          ) : <span style={{ fontSize: '36px', fontWeight: 950, color: template.navy }}>{college.name?.charAt(0) || 'C'}</span>}
        </div>
        <div style={{ minWidth: 0 }}>
          <div style={{ ...titleStyle, fontSize: '27px' }}>{college.name}</div>
          {location && <div style={{ display: 'flex', alignItems: 'center', gap: '7px', marginTop: '8px', fontSize: '16px', fontWeight: 700, color: muted }}><MapPin size={19} color={template.accent} />{location}</div>}
        </div>
      </section>

      <section style={{ marginTop: '20px', padding: isMinimal ? '0 0 16px' : '18px 22px', textAlign: isMinimal ? 'left' : 'center', backgroundColor: isMinimal ? 'transparent' : template.navy, color: isMinimal ? ink : '#FFFFFF', borderRadius: isMinimal ? '0' : isClassic ? '12px' : '20px', border: isClassic ? `2px solid ${template.accent}` : isMinimal ? `4px solid ${template.navy}` : 'none' }}>
        <div style={{ fontSize: '28px', lineHeight: 1.12, fontWeight: 950 }}>{course.name}</div>
        {course.specialization && course.specialization !== course.name && <div style={{ marginTop: '7px', fontSize: '15px', fontWeight: 700, opacity: 0.9 }}>{course.specialization}</div>}
      </section>

      <section style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '12px', marginTop: '16px' }}>
        {[
          { icon: <GraduationCap size={23} />, label: level || 'Course level' },
          { icon: <CalendarDays size={22} />, label: duration || 'Duration on request' },
          { icon: <Coins size={22} />, label: stream || 'Stream on request' },
        ].map((item) => <div key={item.label} style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px', minHeight: '54px', padding: '8px 10px', borderRadius: '14px', backgroundColor: panel, color: ink, fontSize: '14px', fontWeight: 850, textAlign: 'center' }}>{item.icon}{item.label}</div>)}
      </section>

      {summary.bookingApplicable && <section style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '16px', marginTop: '16px', padding: '14px 18px', borderRadius: '16px', backgroundColor: isCorporate ? '#F4C044' : '#FFF0C6', color: isCorporate ? '#10294F' : template.navy }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', fontWeight: 950, fontSize: '16px' }}><Ticket size={25} />BOOKING AMOUNT</div>
        <div style={{ ...moneyStyle, fontSize: '25px' }}>{formatINR(summary.bookingAmount)}</div>
      </section>}

      <section style={{ marginTop: '20px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '14px', marginBottom: '10px', color: ink }}>
          <div style={{ fontSize: '17px', fontWeight: 950, letterSpacing: '0.03em' }}>YEAR-WISE FEE BREAKDOWN</div>
          <div style={{ flex: 1, height: '2px', backgroundColor: template.accent }} />
        </div>
        {summary.years.length > 0 ? <div style={{ display: 'grid', gap: '10px' }}>
          {summary.years.map((year) => <div key={year.year} style={{ display: 'grid', gridTemplateColumns: '132px 1fr', minHeight: '64px', overflow: 'hidden', border: `1px solid ${border}`, borderRadius: '15px', backgroundColor: isCorporate ? '#FFFFFF' : '#FFFFFF' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '10px', backgroundColor: isClassic ? '#10294F' : template.navy, color: '#FFFFFF', fontSize: '16px', fontWeight: 950 }}>YEAR {year.year}</div>
            <div style={{ padding: '8px 14px', color: '#10294F', fontSize: '14px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', gap: '10px', paddingBottom: '5px', borderBottom: `1px solid ${border}` }}><span>Tuition Fee</span><strong>{year.tuitionFee > 0 ? formatINR(year.tuitionFee) : '—'}</strong></div>
              <div style={{ display: 'flex', justifyContent: 'space-between', gap: '10px', paddingTop: '6px', fontWeight: 950, backgroundColor: '#FFF3D6' }}><span>Total ({year.label})</span><strong>{year.yearTotal > 0 ? formatINR(year.yearTotal) : 'On request'}</strong></div>
            </div>
          </div>)}
        </div> : <div style={{ padding: '18px', border: `1px dashed ${border}`, borderRadius: '14px', color: muted, fontSize: '13px' }}>Year-wise fees have not been published.</div>}
      </section>

      {summary.oneTimeCharges.length > 0 && <section style={{ marginTop: '14px', padding: '12px 14px', border: `1px solid ${border}`, borderRadius: '14px', fontSize: '13px', color: ink }}>
        {summary.oneTimeCharges.map((item) => <div key={`${item.name}-${item.amount}`} style={{ display: 'flex', justifyContent: 'space-between', gap: '12px', padding: '4px 0' }}><span>{item.name}</span><strong>{formatINR(item.amount)}</strong></div>)}
      </section>}

      <section style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '18px', marginTop: '18px', padding: '16px 20px', borderRadius: isClassic ? '10px' : '18px', backgroundColor: template.navy, color: '#FFFFFF' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px', fontSize: '17px', fontWeight: 950 }}><Coins size={30} color={template.accent} /><span>TOTAL COURSE FEE{summary.durationYears ? ` (${summary.durationYears} YEARS)` : ''}</span></div>
        <div style={{ ...moneyStyle, color: isCorporate ? '#10294F' : template.navy, backgroundColor: template.accent, padding: '10px 16px', borderRadius: '12px' }}>{summary.finalCourseFee > 0 ? formatINR(summary.finalCourseFee) : 'On request'}</div>
      </section>

      <footer style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '18px', marginTop: '18px', paddingTop: '14px', borderTop: `1px solid ${border}` }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          {qrCode && <div style={{ width: '70px', height: '70px', padding: '4px', backgroundColor: '#FFFFFF', borderRadius: '8px' }}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={qrCode} alt="Scan course details" style={{ width: '100%', height: '100%' }} />
          </div>}
          <div style={{ fontSize: '12px', color: muted, fontWeight: 700 }}>{qrCode ? 'Scan to view course details' : 'Course details available online'}</div>
        </div>
        <div style={{ textAlign: 'right', color: ink, fontSize: '13px', fontWeight: 950 }}>StudyAxis <span style={{ color: template.accent }}>·</span> studyaxis.in<div style={{ marginTop: '4px', color: muted, fontSize: '11px', fontWeight: 600 }}>{displayValue(college.phoneNumber)}</div></div>
      </footer>
    </div>
  );
});

