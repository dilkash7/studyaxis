'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import axios from 'axios';
import { MapPin, ArrowRight, Building2, Sparkles } from 'lucide-react';

interface CityItem {
  name: string;
  slug: string;
  tagline: string;
  description: string;
  highlight: string;
  image: string;
}

const CITIES_DATA: CityItem[] = [
  {
    name: 'Mangalore',
    slug: 'mangalore',
    tagline: 'Healthcare & Engineering Hub',
    description: 'Premier coastal education hub renowned for Medical, Allied Health, Engineering & Management campuses.',
    highlight: 'Top Allied Health & Medical Colleges',
    image: 'https://images.unsplash.com/photo-1562774053-701939374585?auto=format&fit=crop&w=800&q=80',
  },
  {
    name: 'Bangalore',
    slug: 'bangalore',
    tagline: 'Silicon Valley of India',
    description: 'India’s tech capital offering world-class Computer Applications, Engineering, and Business administration degrees.',
    highlight: 'Tech, AI & Startup Ecosystem',
    image: 'https://images.unsplash.com/photo-1596176530529-78163a4f7af2?auto=format&fit=crop&w=800&q=80',
  },
  {
    name: 'Mysore',
    slug: 'mysore',
    tagline: 'Heritage & Academic Centre',
    description: 'Historic city known for serene campus environments, Pharmacy institutions, and distinguished University affiliations.',
    highlight: 'Pure Sciences & Traditional Universities',
    image: 'https://images.unsplash.com/photo-1600100397608-f010e42e4e7e?auto=format&fit=crop&w=800&q=80',
  },
  {
    name: 'Manipal',
    slug: 'manipal',
    tagline: 'Global University Town',
    description: 'Internationally recognized university destination attracting students across 60+ countries for cutting-edge programmes.',
    highlight: 'Global Campus Life & Research Facilities',
    image: 'https://images.unsplash.com/photo-1541339907198-e08756dedf3f?auto=format&fit=crop&w=800&q=80',
  },
  {
    name: 'Chennai',
    slug: 'chennai',
    tagline: 'Industrial & Research Hub',
    description: 'Major South Indian academic corridor with exceptional engineering institutes, research centres, and medical schools.',
    highlight: 'Industrial Training & Placements',
    image: 'https://images.unsplash.com/photo-1582510003544-4d00b7f74220?auto=format&fit=crop&w=800&q=80',
  },
  {
    name: 'Other Cities',
    slug: 'all',
    tagline: 'Pan-India Institutions',
    description: 'Explore opportunities across Kerala, Maharashtra, Delhi NCR, Tamil Nadu, and expanding university clusters.',
    highlight: 'Multi-State Campus Admissions',
    image: 'https://images.unsplash.com/photo-1523050854058-8df90110c9f1?auto=format&fit=crop&w=800&q=80',
  },
];

export default function CityDiscoveryGrid() {
  const [cityCounts, setCityCounts] = useState<Record<string, number>>({});

  useEffect(() => {
    axios
      .get('/api/colleges?type=india')
      .then((res) => {
        const counts: Record<string, number> = {};
        if (Array.isArray(res.data)) {
          res.data.forEach((col: { city?: string }) => {
            const rawCity = (col.city || '').toLowerCase().trim();
            counts[rawCity] = (counts[rawCity] || 0) + 1;
          });
        }
        setCityCounts(counts);
      })
      .catch(() => {});
  }, []);

  const getCollegeCount = (slug: string) => {
    if (slug === 'all') {
      const total = Object.values(cityCounts).reduce((a, b) => a + b, 0);
      return total > 0 ? `${total} Colleges Total` : 'All India Colleges';
    }
    const count = cityCounts[slug.toLowerCase()] || 0;
    return count > 0 ? `${count} ${count === 1 ? 'College' : 'Colleges'} Available` : 'Admissions Open';
  };

  return (
    <section className="py-12 sm:py-16 lg:py-20 px-4 sm:px-6 bg-[#F7F9FC]">
      <div className="max-w-7xl mx-auto">
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto mb-10 sm:mb-12">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#FFF0CC] text-[#0B2348] text-xs font-bold uppercase tracking-wider mb-2.5">
            <MapPin size={13} className="text-[#E9A21A]" />
            <span>Campus Locations</span>
          </div>
          <h2 className="text-2xl sm:text-3xl lg:text-4xl font-black text-[#0B2348] tracking-tight mb-3">
            Explore Colleges by City
          </h2>
          <p className="text-xs sm:text-sm lg:text-base text-[#53647D] leading-relaxed">
            Discover educational institutions across popular student destinations in India with verified courses and structured admissions guidance.
          </p>
        </div>

        {/* Responsive Grid: 3 cols desktop, 2 cols tablet, 1-2 cols mobile */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-6">
          {CITIES_DATA.map((city) => {
            const collegeCountStr = getCollegeCount(city.slug);
            const destinationUrl =
              city.slug === 'all' ? '/india/colleges' : `/india/colleges?city=${encodeURIComponent(city.slug)}`;

            return (
              <div
                key={city.name}
                className="group bg-white rounded-2xl overflow-hidden border border-[#E5E9F0] shadow-xs hover:shadow-xl hover:border-[#E9A21A]/50 transition-all duration-300 flex flex-col justify-between"
              >
                {/* City Image Header */}
                <div className="relative h-44 sm:h-48 overflow-hidden bg-gray-100">
                  <img
                    src={city.image}
                    alt={`${city.name} Education Campuses`}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    loading="lazy"
                  />
                  {/* Subtle Gradient for Badge Contrast */}
                  <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent" />

                  {/* College Count Pill */}
                  <div className="absolute top-3 left-3 bg-[#0B2348]/90 backdrop-blur-xs text-white px-2.5 py-1 rounded-full text-[11px] font-bold border border-white/20 shadow-xs flex items-center gap-1.5">
                    <Building2 size={12} className="text-[#E9A21A]" />
                    <span>{collegeCountStr}</span>
                  </div>

                  {/* City Title on Image */}
                  <div className="absolute bottom-3 left-3 right-3 text-white">
                    <h3 className="text-xl font-black leading-tight text-white drop-shadow-sm">
                      {city.name}
                    </h3>
                    <p className="text-xs text-[#E9A21A] font-semibold drop-shadow-xs">
                      {city.tagline}
                    </p>
                  </div>
                </div>

                {/* Card Body */}
                <div className="p-4 sm:p-5 flex-1 flex flex-col justify-between">
                  <div>
                    <p className="text-xs sm:text-sm text-[#53647D] leading-relaxed mb-4">
                      {city.description}
                    </p>
                    
                    {/* Highlight Tag */}
                    <div className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-[#0B2348] bg-[#F5F7FA] px-2.5 py-1 rounded-lg mb-4">
                      <Sparkles size={12} className="text-[#E9A21A]" />
                      <span className="truncate">{city.highlight}</span>
                    </div>
                  </div>

                  {/* Action Link */}
                  <div className="pt-3 border-t border-gray-100">
                    <Link
                      href={destinationUrl}
                      className="inline-flex items-center justify-between w-full text-xs sm:text-sm font-bold text-[#0B2348] group-hover:text-[#E9A21A] transition-colors"
                    >
                      <span>Explore {city.name} Colleges</span>
                      <div className="w-7 h-7 rounded-full bg-[#F5F7FA] group-hover:bg-[#FFF0CC] flex items-center justify-center transition-colors">
                        <ArrowRight size={14} className="text-[#0B2348] group-hover:text-[#E9A21A]" />
                      </div>
                    </Link>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

      </div>
    </section>
  );
}

