export interface LogoConfigData {
  border?: boolean;
  background?: 'transparent' | 'white' | 'none';
  padding?: number;
  objectPosition?: string;
  scale?: number;
}

export interface ImageConfigData {
  objectPosition?: string;
  scale?: number;
}

export interface CollegeData {
  _id: string;
  name: string;
  slug?: string;
  type?: 'india' | 'abroad' | string;
  city?: string;
  state?: string;
  country?: string;
  locationId?: string;
  fees?: string;
  image?: string;
  originalImage?: string;
  logo?: string;
  originalLogo?: string;
  logoConfig?: LogoConfigData;
  imageConfig?: ImageConfigData;
  banner?: string;
  description?: string;
  established?: string;
  affiliation?: string;
  accreditation?: string;
  rating?: number;
  featured?: boolean;
  featuredOrder?: number;
  isHighlighted?: boolean;
  showLogo?: boolean;
  showLocation?: boolean;
  featuredDisplayName?: string;
  featuredShortName?: string;
  featuredSubtitle?: string;
  featuredCardImage?: string;
  originalFeaturedCardImage?: string;
  featuredCardImageConfig?: ImageConfigData;
  featuredLogo?: string;
  featuredCourses?: string[];
  courses?: string[];
  derivedCourses?: string[];
  brochureUrl?: string;
  prospectusUrl?: string;
  verified?: boolean;
  showVerifiedBadge?: boolean;
  lastVerifiedAt?: Date | string;
  metaTitle?: string;
  metaDescription?: string;
  metaKeywords?: string;
  ogImage?: string;
  phoneNumber?: string;
  email?: string;
  website?: string;
  address?: string;
  active?: boolean;
  heroConfig?: HeroConfigData;
  media?: MediaData[];
}

export interface HeroConfigData {
  coverImage?: string;
  showLogo?: boolean;
  customBadges?: string[];
  showDescription?: boolean;
  showEnquireCTA?: boolean;
  showWhatsAppCTA?: boolean;
  tagline?: string;
  admissionStatus?: string;
}

export interface CourseData {
  _id: string;
  name: string;
  slug?: string;
  description?: string;
  duration?: string;
  durationMonths?: number;
  icon?: string;
  mainCategory?: string;
  degreeType?: string;
  specialization?: string;
  collegeId: string;
  collegeName?: string;
  campusId?: string;
  campusName?: string;
  courseType?: string;
  seats?: number;
  eligibility?: string;
  entranceExam?: string;
  stream?: string;
  active?: boolean;
  featured?: boolean;
  displayOrder?: number;
  annualFee?: string;
  totalFee?: string;
  minCutoff?: number | string;
}

export interface FeeMatrixYearAmount {
  year: number; // 1, 2, 3, 4, 5
  amount: string;
}

export interface FeeMatrixComponentItem {
  _id?: string;
  name: string; // e.g. "Tuition Fee (Per Year)", "Other Charges (Per Year)"
  category?: string; // 'tuition', 'other', 'custom'
  frequency?: string; // 'annual', 'one-time', 'semester'
  yearWiseAmounts?: FeeMatrixYearAmount[];
  amount?: string;
  mandatory?: boolean;
  refundable?: boolean;
  displayOrder?: number;
  active?: boolean;
}

export interface OneTimeFeeComponentItem {
  _id?: string;
  name: string; // e.g. "Admission Fee (One Time)", "Caution Deposit (Refundable)"
  amount: string;
  refundable?: boolean;
  mandatory?: boolean;
  displayOrder?: number;
  active?: boolean;
}

export interface YearCustomComponent {
  _id?: string;
  name: string;
  amount: number | string;
  visible?: boolean;
}

export interface YearFeeItem {
  _id?: string;
  label?: string;
  amount?: string;
  tuitionFee?: number | string;
  admissionFee?: number | string;
  otherCharges?: number | string;
  customComponents?: YearCustomComponent[];
}

