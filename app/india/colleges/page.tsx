'use client';
import { useState, useEffect, useMemo, Suspense } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { useHomepageSettings } from '@/components/frontend/useHomepageSettings';
import axios from 'axios';
import Navbar from '@/components/frontend/Navbar';
import Footer from '@/components/frontend/Footer';
import {
  Search,
  MapPin,
  SlidersHorizontal,
  X,
  Building2,
  CheckCircle2,
  ExternalLink,
  Send,
  RotateCcw,
  Filter,
  Phone,
  ChevronDown,
  ChevronLeft,
  ChevronRight
} from 'lucide-react';
import { buildWhatsAppURL } from '@/lib/whatsapp';

interface College {
  _id: string;
  name: string;
  slug?: string;
  city?: string;
  state?: string;
  image?: string;
  logo?: string;
  affiliation?: string;
  accreditation?: string;
  established?: string;
  courses?: string[];
  featured?: boolean;
  verified?: boolean;
  fees?: string;
  description?: string;
  createdAt?: string;
}

interface DBCourse {
  _id: string;
  name: string;
  collegeId?: string;
  mainCategory?: string;
  degreeType?: string;
  courseType?: string;
}

const CITIES = [
  'All Cities',
  'Mangalore',
  'Bangalore',
  'Mysore',
  'Manipal',
  'Chennai',
  'Coimbatore',
  'Kochi',
  'Hyderabad',
  'Delhi NCR',
  'Pune'
];

const CATEGORIES = [
  { label: 'All Categories', value: '' },
  { label: 'Engineering & Technology', value: 'engineering' },
  { label: 'Medical (MBBS/BDS)', value: 'medical' },
  { label: 'Allied Health Sciences', value: 'allied' },
  { label: 'Computer Applications (BCA)', value: 'computer' },
  { label: 'Management & Commerce', value: 'management' },
  { label: 'Pharmacy', value: 'pharmacy' },
  { label: 'Science & Arts', value: 'science' },
];

const INSTITUTION_TYPES = [
  { label: 'All Types', value: '' },
  { label: 'Deemed University', value: 'deemed' },
  { label: 'Autonomous College', value: 'autonomous' },
  { label: 'Private Institute', value: 'private' },
  { label: 'Government / State', value: 'government' },
];

const FEE_RANGES = [
  { label: 'All Fee Ranges', min: 0, max: Infinity },
  { label: 'Under ₹50,000 / year', min: 0, max: 50000 },
  { label: '₹50,000 – ₹1,50,000 / year', min: 50000, max: 150000 },
  { label: '₹1,50,000 – ₹5,00,000', min: 150000, max: 500000 },
  { label: 'Above ₹5,00,000', min: 500000, max: Infinity },
];

const KNOWN_LOGOS: Record<string, string> = {
  yenepoya: '/images/colleges/yenepoya-logo.png',
  kanachur: '/images/colleges/kanachur-logo.png',
  'shree devi': '/images/colleges/shreedevi-logo.png',
};

const KNOWN_CAMPUS_IMAGES: Record<string, string> = {
  yenepoya: '/images/colleges/yenepoya-card-thumb.jpg',
  kanachur: '/images/colleges/kanachur-card-thumb.jpg',
  'shree devi': '/images/colleges/shreedevi-card-thumb.jpg',
};

// Helper: parse minimum numeric value from a fee string like "₹50000 - ₹1,05,00,000" or "₹35,000/year"
function parseFeeValue(feeStr?: string): number | null {
  if (!feeStr) return null;
  const numbers = feeStr.match(/[0-9,]+/g);
  if (!numbers || numbers.length === 0) return null;
  const cleanNum = numbers[0].replace(/,/g, '');
  const val = parseInt(cleanNum, 10);
  return isNaN(val) ? null : val;
}

export default function CollegesListingPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[#F7F9FC] flex items-center justify-center">
          <div className="w-10 h-10 border-4 border-[#0B2348] border-t-[#D97706] rounded-full animate-spin" />
        </div>
      }
    >
      <CollegesListingContent />
    </Suspense>
  );
}

