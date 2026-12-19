'use client';
import { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { Menu, X, Search, ChevronDown, User, ArrowRight, Phone } from 'lucide-react';
import { useRouter, usePathname } from 'next/navigation';
import axios from 'axios';

interface DropdownItem {
  href: string;
  label: string;
  desc?: string;
}

interface HomepageSettings {
  siteName?: string;
  logoUrl?: string;
  phone?: string;
  whatsapp?: string;
}

const INDIA_DROPDOWN: DropdownItem[] = [
  { href: '/india', label: 'All Colleges in India', desc: 'Explore top institutes across the country' },
  { href: '/india/colleges?city=mangalore', label: 'Colleges in Mangalore', desc: 'Premier coastal medical & engineering hubs' },
  { href: '/india/colleges?city=bangalore', label: 'Colleges in Bangalore', desc: 'Silicon Valley tech & management colleges' },
  { href: '/india/colleges?city=chennai', label: 'Colleges in Chennai', desc: 'Reputed universities & professional institutes' },
  { href: '/india/colleges?course=medical', label: 'Medical Colleges (MBBS)', desc: 'NEET qualified admissions' },
  { href: '/india/colleges?course=engineering', label: 'Engineering Colleges', desc: 'B.Tech, B.E. & specialised branches' },
];

const ABROAD_DROPDOWN: DropdownItem[] = [
  { href: '/abroad', label: 'All Study Abroad Options', desc: 'International medical & tech degrees' },
  { href: '/search?type=abroad&q=Russia', label: 'MBBS in Russia', desc: 'NMC & WHO recognized universities' },
  { href: '/search?type=abroad&q=Uzbekistan', label: 'MBBS in Uzbekistan', desc: 'Affordable high-quality education' },
  { href: '/visa-guidance', label: 'Visa Guidance', desc: 'Hassle-free student visa documentation' },
  { href: '/scholarships', label: 'International Scholarships', desc: 'Financial aid and fee concessions' },
];

const COURSES_DROPDOWN: DropdownItem[] = [
  { href: '/india/colleges?course=engineering', label: 'Engineering & Technology', desc: 'B.E. / B.Tech & specialisations' },
  { href: '/india/colleges?course=medical', label: 'Medical & Healthcare', desc: 'MBBS, BDS, clinical programmes' },
  { href: '/india/colleges?course=allied', label: 'Allied Health Sciences', desc: 'B.Sc Nursing, BPT, MLT programmes' },
  { href: '/india/colleges?course=computer', label: 'Computer Applications', desc: 'BCA, B.Sc CS, IT programmes' },
  { href: '/india/colleges?course=management', label: 'Management & Commerce', desc: 'BBA, B.Com programmes' },
  { href: '/india/colleges?course=pharmacy', label: 'Pharmacy', desc: 'B.Pharm, Pharm D' },
  { href: '/india/colleges?course=science', label: 'Arts & Science', desc: 'B.Sc & undergraduate streams' },
];

export default function Navbar() {
  const [open, setOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [showSearch, setShowSearch] = useState(false);
  const [activeDropdown, setActiveDropdown] = useState<string | null>(null);
  const [settings, setSettings] = useState<HomepageSettings>({
    siteName: 'StudyAxis',
    logoUrl: '/images/studyaxis-logo.png',
    phone: '+91 70901 29915',
    whatsapp: '919148528115',
  });

  const router = useRouter();
  const pathname = usePathname();
  const dropdownRef = useRef<HTMLDivElement>(null);

  // Track pathname changes without triggering set-state-in-effect lint error
  const [prevPathname, setPrevPathname] = useState(pathname);
  if (prevPathname !== pathname) {
    setPrevPathname(pathname);
    setOpen(false);
    setShowSearch(false);
    setActiveDropdown(null);
  }

  useEffect(() => {
    axios
      .get<HomepageSettings>('/api/settings/homepage')
      .then((r) => {
        if (r.data) {
          setSettings((prev) => ({
            ...prev,
            ...r.data,
            phone: r.data?.phone || '+91 70901 29915',
            whatsapp: r.data?.whatsapp || '919148528115',
            logoUrl: r.data?.logoUrl || '/images/studyaxis-logo.png',
          }));
        }
      })
      .catch(() => {});
  }, []);

  // Close dropdown on click outside
  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setActiveDropdown(null);
      }
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      router.push(`/search?q=${encodeURIComponent(searchQuery.trim())}`);
      setShowSearch(false);
      setSearchQuery('');
    }
  };

  const isActive = (href: string) => {
    if (href === '/') return pathname === '/';
    return pathname?.startsWith(href);
  };

  const toggleDropdown = (name: string) => {
    setActiveDropdown(activeDropdown === name ? null : name);
  };

  const logoSrc =
    settings.logoUrl &&
    !settings.logoUrl.includes('cloudinary.com') &&
    !settings.logoUrl.includes('o5ynitjbassf3pbi40bp')
      ? settings.logoUrl
      : '/images/studyaxis-logo.png';

  return (
    <header className="sticky top-0 z-50 bg-white/95 backdrop-blur-md border-b border-[#E5E9F0] transition-all">
      <div className="max-w-7xl mx-auto px-3.5 sm:px-6 lg:px-8 h-14 sm:h-[60px] lg:h-[70px] flex items-center justify-between gap-2 sm:gap-4">
        
        {/* LEFT: Logo & Brand Name & Tagline */}
        <Link href="/" className="flex items-center gap-2 sm:gap-2.5 min-w-0 group">
          {/* Logo artwork: Standalone enlarged icon with zero background, zero borders, zero shadows */}
          <div className="relative w-9 h-9 sm:w-10 sm:h-10 lg:w-[48px] lg:h-[48px] shrink-0 flex items-center justify-center bg-transparent">
            <Image
              src={logoSrc}
              alt="StudyAxis Logo"
              width={52}
              height={52}
              priority
              className="w-full h-full object-contain group-hover:scale-105 transition-transform duration-200"
            />
          </div>

          <div className="flex flex-col justify-center min-w-0">
            <span className="text-sm sm:text-base lg:text-[18px] font-black tracking-tight leading-none">
              <span className="text-[#0C2348]">STUDY</span>
              <span className="text-[#E2A526]">AXIS</span>
            </span>
            <span className="text-[10px] sm:text-[11px] lg:text-xs font-medium text-[#475569] tracking-tight mt-0.5 block truncate max-w-[150px] sm:max-w-none">
              Guiding Your Future, The Right Way.
            </span>
          </div>
        </Link>

        {/* CENTER: Clean Horizontal Navigation Links (Desktop) */}
        {/* Exact Order: Study in India | Study Abroad | Courses | Colleges */}
        <nav ref={dropdownRef} className="hidden lg:flex items-center gap-4 xl:gap-5 text-[15px] font-semibold text-[#142B4D]">
          
          {/* 1. Study in India (Dropdown) */}
          <div className="relative">
            <button
              type="button"
              onClick={() => toggleDropdown('india')}
              className={`flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-[15px] font-semibold transition-colors cursor-pointer ${
                isActive('/india') || activeDropdown === 'india'
                  ? 'text-[#0C2348] font-bold bg-[#F5F7FA]'
                  : 'text-[#172033] hover:text-[#0C2348] hover:bg-[#F5F7FA]'
              }`}
            >
              <span>Study in India</span>
              <ChevronDown
                size={13}
                className={`transition-transform duration-200 ${
                  activeDropdown === 'india' ? 'rotate-180 text-[#E2A526]' : 'text-gray-400'
                }`}
              />
            </button>
            {activeDropdown === 'india' && (
              <div className="absolute top-full left-0 mt-2 w-80 bg-white rounded-2xl shadow-xl border border-[#E5E9F0] p-2.5 z-50 animate-in fade-in zoom-in-95 duration-150">
                {INDIA_DROPDOWN.map((item) => (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setActiveDropdown(null)}
                    className="flex flex-col p-2.5 rounded-xl hover:bg-[#F5F7FA] transition group"
                  >
                    <span className="text-[14px] font-semibold text-[#172033] group-hover:text-[#0C2348]">
                      {item.label}
                    </span>
                    <span className="text-[13px] leading-snug text-[#475569] mt-0.5">{item.desc}</span>
                  </Link>
                ))}
              </div>
            )}
          </div>

          {/* 2. Study Abroad (Dropdown) */}
          <div className="relative">
            <button
              type="button"
              onClick={() => toggleDropdown('abroad')}
              className={`flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-[15px] font-semibold transition-colors cursor-pointer ${
                isActive('/abroad') || activeDropdown === 'abroad'
                  ? 'text-[#0C2348] font-bold bg-[#F5F7FA]'
                  : 'text-[#172033] hover:text-[#0C2348] hover:bg-[#F5F7FA]'
              }`}
            >
              <span>Study Abroad</span>
              <ChevronDown
                size={13}
                className={`transition-transform duration-200 ${
                  activeDropdown === 'abroad' ? 'rotate-180 text-[#E2A526]' : 'text-gray-400'
                }`}
              />
            </button>
            {activeDropdown === 'abroad' && (
              <div className="absolute top-full left-0 mt-2 w-80 bg-white rounded-2xl shadow-xl border border-[#E5E9F0] p-2.5 z-50 animate-in fade-in zoom-in-95 duration-150">
                {ABROAD_DROPDOWN.map((item) => (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setActiveDropdown(null)}
                    className="flex flex-col p-2.5 rounded-xl hover:bg-[#F5F7FA] transition group"
                  >
                    <span className="text-[14px] font-semibold text-[#172033] group-hover:text-[#0C2348]">
                      {item.label}
                    </span>
                    <span className="text-[13px] leading-snug text-[#475569] mt-0.5">{item.desc}</span>
                  </Link>
                ))}
              </div>
            )}
          </div>

          {/* 3. Courses (Dropdown) */}
          <div className="relative">
            <button
              type="button"
              onClick={() => toggleDropdown('courses')}
              className={`flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-[15px] font-semibold transition-colors cursor-pointer ${
                activeDropdown === 'courses'
                  ? 'text-[#0C2348] font-bold bg-[#F5F7FA]'
                  : 'text-[#172033] hover:text-[#0C2348] hover:bg-[#F5F7FA]'
              }`}
            >
              <span>Courses</span>
              <ChevronDown
                size={13}
                className={`transition-transform duration-200 ${
                  activeDropdown === 'courses' ? 'rotate-180 text-[#E2A526]' : 'text-gray-400'
                }`}
              />
            </button>
            {activeDropdown === 'courses' && (
              <div className="absolute top-full -left-16 mt-2 w-96 bg-white rounded-2xl shadow-xl border border-[#E5E9F0] p-2.5 z-50 grid grid-cols-1 gap-1 animate-in fade-in zoom-in-95 duration-150">
                {COURSES_DROPDOWN.map((item) => (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setActiveDropdown(null)}
                    className="flex flex-col p-2 rounded-xl hover:bg-[#F5F7FA] transition group"
                  >
                    <span className="text-[14px] font-semibold text-[#172033] group-hover:text-[#0C2348]">
                      {item.label}
                    </span>
                    <span className="text-[13px] leading-snug text-[#475569]">{item.desc}</span>
                  </Link>
                ))}
              </div>
            )}
          </div>

          {/* 4. Colleges */}
          <Link
            href="/india/colleges"
            className={`px-2.5 py-1.5 rounded-lg text-[15px] font-semibold transition-colors ${
              pathname === '/india/colleges'
                ? 'text-[#0C2348] font-bold bg-[#F5F7FA]'
                : 'text-[#172033] hover:text-[#0C2348] hover:bg-[#F5F7FA]'
            }`}
          >
            Colleges
          </Link>
        </nav>

        {/* RIGHT: Actions */}
        {/* Exact Order: Search Icon | User/Profile Icon | Enquire Now Button */}
        <div className="flex items-center gap-2 sm:gap-2.5 shrink-0">
          
          {/* 1. Quick Search Button */}
          <button
            type="button"
            onClick={() => setShowSearch(!showSearch)}
            aria-label="Search colleges and courses"
            className="p-1.5 sm:p-2 text-[#687386] hover:text-[#0C2348] hover:bg-[#F5F7FA] rounded-xl transition cursor-pointer"
            title="Search"
          >
            <Search size={17} />
          </button>

          {/* 2. Student Portal / User Profile Icon (Desktop & Tablet) */}
          <Link
            href="/student/dashboard"
            aria-label="Student Portal"
            className={`p-1.5 sm:p-2 rounded-xl transition hidden sm:inline-flex ${
              isActive('/student/dashboard') || isActive('/student/login')
                ? 'text-[#0C2348] bg-blue-50'
                : 'text-[#687386] hover:text-[#0C2348] hover:bg-[#F5F7FA]'
            }`}
            title="Student Portal"
          >
            <User size={17} />
          </Link>

          {/* 3. Enquire Now Button (Desktop Pill) */}
          <Link
            href="/enquiry"
            className="hidden sm:inline-flex items-center gap-1.5 bg-[#E2A526] hover:bg-[#C8901D] active:scale-95 text-[#071832] px-4 py-2 rounded-full font-bold text-[13.5px] transition-all duration-200 shadow-xs hover:shadow hover:-translate-y-0.5 active:translate-y-0 shrink-0"
          >
            <span>Enquire Now</span>
            <ArrowRight size={13} />
          </Link>

          {/* Mobile Hamburger Menu Toggle */}
          <button
            type="button"
            onClick={() => setOpen(!open)}
            aria-label="Toggle navigation menu"
            className="lg:hidden p-1.5 text-[#0C2348] hover:bg-[#F5F7FA] rounded-xl transition cursor-pointer"
          >
            {open ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </div>

      {/* Slide-down Search Bar (Desktop & Mobile) */}
      {showSearch && (
        <div className="border-t border-[#E5E9F0] bg-white px-4 py-3 shadow-inner">
          <form onSubmit={handleSearch} className="max-w-3xl mx-auto flex items-center gap-2">
            <div className="relative flex-1">
              <Search size={18} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" />
              <input
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search colleges, degrees, streams, cities (e.g. MBBS, Engineering in Mangalore)..."
                autoFocus
                className="w-full pl-10 pr-4 py-2.5 border border-[#E5E9F0] rounded-xl text-sm text-[#172033] bg-[#F5F7FA] focus:outline-none focus:ring-2 focus:ring-[#E2A526] focus:bg-white transition"
              />
            </div>
            <button
              type="submit"
              className="bg-[#0C2348] hover:bg-[#071832] text-white px-5 py-2.5 rounded-xl text-sm font-semibold transition cursor-pointer"
            >
              Search
            </button>
          </form>
        </div>
      )}

      {/* Mobile Drawer Menu */}
      {open && (
        <div className="lg:hidden bg-white border-t border-[#E5E9F0] px-4 py-4 space-y-1 max-h-[82vh] overflow-y-auto shadow-2xl animate-in slide-in-from-top-2 duration-200">
          {/* Mobile Search Input */}
          <form onSubmit={handleSearch} className="mb-4">
            <div className="relative">
              <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" />
              <input
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search colleges or courses..."
                className="w-full pl-10 pr-4 py-2.5 border border-[#E5E9F0] rounded-xl text-sm text-[#172033] bg-[#F5F7FA] focus:outline-none focus:ring-2 focus:ring-[#E2A526]"
              />
            </div>
          </form>

          <Link
            href="/india"
            onClick={() => setOpen(false)}
            className={`block py-2.5 px-3.5 rounded-xl text-sm font-semibold transition ${
              isActive('/india') && pathname !== '/india/colleges'
                ? 'text-[#0C2348] bg-[#F5F7FA]'
                : 'text-[#172033] hover:bg-[#F5F7FA]'
            }`}
          >
            Study in India
          </Link>

          <Link
            href="/abroad"
            onClick={() => setOpen(false)}
            className={`block py-2.5 px-3.5 rounded-xl text-sm font-semibold transition ${
              isActive('/abroad') ? 'text-[#0C2348] bg-[#F5F7FA]' : 'text-[#172033] hover:bg-[#F5F7FA]'
            }`}
          >
            Study Abroad
          </Link>

          <Link
            href="/india/colleges"
            onClick={() => setOpen(false)}
            className={`block py-2.5 px-3.5 rounded-xl text-sm font-semibold transition ${
              pathname === '/india/colleges' ? 'text-[#0C2348] bg-[#F5F7FA]' : 'text-[#172033] hover:bg-[#F5F7FA]'
            }`}
          >
            Colleges
          </Link>

          <Link
            href="/search"
            onClick={() => setOpen(false)}
            className="block py-2.5 px-3.5 rounded-xl text-sm font-semibold text-[#172033] hover:bg-[#F5F7FA] transition"
          >
            Courses & Programmes
          </Link>

          <Link
            href="/#why-choose"
            onClick={() => setOpen(false)}
            className="block py-2.5 px-3.5 rounded-xl text-sm font-semibold text-[#172033] hover:bg-[#F5F7FA] transition"
          >
            About Us
          </Link>

          <Link
          href="/enquiry"
            onClick={() => setOpen(false)}
            className="block py-2.5 px-3.5 rounded-xl text-sm font-semibold text-[#172033] hover:bg-[#F5F7FA] transition"
          >
            Contact Us
          </Link>

          <div className="pt-3 border-t border-[#E5E9F0] space-y-2">
            <Link
              href="/enquiry"
              onClick={() => setOpen(false)}
              className="flex items-center justify-center gap-2 bg-[#E2A526] hover:bg-[#C8901D] text-white py-3 rounded-xl font-bold text-sm shadow-xs transition w-full"
            >
              <span>Enquire Now</span>
              <ArrowRight size={16} />
            </Link>

            <a
              href={`https://wa.me/${settings.whatsapp || '919148528115'}`}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center justify-center gap-2 bg-[#25D366] text-white py-3 rounded-xl font-semibold text-sm hover:bg-[#1EBE5D] transition w-full shadow-xs"
            >
              <Phone size={15} /> WhatsApp Support
            </a>

            <div className="grid grid-cols-2 gap-2 pt-2">
              <Link
                href="/student/dashboard"
                onClick={() => setOpen(false)}
                className="flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-xl text-xs font-semibold text-[#0C2348] bg-blue-50 hover:bg-blue-100 transition"
              >
                <User size={14} /> Student Portal
              </Link>
              <Link
                href="/admin/dashboard"
                onClick={() => setOpen(false)}
                className="flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-xl text-xs font-semibold text-purple-700 bg-purple-50 hover:bg-purple-100 transition"
              >
                Admin Panel
              </Link>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