export interface FeeData {
  _id?: string;
  courseId: string;
  courseName?: string;
  collegeId: string;
  collegeName?: string;
  campusId?: string;
  campusName?: string;
  feeCategory?: string;
  admissionCategory?: string;
  admissionCategoryName?: string;
  categoryShortCode?: string;
  bookingAmount?: string;
  bookingApplicable?: boolean;
  bookingType?: 'included' | 'additional';
  bookingNotes?: string;
  yearWiseFees?: YearFeeItem[];
  totalFee?: string;
  calculatedTotalFee?: number;
  isTotalOverridden?: boolean;
  manualTotalOverride?: number;
  durationYears?: number;
  applicationFee?: string;
  developmentFee?: string;
  libraryFee?: string;
  sportsComplexFee?: string;
  computerLabFee?: string;
  hostelFee?: string;
  transportFee?: string;
  examFee?: string;
  uniformFee?: string;
  cautionDeposit?: string;
  scholarshipAvailable?: boolean;
  scholarshipPercentage?: number;
  scholarshipDetails?: string;
  scholarshipEligibility?: string;
  loanAvailable?: boolean;
  loanDetails?: string;
  eligibility?: string;
  minCutoff?: number;
  feeStructureImage?: string;
  feeStructurePdf?: string;
  extraInfo?: string;
  remarks?: string;
  annualFee?: string;
  additionalCharges?: string;
  academicYear?: string;
  feeMatrixComponents?: FeeMatrixComponentItem[];
  oneTimeFeeComponents?: OneTimeFeeComponentItem[];
  active?: boolean;
}

export interface PaginatedCoursesResponse {
  courses: CourseData[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

export interface MediaData {
  _id?: string;
  collegeId?: string;
  campusId?: string;
  title: string;
  description?: string;
  caption?: string;
  mediaUrl: string;
  url?: string;
  mediaType?: string;
  fileType?: string;
  active?: boolean;
  source?: {
    sourceType?: 'official' | 'admin' | 'student' | 'third-party';
  };
}

export interface BrochureData {
  _id?: string;
  collegeId?: string;
  title: string;
  description?: string;
  documentType?: string;
  fileUrl: string;
  fileName?: string;
  fileSize?: number;
  downloadCount?: number;
  academicYear?: string;
}

export interface CampusData {
  _id?: string;
  collegeId?: string;
  name: string;
  city: string;
  state?: string;
  address?: string;
  pincode?: string;
  latitude?: number;
  longitude?: number;
  phoneNumber?: string;
  email?: string;
  description?: string;
  images?: string[];
  isPrimary?: boolean;
  displayOrder?: number;
  active?: boolean;
}

export interface AdmissionStepData {
  _id?: string;
  stepNumber?: number;
  title: string;
  description: string;
  badge?: string;
}

export interface FacilityData {
  _id?: string;
  name: string;
  icon?: string;
  description?: string;
  image?: string;
  verified?: boolean;
  displayOrder?: number;
  enabled?: boolean;
}

export interface FaqData {
  _id?: string;
  question: string;
  answer: string;
  category?: string;
  enabled?: boolean;
  displayOrder?: number;
}

export interface LocationDetailsData {
  fullAddress?: string;
  city?: string;
  state?: string;
  pincode?: string;
  landmarks?: string;
  mapUrl?: string;
  latitude?: number;
  longitude?: number;
}

export interface SectionVisibilityData {
  hero?: boolean;
  quickInfo?: boolean;
  about?: boolean;
  courses?: boolean;
  admission?: boolean;
  campus?: boolean;
  gallery?: boolean;
  brochures?: boolean;
  location?: boolean;
  faq?: boolean;
  relatedColleges?: boolean;
  [key: string]: boolean | undefined;
}

export interface SectionHeadingsData {
  aboutTitle?: string;
  coursesTitle?: string;
  coursesSubtitle?: string;
  admissionTitle?: string;
  admissionSubtitle?: string;
  campusTitle?: string;
  campusSubtitle?: string;
  galleryTitle?: string;
  gallerySubtitle?: string;
  brochuresTitle?: string;
  brochuresSubtitle?: string;
  locationTitle?: string;
  faqTitle?: string;
  relatedTitle?: string;
  [key: string]: string | undefined;
}

export interface HighlightItem {
  label: string;
  value: string;
}

export interface ContentSectionItem {
  _id?: string;
  sectionType: string;
  title: string;
  content?: string;
  images?: string[];
  videos?: string[];
  active?: boolean;
}

export interface CollegeDetailData {
  _id?: string;
  collegeId: string;
  collegeName?: string;
  sectionVisibility?: SectionVisibilityData;
  sectionOrder?: string[];
  initialCoursesCount?: number;
  heroConfig?: HeroConfigData;
  sectionHeadings?: SectionHeadingsData;
  admissionSteps?: AdmissionStepData[];
  facilities?: FacilityData[];
  locationDetails?: LocationDetailsData;
  highlights?: HighlightItem[];
  sections?: ContentSectionItem[];
  faqs?: FaqData[];
  relatedCollegeIds?: string[];
  admissionStatus?: string;
}
