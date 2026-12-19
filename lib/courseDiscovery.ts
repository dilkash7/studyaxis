import { CourseData } from './collegeTypes';

export type CourseLevelFilter = 'ALL' | 'UG' | 'PG' | 'Diploma';

const UG_CODES_REGEX =
  /\b(ug|undergraduate|bot|bpt|bha|bmlt|b\.?optom|b\.?tech|b\.?sc|b\.?e\.?|bba|bca|b\.?com|b\.?a\.?|mbbs|bds|b\.?pharm|pharm\.?d|bams|bhms|b\.?arch|llb|b\.?ed|bachelor)\b/i;

const PG_CODES_REGEX =
  /\b(pg|postgraduate|m\.?tech|m\.?sc|m\.?e\.?|mba|mca|m\.?com|m\.?a\.?|md|ms|mds|mpt|mot|m\.?pharm|dm|mch|phd|master)\b/i;

const DIPLOMA_CODES_REGEX =
  /\b(diploma|pg\s*diploma|gnm|d\.?pharm|dmlt|anm|certificate)\b/i;

/**
 * Clamp Admin-configured course viewport count between 1 and 8 (default 5).
 */
export function clampInitialCoursesCount(value: unknown): number {
  if (value === null || value === undefined || value === '') return 5;
  const num = Number(value);
  if (!Number.isFinite(num)) return 5;
  return Math.min(8, Math.max(1, Math.round(num)));
}

/**
 * Centralized course-level normalization without modifying MongoDB records.
 * Maps explicit bachelor codes (e.g., BOT, BPT, BHA, B.Sc, MBBS) -> 'UG',
 * postgraduate codes -> 'PG', diploma/certificate codes -> 'Diploma'.
 * Unknown course types are preserved safely without inventing 'UG'.
 */
export function resolveCourseLevel(course: Partial<CourseData>): string {
  const rawType = (course.courseType || '').trim();
  const rawLower = rawType.toLowerCase();

  if (rawLower === 'ug' || rawLower === 'undergraduate') return 'UG';
  if (rawLower === 'pg' || rawLower === 'postgraduate') return 'PG';
  if (rawLower === 'diploma') return 'Diploma';

  // Check Diploma first (so "PG Diploma" or "D.Pharm" isn't misclassified)
  const combined = `${rawType} ${course.degreeType || ''} ${course.name || ''}`;
  if (DIPLOMA_CODES_REGEX.test(combined)) {
    return 'Diploma';
  }
  if (PG_CODES_REGEX.test(combined)) {
    return 'PG';
  }
  if (UG_CODES_REGEX.test(combined)) {
    return 'UG';
  }

  return rawType || 'Other';
}

/**
 * Match a course against UG / PG / Diploma / ALL filter.
 */
export function matchesCourseLevel(course: Partial<CourseData>, level: CourseLevelFilter): boolean {
  if (level === 'ALL') return true;
  return resolveCourseLevel(course).toLowerCase() === level.toLowerCase();
}

/**
 * Match a course against search query across name, abbreviation/keywords,
 * degreeType, specialization, mainCategory/stream, and courseType.
 */
export function matchesCourseSearch(course: Partial<CourseData>, query: string): boolean {
  const q = query.trim().toLowerCase();
  if (!q) return true;

  const fields = [
    course.name,
    course.degreeType,
    course.specialization,
    course.mainCategory,
    course.stream,
    course.courseType,
  ]
    .filter(Boolean)
    .map((v) => String(v));

  if (fields.some((f) => f.toLowerCase().includes(q))) {
    return true;
  }

  // Normalized alphanumeric matching (e.g. "btech" matches "B.Tech", "bsc" matches "B.Sc")
  const qNorm = q.replace(/[^a-z0-9]/g, '');
  if (qNorm.length >= 2) {
    return fields.some((f) => f.toLowerCase().replace(/[^a-z0-9]/g, '').includes(qNorm));
  }

  return false;
}

/**
 * Sort courses respecting Admin `featured` flag first, then `displayOrder`, then `name`.
 */
export function sortCollegeCourses(courses: CourseData[]): CourseData[] {
  return [...courses].sort((a, b) => {
    const featDiff = (b.featured ? 1 : 0) - (a.featured ? 1 : 0);
    if (featDiff !== 0) return featDiff;

    const orderA =
      typeof a.displayOrder === 'number' && Number.isFinite(a.displayOrder)
        ? a.displayOrder
        : Number.MAX_SAFE_INTEGER;
    const orderB =
      typeof b.displayOrder === 'number' && Number.isFinite(b.displayOrder)
        ? b.displayOrder
        : Number.MAX_SAFE_INTEGER;
    if (orderA !== orderB) return orderA - orderB;

    return (a.name || '').localeCompare(b.name || '');
  });
}