function CollegesListingContent() {
  const { phone } = useHomepageSettings();
  const searchParams = useSearchParams();
  const router = useRouter();

  // URL query params
  const initialCity = searchParams?.get('city') || '';
  const initialCourse = searchParams?.get('course') || '';
  const initialCategory = searchParams?.get('category') || '';
  const initialType = searchParams?.get('type') || '';
  const initialSort = searchParams?.get('sort') || 'recommended';
  const initialQuery = searchParams?.get('q') || '';
  const initialPage = parseInt(searchParams?.get('page') || '1', 10);

  const [colleges, setColleges] = useState<College[]>([]);
  const [courses, setCourses] = useState<DBCourse[]>([]);
  const [loading, setLoading] = useState(true);

  // Filters state
  const [searchTerm, setSearchTerm] = useState(initialQuery);
  const [selectedCity, setSelectedCity] = useState(initialCity);
  const [selectedCategory, setSelectedCategory] = useState(initialCategory || initialCourse);
  const [selectedType, setSelectedType] = useState(initialType);
  const [selectedFeeRange, setSelectedFeeRange] = useState<number>(0);
  const [sortBy, setSortBy] = useState<string>(initialSort);
  const [currentPage, setCurrentPage] = useState<number>(initialPage);
  const [showMobileFilters, setShowMobileFilters] = useState(false);

  const ITEMS_PER_PAGE = 9;

  // Modal Enquiry State
  const [modalOpen, setModalOpen] = useState(false);
  const [selectedCollegeForEnquiry, setSelectedCollegeForEnquiry] = useState<College | null>(null);
  const [enquiryForm, setEnquiryForm] = useState({
    name: '',
    phone: '',
    email: '',
    course: '',
    message: '',
  });
  const [submittingEnquiry, setSubmittingEnquiry] = useState(false);
  const [enquirySuccess, setEnquirySuccess] = useState(false);

  // Load Colleges & Courses from API
  useEffect(() => {
    Promise.all([
      axios.get('/api/colleges?type=india').catch(() => ({ data: [] })),
      axios.get('/api/courses').catch(() => ({ data: [] })),
    ])
      .then(([colRes, crsRes]) => {
        if (Array.isArray(colRes.data)) {
          setColleges(colRes.data);
        }
        if (Array.isArray(crsRes.data)) {
          setCourses(crsRes.data);
        }
      })
      .finally(() => setLoading(false));
  }, []);

  // Sync state if URL changes externally
  useEffect(() => {
    if (initialCity && initialCity.toLowerCase() !== 'all') {
      setSelectedCity(initialCity);
    }
    if (initialCategory || initialCourse) {
      setSelectedCategory(initialCategory || initialCourse);
    }
    if (initialType) {
      setSelectedType(initialType);
    }
    if (initialQuery) {
      setSearchTerm(initialQuery);
    }
    if (initialSort) {
      setSortBy(initialSort);
    }
    if (initialPage) {
      setCurrentPage(initialPage);
    }
  }, [initialCity, initialCourse, initialCategory, initialType, initialQuery, initialSort, initialPage]);

  // Sync filters to URL query string
  const updateURLParams = (updates: Record<string, string | number | null>) => {
    const params = new URLSearchParams(searchParams?.toString() || '');
    Object.entries(updates).forEach(([key, val]) => {
      if (!val || val === '' || val === 'all' || val === 0) {
        params.delete(key);
      } else {
        params.set(key, String(val));
      }
    });
    router.replace(`/india/colleges${params.toString() ? `?${params.toString()}` : ''}`, { scroll: false });
  };

  // Group DB courses by college ID
  const coursesByCollege = useMemo(() => {
    const map: Record<string, string[]> = {};
    courses.forEach((c) => {
      if (c.collegeId && c.name) {
        const idStr = String(c.collegeId);
        if (!map[idStr]) map[idStr] = [];
        const cleanName = c.degreeType || c.name.split('(')[0].trim();
        if (!map[idStr].includes(cleanName)) {
          map[idStr].push(cleanName);
        }
      }
    });
    return map;
  }, [courses]);

  // Filter & Search Logic
  const filteredColleges = useMemo(() => {
    return colleges.filter((college) => {
      // 1. City Match
      if (selectedCity && selectedCity.toLowerCase() !== 'all cities' && selectedCity.toLowerCase() !== 'all') {
        const cCity = (college.city || '').toLowerCase();
        if (!cCity.includes(selectedCity.toLowerCase())) {
          return false;
        }
      }

      // 2. Stream / Category Match
      if (selectedCategory && selectedCategory.toLowerCase() !== 'all categories') {
        const catLower = selectedCategory.toLowerCase();
        const hasMatchingCourse = college.courses?.some((c) =>
          c.toLowerCase().includes(catLower)
        );

        const hasMatchingDBCourse = courses.some((co) => {
          if (String(co.collegeId) === String(college._id)) {
            const cat = (co.mainCategory || '').toLowerCase();
            const name = (co.name || '').toLowerCase();
            const deg = (co.degreeType || '').toLowerCase();
            return cat.includes(catLower) || name.includes(catLower) || deg.includes(catLower);
          }
          return false;
        });

        if (!hasMatchingCourse && !hasMatchingDBCourse) {
          return false;
        }
      }

      // 3. Institution Type Match
      if (selectedType && selectedType.toLowerCase() !== 'all types') {
        const aff = (college.affiliation || '').toLowerCase();
        if (!aff.includes(selectedType.toLowerCase())) {
          return false;
        }
      }

      // 4. Fee Range Match
      if (selectedFeeRange > 0) {
        const range = FEE_RANGES[selectedFeeRange];
        if (range) {
          const feeVal = parseFeeValue(college.fees);
          if (feeVal !== null) {
            if (feeVal < range.min || feeVal > range.max) {
              return false;
            }
          }
        }
      }

      // 5. Free text Search (college name, city, course, description)
      if (searchTerm.trim()) {
        const term = searchTerm.toLowerCase().trim();
        const matchesName = (college.name || '').toLowerCase().includes(term);
        const matchesCity = (college.city || '').toLowerCase().includes(term);
        const matchesDesc = (college.description || '').toLowerCase().includes(term);
        const matchesCourses = college.courses?.some((c) => c.toLowerCase().includes(term));
        const matchesDBCourses = courses.some(
          (co) =>
            String(co.collegeId) === String(college._id) &&
            ((co.name || '').toLowerCase().includes(term) ||
              (co.degreeType || '').toLowerCase().includes(term) ||
              (co.mainCategory || '').toLowerCase().includes(term))
        );

        if (!matchesName && !matchesCity && !matchesDesc && !matchesCourses && !matchesDBCourses) {
          return false;
        }
      }

      return true;
    }).sort((a, b) => {
      if (sortBy === 'name-asc') {
        return (a.name || '').localeCompare(b.name || '');
      }
      if (sortBy === 'name-desc') {
        return (b.name || '').localeCompare(a.name || '');
      }
      if (sortBy === 'fee-low') {
        const feeA = parseFeeValue(a.fees) || 999999999;
        const feeB = parseFeeValue(b.fees) || 999999999;
        return feeA - feeB;
      }
      if (sortBy === 'fee-high') {
        const feeA = parseFeeValue(a.fees) || 0;
        const feeB = parseFeeValue(b.fees) || 0;
        return feeB - feeA;
      }
      if (sortBy === 'recent') {
        const dateA = a.createdAt ? new Date(a.createdAt).getTime() : 0;
        const dateB = b.createdAt ? new Date(b.createdAt).getTime() : 0;
        return dateB - dateA;
      }
      // Recommended: Featured first, then alphabetical
      if (a.featured && !b.featured) return -1;
      if (!a.featured && b.featured) return 1;
      return (a.name || '').localeCompare(b.name || '');
    });
  }, [colleges, courses, selectedCity, selectedCategory, selectedType, selectedFeeRange, searchTerm, sortBy]);

  // Pagination calculation
  const totalResults = filteredColleges.length;
  const totalPages = Math.max(1, Math.ceil(totalResults / ITEMS_PER_PAGE));
  const safePage = Math.min(Math.max(1, currentPage), totalPages);
  const paginatedColleges = useMemo(() => {
    const start = (safePage - 1) * ITEMS_PER_PAGE;
    return filteredColleges.slice(start, start + ITEMS_PER_PAGE);
  }, [filteredColleges, safePage]);

  const handleCityChange = (city: string) => {
    setSelectedCity(city);
    setCurrentPage(1);
    updateURLParams({ city: city === 'All Cities' ? null : city, page: null });
  };

  const handleCategoryChange = (cat: string) => {
    setSelectedCategory(cat);
    setCurrentPage(1);
    updateURLParams({ category: cat, course: null, page: null });
  };

  const handleTypeChange = (type: string) => {
    setSelectedType(type);
    setCurrentPage(1);
    updateURLParams({ type: type, page: null });
  };

  const handleFeeRangeChange = (idx: number) => {
    setSelectedFeeRange(idx);
    setCurrentPage(1);
  };

  const handleSortChange = (newSort: string) => {
    setSortBy(newSort);
    updateURLParams({ sort: newSort });
  };

  const handleResetFilters = () => {
    setSelectedCity('');
    setSelectedCategory('');
    setSelectedType('');
    setSelectedFeeRange(0);
    setSearchTerm('');
    setSortBy('recommended');
    setCurrentPage(1);
    router.replace('/india/colleges');
  };

  const handlePageChange = (newPage: number) => {
    if (newPage >= 1 && newPage <= totalPages) {
      setCurrentPage(newPage);
      updateURLParams({ page: newPage === 1 ? null : newPage });
      window.scrollTo({ top: 180, behavior: 'smooth' });
    }
  };

  const getCollegeDisplayData = (col: College) => {
    const lower = (col.name || '').toLowerCase();

    // Determine logo
    let logoUrl = col.logo;
    if (!logoUrl) {
      for (const [key, path] of Object.entries(KNOWN_LOGOS)) {
        if (lower.includes(key)) {
          logoUrl = path;
          break;
        }
      }
    }

    // Determine campus image
    let campusImage = col.image;
    if (!campusImage || campusImage.includes('bing.net')) {
      for (const [key, path] of Object.entries(KNOWN_CAMPUS_IMAGES)) {
        if (lower.includes(key)) {
          campusImage = path;
          break;
        }
      }
    }
    if (!campusImage) {
      campusImage = '/images/india-campus-hero.jpg';
    }

    const dbCourses = coursesByCollege[String(col._id)] || [];
    const courseTags =
      dbCourses.length > 0
        ? dbCourses.slice(0, 3)
        : col.courses && col.courses.length > 0
        ? col.courses.slice(0, 3)
        : ['Undergraduate Programmes', 'B.Tech', 'Degree'];

    let feeDisplay = 'View Programme-wise Fees';
    if (col.fees && col.fees.trim() && !col.fees.toLowerCase().includes('n/a')) {
      feeDisplay = `Fees: ${col.fees.trim()}`;
    }

    return {
      displayName: col.name,
      campusImage,
      logoUrl,
      typeDisplay: col.affiliation || 'Deemed / Autonomous',
      locationDisplay: `${col.city || 'Mangalore'}, ${col.state || 'Karnataka'}`,
      city: col.city || 'Mangalore',
      courseTags,
      feeDisplay,
      detailUrl: `/college/${col.slug || col._id}`,
    };
  };

  const handleOpenEnquiryModal = (college: College) => {
    setSelectedCollegeForEnquiry(college);
    const dbCourses = coursesByCollege[String(college._id)] || [];
    setEnquiryForm({
      name: '',
      phone: '',
      email: '',
      course: dbCourses[0] || college.courses?.[0] || 'Undergraduate Programme',
      message: '',
    });
    setEnquirySuccess(false);
    setModalOpen(true);
  };

  const handleModalSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!enquiryForm.name.trim() || !enquiryForm.phone.trim()) {
      return alert('Name and phone number are required.');
    }

    setSubmittingEnquiry(true);
    try {
      await axios.post('/api/leads', {
        name: enquiryForm.name.trim(),
        phone: enquiryForm.phone.trim(),
        email: enquiryForm.email.trim() || undefined,
        college: selectedCollegeForEnquiry?.name,
        location: selectedCollegeForEnquiry?.city,
        course: enquiryForm.course,
        notes: enquiryForm.message,
        source: 'Colleges Listing Page Modal',
      });

      if (selectedCollegeForEnquiry?.name) {
        await axios
          .post('/api/applications', {
            studentName: enquiryForm.name.trim(),
            phone: enquiryForm.phone.trim(),
            email: enquiryForm.email.trim() || undefined,
            collegeName: selectedCollegeForEnquiry.name,
            course: enquiryForm.course,
            source: 'College Listing Modal',
          })
          .catch(() => {});
      }

      const waUrl = buildWhatsAppURL({
        name: enquiryForm.name,
        phone: enquiryForm.phone,
        college: selectedCollegeForEnquiry?.name,
        location: selectedCollegeForEnquiry?.city,
        course: enquiryForm.course,
      });
      if (typeof window !== 'undefined') {
        window.open(waUrl, '_blank');
      }

      setEnquirySuccess(true);
    } catch {
      alert('Failed to submit enquiry. Please try again.');
    } finally {
      setSubmittingEnquiry(false);
    }
  };

  const hasActiveFilters = Boolean(
    selectedCity || selectedCategory || selectedType || selectedFeeRange > 0 || searchTerm
  );

  return (
    <div className="min-h-screen bg-[#F7F9FC] text-[#172033] flex flex-col font-sans">
      <Navbar />

      {/* Header Banner */}
      <section className="bg-gradient-to-r from-[#0B2348] via-[#091D3C] to-[#071832] text-white py-8 sm:py-10 px-4 sm:px-6 border-b border-[#1B365D]">
        <div className="max-w-7xl mx-auto">
          {/* Breadcrumb */}
          <div className="flex items-center gap-2 text-xs text-gray-300 mb-3">
            <Link href="/" className="hover:text-white transition">Home</Link>
            <span>/</span>
            <Link href="/india" className="hover:text-white transition">Study in India</Link>
            <span>/</span>
            <span className="text-[#D97706] font-bold">Colleges</span>
          </div>

          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div>
              <h1 className="text-2xl sm:text-3xl lg:text-4xl font-black text-white tracking-tight mb-2">
                Explore Colleges Across India
              </h1>
              <p className="text-xs sm:text-sm text-gray-300 max-w-2xl leading-relaxed">
                Find institutions, compare courses and explore suitable colleges by location, programme and fees.
              </p>
            </div>

            {/* Quick stats pill */}
            <div className="inline-flex items-center gap-2 bg-white/10 backdrop-blur-xs px-4 py-2 rounded-xl border border-white/15 self-start md:self-auto text-xs font-semibold text-gray-200">
              <Building2 size={15} className="text-[#D97706]" />
              <span>{loading ? 'Loading...' : `${totalResults} ${totalResults === 1 ? 'College' : 'Colleges'} Found`}</span>
            </div>
          </div>
        </div>
      </section>

      {/* Main Content Area */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 py-6 sm:py-8 flex-1 w-full">
        {/* Search & Active Filters Bar */}
        <div className="bg-white rounded-2xl p-4 sm:p-5 border border-[#E5E9F0] shadow-xs mb-6">
          <div className="flex flex-col md:flex-row gap-3 items-stretch md:items-center">
            {/* Search Input */}
            <div className="relative flex-1">
              <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => {
                  setSearchTerm(e.target.value);
                  setCurrentPage(1);
                  updateURLParams({ q: e.target.value.trim() || null, page: null });
                }}
                placeholder="Search colleges by name, city, course, or degree (e.g. Yenepoya, Mangalore, Nursing, B.Tech)..."
                className="w-full pl-10 pr-9 py-2.5 bg-[#F5F7FA] border border-gray-200 rounded-xl text-xs sm:text-sm text-[#172033] focus:outline-hidden focus:border-[#0B2348] focus:bg-white transition"
              />
              {searchTerm && (
                <button
                  type="button"
                  onClick={() => {
                    setSearchTerm('');
                    updateURLParams({ q: null });
                  }}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                  aria-label="Clear search"
                >
                  <X size={14} />
                </button>
              )}
            </div>

            {/* Sort Dropdown */}
            <div className="flex items-center gap-2">
              <div className="relative flex-1 sm:flex-none">
                <select
                  value={sortBy}
                  onChange={(e) => handleSortChange(e.target.value)}
                  className="w-full sm:w-auto py-2.5 pl-3.5 pr-8 bg-[#F5F7FA] border border-gray-200 rounded-xl text-xs sm:text-sm font-semibold text-[#172033] focus:outline-hidden focus:border-[#0B2348] cursor-pointer appearance-none"
                  aria-label="Sort by"
                >
                  <option value="recommended">Recommended / Featured</option>
                  <option value="name-asc">College Name: A – Z</option>
                  <option value="name-desc">College Name: Z – A</option>
                  <option value="fee-low">Lowest Fees</option>
                  <option value="fee-high">Highest Fees</option>
                  <option value="recent">Recently Added</option>
                </select>
                <ChevronDown size={14} className="absolute right-2.5 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" />
              </div>

              {/* Mobile Filter Toggle Button */}
              <button
                type="button"
                onClick={() => setShowMobileFilters(true)}
                className="lg:hidden flex items-center justify-center gap-1.5 px-4 py-2.5 bg-[#0B2348] hover:bg-[#071832] text-white rounded-xl text-xs font-bold shrink-0 transition cursor-pointer shadow-2xs"
              >
                <SlidersHorizontal size={14} />
                <span>Filters</span>
                {hasActiveFilters && (
                  <span className="w-2 h-2 rounded-full bg-[#D97706]" />
                )}
              </button>
            </div>
          </div>

          {/* Active Filter Chips */}
          {hasActiveFilters && (
            <div className="flex flex-wrap items-center gap-2 pt-3 mt-3 border-t border-gray-100">
              <span className="text-[11px] font-bold text-gray-500 uppercase tracking-wider">
                Active Filters:
              </span>

              {selectedCity && (
                <span className="inline-flex items-center gap-1 bg-[#FFF9EB] text-[#0B2348] border border-[#F3E2BD] px-2.5 py-1 rounded-full text-xs font-semibold">
                  <span>City: {selectedCity}</span>
                  <button type="button" onClick={() => handleCityChange('')} className="hover:text-red-600">
                    <X size={12} />
                  </button>
                </span>
              )}

              {selectedCategory && (
                <span className="inline-flex items-center gap-1 bg-[#FFF9EB] text-[#0B2348] border border-[#F3E2BD] px-2.5 py-1 rounded-full text-xs font-semibold">
                  <span>Stream: {selectedCategory}</span>
                  <button type="button" onClick={() => handleCategoryChange('')} className="hover:text-red-600">
                    <X size={12} />
                  </button>
                </span>
              )}

              {selectedType && (
                <span className="inline-flex items-center gap-1 bg-[#FFF9EB] text-[#0B2348] border border-[#F3E2BD] px-2.5 py-1 rounded-full text-xs font-semibold">
                  <span>Type: {selectedType}</span>
                  <button type="button" onClick={() => handleTypeChange('')} className="hover:text-red-600">
                    <X size={12} />
                  </button>
                </span>
              )}

              {selectedFeeRange > 0 && (
                <span className="inline-flex items-center gap-1 bg-[#FFF9EB] text-[#0B2348] border border-[#F3E2BD] px-2.5 py-1 rounded-full text-xs font-semibold">
                  <span>Fees: {FEE_RANGES[selectedFeeRange].label}</span>
                  <button type="button" onClick={() => handleFeeRangeChange(0)} className="hover:text-red-600">
                    <X size={12} />
                  </button>
                </span>
              )}

              {searchTerm && (
                <span className="inline-flex items-center gap-1 bg-[#FFF9EB] text-[#0B2348] border border-[#F3E2BD] px-2.5 py-1 rounded-full text-xs font-semibold">
                  <span>Search: &quot;{searchTerm}&quot;</span>
                  <button
                    type="button"
                    onClick={() => {
                      setSearchTerm('');
                      updateURLParams({ q: null });
                    }}
                    className="hover:text-red-600"
                  >
                    <X size={12} />
                  </button>
                </span>
              )}

              <button
                type="button"
                onClick={handleResetFilters}
                className="inline-flex items-center gap-1 text-xs text-red-600 hover:underline font-semibold ml-auto cursor-pointer"
              >
                <RotateCcw size={12} />
                <span>Reset All</span>
              </button>
            </div>
          )}
        </div>

        {/* Content Layout: Left Filter Sidebar (Desktop) + Right Results Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          
          {/* DESKTOP FILTER SIDEBAR */}
          <aside className="hidden lg:block lg:col-span-3">
            <div className="bg-white rounded-2xl p-5 border border-[#E5E9F0] shadow-xs space-y-6 sticky top-24">
              <div className="flex items-center justify-between pb-3 border-b border-gray-100">
                <div className="flex items-center gap-2">
                  <Filter size={16} className="text-[#0B2348]" />
                  <span className="text-sm font-black text-[#0B2348]">Filter Colleges</span>
                </div>
                {hasActiveFilters && (
                  <button
                    type="button"
                    onClick={handleResetFilters}
                    className="text-[11px] font-bold text-red-600 hover:underline cursor-pointer"
                  >
                    Clear All
                  </button>
                )}
              </div>

              {/* City Filter */}
              <div>
                <label className="text-xs font-bold text-[#0B2348] uppercase tracking-wider block mb-2.5">
                  Location / City
                </label>
                <div className="space-y-1">
                  {CITIES.map((city) => {
                    const isSelected =
                      (city === 'All Cities' && !selectedCity) ||
                      selectedCity.toLowerCase() === city.toLowerCase();

                    return (
                      <button
                        key={city}
                        type="button"
                        onClick={() => handleCityChange(city === 'All Cities' ? '' : city)}
                        className={`w-full text-left px-3 py-2 rounded-xl text-xs font-semibold transition flex items-center justify-between cursor-pointer ${
                          isSelected
                            ? 'bg-[#064E3B] text-white shadow-2xs'
                            : 'text-[#53647D] hover:bg-[#F5F7FA] hover:text-[#0B2348]'
                        }`}
                      >
                        <span>{city}</span>
                        {isSelected && <CheckCircle2 size={13} className="text-emerald-300" />}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Academic Stream Filter */}
              <div>
                <label className="text-xs font-bold text-[#0B2348] uppercase tracking-wider block mb-2.5">
                  Course Category
                </label>
                <div className="space-y-1">
                  {CATEGORIES.map((cat) => {
                    const isSelected =
                      (cat.value === '' && !selectedCategory) ||
                      selectedCategory.toLowerCase() === cat.value.toLowerCase();

                    return (
                      <button
                        key={cat.label}
                        type="button"
                        onClick={() => handleCategoryChange(cat.value)}
                        className={`w-full text-left px-3 py-2 rounded-xl text-xs font-semibold transition flex items-center justify-between cursor-pointer ${
                          isSelected
                            ? 'bg-[#0B2348] text-white shadow-2xs'
                            : 'text-[#53647D] hover:bg-[#F5F7FA] hover:text-[#0B2348]'
                        }`}
                      >
                        <span className="truncate">{cat.label}</span>
                        {isSelected && <CheckCircle2 size={13} className="text-[#D97706] shrink-0" />}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Institution Type Filter */}
              <div>
                <label className="text-xs font-bold text-[#0B2348] uppercase tracking-wider block mb-2.5">
                  Institution Type
                </label>
                <div className="space-y-1">
                  {INSTITUTION_TYPES.map((t) => {
                    const isSelected =
                      (t.value === '' && !selectedType) ||
                      selectedType.toLowerCase() === t.value.toLowerCase();

                    return (
                      <button
                        key={t.label}
                        type="button"
                        onClick={() => handleTypeChange(t.value)}
                        className={`w-full text-left px-3 py-2 rounded-xl text-xs font-semibold transition flex items-center justify-between cursor-pointer ${
                          isSelected
                            ? 'bg-[#0B2348] text-white shadow-2xs'
                            : 'text-[#53647D] hover:bg-[#F5F7FA] hover:text-[#0B2348]'
                        }`}
                      >
                        <span>{t.label}</span>
                        {isSelected && <CheckCircle2 size={13} className="text-[#D97706]" />}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Fee Range Filter */}
              <div>
                <label className="text-xs font-bold text-[#0B2348] uppercase tracking-wider block mb-2.5">
                  Fee Range
                </label>
                <div className="space-y-1">
                  {FEE_RANGES.map((fee, idx) => {
                    const isSelected = selectedFeeRange === idx;
                    return (
                      <button
                        key={fee.label}
                        type="button"
                        onClick={() => handleFeeRangeChange(idx)}
                        className={`w-full text-left px-3 py-2 rounded-xl text-xs font-semibold transition flex items-center justify-between cursor-pointer ${
                          isSelected
                            ? 'bg-[#0B2348] text-white shadow-2xs'
                            : 'text-[#53647D] hover:bg-[#F5F7FA] hover:text-[#0B2348]'
                        }`}
                      >
                        <span className="truncate">{fee.label}</span>
                        {isSelected && <CheckCircle2 size={13} className="text-[#D97706] shrink-0" />}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Direct Admission Help Card */}
              <div className="p-4 rounded-xl bg-[#FFF9EB] border border-[#F3E2BD]">
                <span className="text-xs font-bold text-[#0B2348] block mb-1">
                  Need Admission Guidance?
                </span>
                <p className="text-[11px] text-[#53647D] leading-relaxed mb-3">
                  Our counsellors provide 100% free guidance for seat availability, cutoffs, and transparent fees.
                </p>
                <a
                  href={`tel:${phone.replace(/\D/g, '')}`}
                  className="inline-flex items-center gap-1.5 text-xs font-black text-[#0B2348] hover:underline"
                >
                  <Phone size={13} className="text-[#D97706]" />
                  <span>Call {phone}</span>
                </a>
              </div>
            </div>
          </aside>

          {/* RIGHT RESULTS COLUMN: Grid + Pagination */}
          <div className="lg:col-span-9">
            {loading ? (
              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
                {[1, 2, 3, 4, 5, 6].map((i) => (
                  <div key={i} className="h-96 rounded-2xl bg-white animate-pulse border border-gray-200" />
                ))}
              </div>
            ) : filteredColleges.length === 0 ? (
              /* Empty State */
              <div className="bg-white rounded-3xl p-8 sm:p-12 text-center border border-[#E5E9F0] shadow-xs">
                <div className="w-16 h-16 rounded-full bg-[#FFF9EB] text-[#D97706] flex items-center justify-center mx-auto mb-4">
                  <Building2 size={32} />
                </div>
                <h3 className="text-xl font-black text-[#0B2348] mb-2">
                  No Colleges Found Matching Your Criteria
                </h3>
                <p className="text-xs sm:text-sm text-[#53647D] max-w-md mx-auto mb-6 leading-relaxed">
                  We are constantly expanding our partner institutions. Even if a specific college is not listed here, our counsellors can still assist you with admissions in {selectedCity || 'India'}.
                </p>
                <div className="flex flex-wrap items-center justify-center gap-3">
                  <button
                    type="button"
                    onClick={handleResetFilters}
                    className="bg-gray-100 hover:bg-gray-200 text-[#0B2348] px-5 py-2.5 rounded-full text-xs font-bold transition cursor-pointer"
                  >
                    Reset All Filters
                  </button>
                  <Link
                    href="/#enquiry"
                    className="bg-[#0B2348] hover:bg-[#071832] text-white px-5 py-2.5 rounded-full text-xs font-bold transition shadow-xs"
                  >
                    Speak to a Counsellor
                  </Link>
                </div>
              </div>
            ) : (
              <>
                {/* Responsive College Cards Grid (3 cols on XL, 2 on MD, 1 on mobile) */}
                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
                  {paginatedColleges.map((college) => {
                    const data = getCollegeDisplayData(college);

                    return (
                      <div
                        key={college._id}
                        className="bg-white rounded-2xl overflow-hidden border border-[#E5E9F0] shadow-xs hover:shadow-xl hover:border-[#D97706]/50 transition-all duration-300 flex flex-col justify-between group"
                      >
                        {/* Campus Photograph */}
                        <div className="relative h-44 sm:h-48 overflow-hidden bg-gray-100">
                          <img
                            src={data.campusImage}
                            alt={data.displayName}
                            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                            loading="lazy"
                            onError={(e) => {
                              (e.currentTarget as HTMLImageElement).src = '/images/india-campus-hero.jpg';
                            }}
                          />
                          <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent pointer-events-none" />

                          {/* Top Badges */}
                          <div className="absolute top-3 left-3 flex items-center gap-1.5">
                            {college.featured && (
                              <span className="bg-[#D97706] text-white px-2.5 py-1 rounded-full text-[10px] font-black uppercase tracking-wider shadow-xs">
                                Featured
                              </span>
                            )}
                            <span className="bg-[#0B2348]/90 text-white px-2 py-1 rounded-full text-[10px] font-bold flex items-center gap-1 backdrop-blur-xs border border-white/20">
                              <CheckCircle2 size={11} className="text-emerald-400" />
                              <span>Verified</span>
                            </span>
                          </div>

                          {/* College Logo in White Box */}
                          <div className="absolute top-3 right-3 w-10 h-10 rounded-xl bg-white p-1 shadow-md border border-white/80 flex items-center justify-center overflow-hidden">
                            {data.logoUrl ? (
                              <img
                                src={data.logoUrl}
                                alt="Logo"
                                className="w-full h-full object-contain"
                                onError={(e) => {
                                  (e.currentTarget as HTMLImageElement).style.display = 'none';
                                }}
                              />
                            ) : (
                              <span className="text-xs font-black text-[#0B2348]">
                                {data.displayName.charAt(0)}
                              </span>
                            )}
                          </div>

                          {/* City Badge */}
                          <div className="absolute bottom-3 left-3 flex items-center gap-1 text-white text-xs font-semibold drop-shadow-xs">
                            <MapPin size={13} className="text-[#D97706]" />
                            <span>{data.locationDisplay}</span>
                          </div>
                        </div>

                        {/* Card Content */}
                        <div className="p-4 sm:p-5 flex-1 flex flex-col justify-between">
                          <div>
                            <h3 className="text-sm sm:text-base font-black text-[#0B2348] group-hover:text-[#D97706] transition-colors line-clamp-2 mb-1.5 leading-snug">
                              {data.displayName}
                            </h3>

                            <p className="text-[10.5px] font-semibold text-[#53647D] uppercase tracking-wider mb-3">
                              {data.typeDisplay}
                            </p>

                            {/* Programmes Offered */}
                            <div className="mb-3.5">
                              <span className="text-[9.5px] font-bold text-gray-400 block mb-1">
                                PROGRAMMES OFFERED:
                              </span>
                              <div className="flex flex-wrap gap-1">
                                {data.courseTags.map((cName) => (
                                  <span
                                    key={cName}
                                    className="text-[10px] font-semibold text-[#172033] bg-[#F5F7FA] border border-gray-200 px-2 py-0.5 rounded-md truncate max-w-[150px]"
                                  >
                                    {cName}
                                  </span>
                                ))}
                              </div>
                            </div>

                            {/* Fees Status */}
                            <div className="flex items-center gap-1.5 text-xs text-[#064E3B] bg-emerald-50 border border-emerald-200/60 p-2 rounded-xl mb-4">
                              <CheckCircle2 size={13} className="text-emerald-600 shrink-0" />
                              <span className="text-[10.5px] font-bold truncate">
                                {data.feeDisplay}
                              </span>
                            </div>
                          </div>

                          {/* Actions */}
                          <div className="pt-3 border-t border-gray-100 grid grid-cols-2 gap-2">
                            <Link
                              href={data.detailUrl}
                              className="inline-flex items-center justify-center gap-1 text-xs font-bold text-[#0B2348] bg-gray-100 hover:bg-gray-200 py-2 px-3 rounded-xl transition text-center"
                            >
                              <span>Details</span>
                              <ExternalLink size={11} />
                            </Link>

                            <button
                              type="button"
                              onClick={() => handleOpenEnquiryModal(college)}
                              className="inline-flex items-center justify-center gap-1 text-xs font-bold text-white bg-[#064E3B] hover:bg-[#065F46] py-2 px-3 rounded-xl transition shadow-xs cursor-pointer active:scale-95"
                            >
                              <Send size={11} />
                              <span>Enquire Now</span>
                            </button>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>

                {/* Pagination Controls */}
                {totalPages > 1 && (
                  <div className="flex items-center justify-between border-t border-gray-200 bg-white px-4 py-3 rounded-2xl shadow-xs mt-6">
                    <button
                      type="button"
                      onClick={() => handlePageChange(safePage - 1)}
                      disabled={safePage === 1}
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl border border-gray-200 text-xs font-bold text-[#0B2348] hover:bg-gray-50 disabled:opacity-40 disabled:pointer-events-none transition cursor-pointer"
                    >
                      <ChevronLeft size={14} />
                      <span>Previous</span>
                    </button>

                    <div className="flex items-center gap-1.5">
                      {Array.from({ length: totalPages }, (_, i) => i + 1).map((pNum) => (
                        <button
                          key={pNum}
                          type="button"
                          onClick={() => handlePageChange(pNum)}
                          className={`w-7 h-7 rounded-xl text-xs font-bold transition cursor-pointer ${
                            safePage === pNum
                              ? 'bg-[#0B2348] text-white shadow-xs'
                              : 'text-gray-600 hover:bg-gray-100'
                          }`}
                        >
                          {pNum}
                        </button>
                      ))}
                    </div>

                    <button
                      type="button"
                      onClick={() => handlePageChange(safePage + 1)}
                      disabled={safePage === totalPages}
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl border border-gray-200 text-xs font-bold text-[#0B2348] hover:bg-gray-50 disabled:opacity-40 disabled:pointer-events-none transition cursor-pointer"
                    >
                      <span>Next</span>
                      <ChevronRight size={14} />
                    </button>
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      </main>

      {/* MOBILE FILTER BOTTOM SHEET / SLIDE-OVER */}
      {showMobileFilters && (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/60 backdrop-blur-xs animate-in fade-in duration-200 lg:hidden">
          <div className="bg-white w-full max-h-[85vh] rounded-t-3xl shadow-2xl flex flex-col overflow-hidden animate-in slide-in-from-bottom duration-300">
            {/* Sheet Header */}
            <div className="p-4 border-b border-gray-100 flex items-center justify-between bg-white shrink-0">
              <div className="flex items-center gap-2">
                <Filter size={16} className="text-[#0B2348]" />
                <h3 className="text-sm font-black text-[#0B2348]">Filter Colleges</h3>
              </div>
              <button
                type="button"
                onClick={() => setShowMobileFilters(false)}
                className="w-8 h-8 rounded-full bg-gray-100 hover:bg-gray-200 flex items-center justify-center text-gray-600 cursor-pointer"
                aria-label="Close filters"
              >
                <X size={16} />
              </button>
            </div>

            {/* Sheet Body (Scrollable) */}
            <div className="p-4 overflow-y-auto space-y-5 flex-1">
              {/* City */}
              <div>
                <label className="text-xs font-bold text-[#0B2348] uppercase tracking-wider block mb-2">
                  City / Location
                </label>
                <div className="flex flex-wrap gap-1.5">
                  {CITIES.map((c) => {
                    const isSelected =
                      (c === 'All Cities' && !selectedCity) ||
                      selectedCity.toLowerCase() === c.toLowerCase();
                    return (
                      <button
                        key={c}
                        type="button"
                        onClick={() => handleCityChange(c === 'All Cities' ? '' : c)}
                        className={`px-3 py-1.5 rounded-xl text-xs font-semibold border transition ${
                          isSelected
                            ? 'bg-[#064E3B] text-white border-[#064E3B]'
                            : 'bg-white text-gray-700 border-gray-200 hover:bg-gray-50'
                        }`}
                      >
                        {c}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Stream */}
              <div>
                <label className="text-xs font-bold text-[#0B2348] uppercase tracking-wider block mb-2">
                  Category / Stream
                </label>
                <div className="flex flex-wrap gap-1.5">
                  {CATEGORIES.map((cat) => {
                    const isSelected =
                      (cat.value === '' && !selectedCategory) ||
                      selectedCategory.toLowerCase() === cat.value.toLowerCase();
                    return (
                      <button
                        key={cat.label}
                        type="button"
                        onClick={() => handleCategoryChange(cat.value)}
                        className={`px-3 py-1.5 rounded-xl text-xs font-semibold border transition ${
                          isSelected
                            ? 'bg-[#0B2348] text-white border-[#0B2348]'
                            : 'bg-white text-gray-700 border-gray-200 hover:bg-gray-50'
                        }`}
                      >
                        {cat.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Institution Type */}
              <div>
                <label className="text-xs font-bold text-[#0B2348] uppercase tracking-wider block mb-2">
                  Institution Type
                </label>
                <div className="flex flex-wrap gap-1.5">
                  {INSTITUTION_TYPES.map((t) => {
                    const isSelected =
                      (t.value === '' && !selectedType) ||
                      selectedType.toLowerCase() === t.value.toLowerCase();
                    return (
                      <button
                        key={t.label}
                        type="button"
                        onClick={() => handleTypeChange(t.value)}
                        className={`px-3 py-1.5 rounded-xl text-xs font-semibold border transition ${
                          isSelected
                            ? 'bg-[#0B2348] text-white border-[#0B2348]'
                            : 'bg-white text-gray-700 border-gray-200 hover:bg-gray-50'
                        }`}
                      >
                        {t.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Fee Range */}
              <div>
                <label className="text-xs font-bold text-[#0B2348] uppercase tracking-wider block mb-2">
                  Fee Range
                </label>
                <div className="flex flex-wrap gap-1.5">
                  {FEE_RANGES.map((fee, idx) => {
                    const isSelected = selectedFeeRange === idx;
                    return (
                      <button
                        key={fee.label}
                        type="button"
                        onClick={() => handleFeeRangeChange(idx)}
                        className={`px-3 py-1.5 rounded-xl text-xs font-semibold border transition ${
                          isSelected
                            ? 'bg-[#0B2348] text-white border-[#0B2348]'
                            : 'bg-white text-gray-700 border-gray-200 hover:bg-gray-50'
                        }`}
                      >
                        {fee.label}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Sheet Footer */}
            <div className="p-4 border-t border-gray-100 flex items-center justify-between gap-3 bg-gray-50 shrink-0">
              <button
                type="button"
                onClick={handleResetFilters}
                className="text-xs font-bold text-red-600 hover:underline px-2 py-2"
              >
                Clear All
              </button>
              <button
                type="button"
                onClick={() => setShowMobileFilters(false)}
                className="bg-[#0B2348] hover:bg-[#071832] text-white px-6 py-2.5 rounded-xl text-xs font-bold shadow-xs cursor-pointer"
              >
                Apply Filters ({filteredColleges.length})
              </button>
            </div>
          </div>
        </div>
      )}

      {/* QUICK ENQUIRY MODAL */}
      {modalOpen && selectedCollegeForEnquiry && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-in fade-in duration-200">
          <div className="bg-white rounded-3xl max-w-lg w-full overflow-hidden shadow-2xl border border-gray-200 relative animate-in zoom-in-95 duration-200">
            {/* Modal Header */}
            <div className="bg-[#0B2348] text-white p-5 flex items-center justify-between">
              <div>
                <span className="text-[10px] font-bold uppercase tracking-wider text-[#D97706] block mb-0.5">
                  Direct Admission Enquiry
                </span>
                <h3 className="text-base sm:text-lg font-black text-white line-clamp-1">
                  {selectedCollegeForEnquiry.name}
                </h3>
                <p className="text-xs text-gray-300">
                  {selectedCollegeForEnquiry.city || 'India'}
                </p>
              </div>

              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center transition cursor-pointer"
                aria-label="Close modal"
              >
                <X size={16} />
              </button>
            </div>

            {/* Modal Body */}
            <div className="p-5 sm:p-6">
              {enquirySuccess ? (
                <div className="text-center py-8">
                  <div className="w-14 h-14 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto mb-3">
                    <CheckCircle2 size={32} />
                  </div>
                  <h4 className="text-lg font-black text-[#0B2348] mb-1">
                    Enquiry Received!
                  </h4>
                  <p className="text-xs text-[#53647D] max-w-sm mx-auto mb-5">
                    Our counsellor for {selectedCollegeForEnquiry.name} will reach out to you shortly with full fee breakdown and eligibility.
                  </p>
                  <button
                    type="button"
                    onClick={() => setModalOpen(false)}
                    className="bg-[#0B2348] text-white px-5 py-2 rounded-full text-xs font-bold transition"
                  >
                    Close Window
                  </button>
                </div>
              ) : (
                <form onSubmit={handleModalSubmit} className="space-y-3.5">
                  <div>
                    <label className="block text-xs font-bold text-[#172033] mb-1">
                      Full Name <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      required
                      value={enquiryForm.name}
                      onChange={(e) => setEnquiryForm({ ...enquiryForm, name: e.target.value })}
                      placeholder="Student Full Name"
                      className="w-full px-3.5 py-2.5 bg-[#F5F7FA] border border-gray-200 rounded-xl text-xs sm:text-sm text-[#172033] focus:outline-hidden focus:border-[#0B2348] transition"
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-bold text-[#172033] mb-1">
                        Phone Number <span className="text-red-500">*</span>
                      </label>
                      <input
                        type="tel"
                        required
                        value={enquiryForm.phone}
                        onChange={(e) => setEnquiryForm({ ...enquiryForm, phone: e.target.value })}
                        placeholder="+91 98765 43210"
                        className="w-full px-3.5 py-2.5 bg-[#F5F7FA] border border-gray-200 rounded-xl text-xs sm:text-sm text-[#172033] focus:outline-hidden focus:border-[#0B2348] transition"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-[#172033] mb-1">
                        Email Address <span className="text-gray-400 font-normal">(Optional)</span>
                      </label>
                      <input
                        type="email"
                        value={enquiryForm.email}
                        onChange={(e) => setEnquiryForm({ ...enquiryForm, email: e.target.value })}
                        placeholder="email@example.com"
                        className="w-full px-3.5 py-2.5 bg-[#F5F7FA] border border-gray-200 rounded-xl text-xs sm:text-sm text-[#172033] focus:outline-hidden focus:border-[#0B2348] transition"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-[#172033] mb-1">
                      Interested Course / Stream
                    </label>
                    <input
                      type="text"
                      value={enquiryForm.course}
                      onChange={(e) => setEnquiryForm({ ...enquiryForm, course: e.target.value })}
                      placeholder="e.g. B.Tech Computer Science, B.Sc Nursing"
                      className="w-full px-3.5 py-2.5 bg-[#F5F7FA] border border-gray-200 rounded-xl text-xs sm:text-sm text-[#172033] focus:outline-hidden focus:border-[#0B2348] transition"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-[#172033] mb-1">
                      Questions / Notes <span className="text-gray-400 font-normal">(Optional)</span>
                    </label>
                    <textarea
                      rows={2}
                      value={enquiryForm.message}
                      onChange={(e) => setEnquiryForm({ ...enquiryForm, message: e.target.value })}
                      placeholder="Ask about fee concession, hostel availability, or cutoff..."
                      className="w-full px-3.5 py-2 bg-[#F5F7FA] border border-gray-200 rounded-xl text-xs sm:text-sm text-[#172033] focus:outline-hidden focus:border-[#0B2348] transition resize-none"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={submittingEnquiry}
                    className="w-full py-3 bg-[#0B2348] hover:bg-[#071832] disabled:opacity-50 text-white font-bold rounded-xl text-xs sm:text-sm flex items-center justify-center gap-2 transition shadow-xs cursor-pointer mt-2"
                  >
                    {submittingEnquiry ? (
                      <span>Submitting...</span>
                    ) : (
                      <>
                        <Send size={14} />
                        <span>Submit Free Counselling Request</span>
                      </>
                    )}
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>
      )}

      <Footer />
    </div>
  );
}
