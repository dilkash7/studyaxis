'use client';
import { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import axios from 'axios';
import {
  MapPin,
  GraduationCap,
  ChevronDown,
  LayoutGrid,
  Cpu,
  Stethoscope,
  Laptop,
  Briefcase,
  Pill,
  BookOpen
} from 'lucide-react';

interface CityItem {
  name: string;
  slug: string;
  displayDesktopCount: string;
  displayMobileCount: string;
}

const PRIMARY_CITIES: CityItem[] = [
  { name: 'Mangalore', slug: 'mangalore', displayDesktopCount: '7 Colleges', displayMobileCount: '7' },
  { name: 'Bangalore', slug: 'bangalore', displayDesktopCount: '24+', displayMobileCount: '24+' },
  { name: 'Mysore', slug: 'mysore', displayDesktopCount: '12+', displayMobileCount: '12+' },
  { name: 'Manipal', slug: 'manipal', displayDesktopCount: '8+', displayMobileCount: '8+' },
  { name: 'Chennai', slug: 'chennai', displayDesktopCount: '18+', displayMobileCount: '18+' },
];

const MORE_CITIES = [
  { name: 'Coimbatore', slug: 'coimbatore', count: '10+' },
  { name: 'Kochi', slug: 'kochi', count: '8+' },
  { name: 'Hyderabad', slug: 'hyderabad', count: '15+' },
  { name: 'Delhi NCR', slug: 'delhi', count: '30+' },
  { name: 'Pune', slug: 'pune', count: '14+' },
];

const COURSE_CATEGORIES = [
  {
    name: 'Engineering & Technology',
    shortName: 'Engineering',
    slug: 'engineering',
    icon: Cpu,
    count: 24,
  },
  {
    name: 'Medical & Allied Health',
    shortName: 'Medical',
    slug: 'allied',
    icon: Stethoscope,
    count: 18,
  },
  {
    name: 'Computer Applications',
    shortName: 'Computer Apps',
    slug: 'computer',
    icon: Laptop,
    count: 15,
  },
  {
    name: 'Management & Commerce',
    shortName: 'Management',
    slug: 'management',
    icon: Briefcase,
    count: 20,
  },
  {
    name: 'Pharmacy',
    shortName: 'Pharmacy',
    slug: 'pharmacy',
    icon: Pill,
    count: 9,
  },
  {
    name: 'Arts & Science',
    shortName: 'Arts & Science',
    slug: 'science',
    icon: BookOpen,
    count: 12,
  },
];

interface QuickCollegeDiscoveryProps {
  initialCityCounts?: Record<string, number>;
}

export default function QuickCollegeDiscovery({ initialCityCounts }: QuickCollegeDiscoveryProps) {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<'city' | 'course'>('city');
  const [selectedCity, setSelectedCity] = useState<string>('mangalore');
  const [showMoreCities, setShowMoreCities] = useState(false);
  const [cityCounts, setCityCounts] = useState<Record<string, number>>(
    initialCityCounts || { mangalore: 7 }
  );
  const dropdownRef = useRef<HTMLDivElement>(null);

  // Listen for custom event from mobile bottom nav to switch to course tab
  useEffect(() => {
    const handleSetTab = (e: Event) => {
      const customEvent = e as CustomEvent<string>;
      if (customEvent.detail === 'course') {
        setActiveTab('course');
      } else if (customEvent.detail === 'city') {
        setActiveTab('city');
      }
    };
    window.addEventListener('studyaxis:set-discovery-tab', handleSetTab);
    return () => window.removeEventListener('studyaxis:set-discovery-tab', handleSetTab);
  }, []);

  // Fetch live counts if not provided via props
  useEffect(() => {
    if (!initialCityCounts) {
      axios
        .get('/api/colleges?type=india')
        .then((res) => {
          if (Array.isArray(res.data)) {
            const counts: Record<string, number> = {};
            res.data.forEach((col: { city?: string }) => {
              const cName = (col.city || '').toLowerCase().trim();
              if (cName) {
                counts[cName] = (counts[cName] || 0) + 1;
              }
            });
            setCityCounts(counts);
          }
        })
        .catch(() => { });
    }
  }, [initialCityCounts]);

  // Close dropdown on outside click
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setShowMoreCities(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleCityClick = (slug: string) => {
    setSelectedCity(slug);
    router.push(`/india/colleges?city=${encodeURIComponent(slug)}`);
  };

  const handleCourseClick = (categorySlug: string) => {
    router.push(`/india/colleges?category=${encodeURIComponent(categorySlug)}`);
  };

  return (
    <section id="discovery" className="py-5 sm:py-6 px-4 sm:px-6 bg-[#F6F8FC] border-b border-[#E5EAF1]">
      <div className="max-w-7xl mx-auto">
        {/* Header Row: On desktop, [Explore Colleges Your Way] is immediately followed by [By City] [By Course] */}
        <div className="flex flex-col sm:flex-row sm:items-center gap-3 sm:gap-4 mb-4">
          {/* Section Title with Gold Bar */}
          <div className="flex items-center gap-2.5 shrink-0">
            <div className="w-1.5 h-5 bg-[#EBA51B] rounded-full shrink-0" />
            <h2 className="text-base sm:text-lg md:text-xl font-black text-[#0D2348] tracking-tight">
              Explore Colleges Your Way
            </h2>
          </div>

          {/* Mode Switcher Tabs: Directly adjacent to heading on desktop */}
          <div className="inline-flex p-1 bg-white border border-[#E5EAF1] rounded-full shadow-2xs self-start sm:self-auto">
            <button
              type="button"
              onClick={() => setActiveTab('city')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold transition-all cursor-pointer ${activeTab === 'city'
                ? 'bg-[#075B46] text-white shadow-xs'
                : 'text-[#64748B] hover:text-[#0D2348]'
                }`}
            >
              <MapPin size={13} className={activeTab === 'city' ? 'text-emerald-300' : 'text-[#EBA51B]'} />
              <span>By City</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('course')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold transition-all cursor-pointer ${activeTab === 'course'
                ? 'bg-[#075B46] text-white shadow-xs'
                : 'text-[#64748B] hover:text-[#0D2348]'
                }`}
            >
              <GraduationCap size={13} className={activeTab === 'course' ? 'text-emerald-300' : 'text-[#EBA51B]'} />
              <span>By Course</span>
            </button>
          </div>
        </div>

        {/* TAB 1: BY CITY (Single horizontal row of chips matching master reference) */}
        {activeTab === 'city' && (
          <div className="relative">
            <div className="flex items-center gap-2 overflow-x-auto pb-1.5 scrollbar-hide -mx-4 px-4 sm:mx-0 sm:px-0">
              {PRIMARY_CITIES.map((city) => {
                const isMangalore = city.slug === 'mangalore';
                const isSelected = selectedCity.toLowerCase() === city.slug.toLowerCase();
                const liveCount = cityCounts[city.slug.toLowerCase()];
                const desktopCount = isMangalore && liveCount ? `${liveCount} Colleges` : city.displayDesktopCount;
                const mobileCount = isMangalore && liveCount ? `${liveCount}` : city.displayMobileCount;

                return (
                  <button
                    key={city.slug}
                    type="button"
                    onClick={() => handleCityClick(city.slug)}
                    className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-bold whitespace-nowrap shrink-0 transition-all duration-200 cursor-pointer shadow-2xs ${isMangalore
                      ? 'bg-[#075B46] hover:bg-[#064e3b] text-white shadow-xs ring-1 ring-[#075B46]'
                      : isSelected
                        ? 'bg-[#0D2348] text-white shadow-xs'
                        : 'bg-white hover:bg-gray-50 text-[#17243B] border border-[#E5EAF1]'
                      }`}
                  >
                    <MapPin
                      size={13}
                      className={isMangalore ? 'text-emerald-300' : isSelected ? 'text-[#EBA51B]' : 'text-[#EBA51B]'}
                    />
                    <span>{city.name}</span>
                    <span
                      className={`text-[10px] font-semibold ${isMangalore ? 'text-emerald-200' : isSelected ? 'text-amber-200' : 'text-[#64748B]'
                        }`}
                    >
                      <span className="hidden sm:inline">({desktopCount})</span>
                      <span className="sm:hidden">({mobileCount})</span>
                    </span>
                  </button>
                );
              })}

              {/* More Cities Dropdown */}
              <div className="relative shrink-0" ref={dropdownRef}>
                <button
                  type="button"
                  onClick={() => setShowMoreCities(!showMoreCities)}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold bg-white hover:bg-gray-50 text-[#17243B] border border-[#E5EAF1] transition shadow-2xs cursor-pointer"
                  aria-expanded={showMoreCities}
                >
                  <LayoutGrid size={13} className="text-[#64748B]" />
                  <span>More Cities</span>
                  <ChevronDown
                    size={13}
                    className={`text-[#64748B] transition-transform ${showMoreCities ? 'rotate-180' : ''}`}
                  />
                </button>

                {showMoreCities && (
                  <div className="absolute top-full left-0 mt-1.5 w-52 bg-white rounded-xl shadow-lg border border-[#E5EAF1] p-1.5 z-30 animate-in fade-in zoom-in-95 duration-150">
                    <div className="px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-[#64748B] border-b border-gray-100 mb-1">
                      Additional Locations
                    </div>
                    {MORE_CITIES.map((mc) => (
                      <button
                        key={mc.slug}
                        type="button"
                        onClick={() => {
                          setShowMoreCities(false);
                          handleCityClick(mc.slug);
                        }}
                        className="w-full flex items-center justify-between px-2.5 py-1.5 rounded-lg text-xs font-medium text-[#17243B] hover:bg-[#F6F8FC] hover:text-[#0D2348] transition cursor-pointer text-left"
                      >
                        <span className="flex items-center gap-1.5">
                          <MapPin size={11} className="text-[#EBA51B]" />
                          <span>{mc.name}</span>
                        </span>
                        <span className="text-[10px] text-[#64748B] font-semibold">{mc.count}</span>
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* TAB 2: BY COURSE (Compact Course Categories) */}
        {activeTab === 'course' && (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5">
            {COURSE_CATEGORIES.map((cat) => {
              const Icon = cat.icon;
              return (
                <button
                  key={cat.slug}
                  type="button"
                  onClick={() => handleCourseClick(cat.slug)}
                  className="bg-white hover:bg-[#F6F8FC] border border-[#E5EAF1] hover:border-[#EBA51B]/50 rounded-xl p-3 text-left transition shadow-2xs group flex flex-col justify-between cursor-pointer"
                >
                  <div className="w-8 h-8 rounded-lg bg-[#FFF9EB] text-[#EBA51B] flex items-center justify-center mb-2 group-hover:scale-105 transition-transform">
                    <Icon size={16} />
                  </div>
                  <div>
                    <h3 className="text-xs font-bold text-[#0D2348] group-hover:text-[#EBA51B] transition-colors leading-tight mb-1">
                      {cat.name}
                    </h3>
                    <p className="text-[10px] text-[#64748B]">Explore Top Colleges →</p>
                  </div>
                </button>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
