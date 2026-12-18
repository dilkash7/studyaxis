'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import axios from 'axios';
import {
  Cpu,
  Stethoscope,
  Activity,
  Laptop,
  Briefcase,
  Pill,
  Palette,
  ArrowRight,
  BookOpen,
  GraduationCap
} from 'lucide-react';

interface StreamCategory {
  id: string;
  name: string;
  slug: string;
  categoryQuery: string;
  icon: React.ComponentType<{ size?: number; className?: string }>;
  color: string;
  bgLight: string;
  description: string;
  sampleCourses: string[];
}

const CATEGORIES: StreamCategory[] = [
  {
    id: 'engineering',
    name: 'Engineering & Technology',
    slug: 'engineering',
    categoryQuery: 'engineering',
    icon: Cpu,
    color: '#0B2348',
    bgLight: '#EEF4FF',
    description: 'Technical, algorithmic & physical engineering disciplines driving industrial innovation.',
    sampleCourses: ['B.Tech CS & AI', 'B.Tech IT', 'Mechanical', 'Civil', 'ECE', 'Robotics'],
  },
  {
    id: 'medical',
    name: 'Medical',
    slug: 'medical',
    categoryQuery: 'medical',
    icon: Stethoscope,
    color: '#DC2626',
    bgLight: '#FEF2F2',
    description: 'Premier clinical degrees in modern allopathic medicine, surgery & dental health.',
    sampleCourses: ['MBBS', 'BDS'],
  },
  {
    id: 'allied-health',
    name: 'Allied Health Sciences',
    slug: 'allied-health',
    categoryQuery: 'allied health',
    icon: Activity,
    color: '#059669',
    bgLight: '#ECFDF5',
    description: 'High-demand diagnostic, clinical therapy, nursing & surgical assistance programmes.',
    sampleCourses: ['B.Sc Nursing', 'BPT (Physiotherapy)', 'BASLP', 'B.Sc MLT', 'Radiology', 'Perfusion'],
  },
  {
    id: 'computer-applications',
    name: 'Computer Applications',
    slug: 'computer-applications',
    categoryQuery: 'computer applications',
    icon: Laptop,
    color: '#7C3AED',
    bgLight: '#F5F3FF',
    description: 'Software development, cloud computing, cybersecurity & enterprise IT applications.',
    sampleCourses: ['BCA', 'B.Sc Computer Science', 'B.Sc Data Science', 'B.Sc AI & ML'],
  },
  {
    id: 'management-commerce',
    name: 'Management & Commerce',
    slug: 'management',
    categoryQuery: 'management',
    icon: Briefcase,
    color: '#D97706',
    bgLight: '#FFFBEB',
    description: 'Business leadership, accounting, corporate finance & modern international commerce.',
    sampleCourses: ['BBA Regular', 'BBA Aviation', 'B.Com Logistics', 'B.Com Professional', 'MBA'],
  },
  {
    id: 'pharmacy',
    name: 'Pharmacy',
    slug: 'pharmacy',
    categoryQuery: 'pharmacy',
    icon: Pill,
    color: '#EA580C',
    bgLight: '#FFF7ED',
    description: 'Pharmaceutical formulation, medicinal chemistry, clinical trial pharmacy & drug research.',
    sampleCourses: ['B.Pharm (4 Years)', 'D.Pharm (2 Years)', 'Pharm.D (6 Years Doctor of Pharmacy)'],
  },
  {
    id: 'arts-science',
    name: 'Arts, Science & Design',
    slug: 'science',
    categoryQuery: 'science',
    icon: Palette,
    color: '#2563EB',
    bgLight: '#EFF6FF',
    description: 'Fundamental research sciences, creative industrial design, psychology & humanities.',
    sampleCourses: ['B.Sc Forensic Science', 'B.Des Fashion/Interior', 'B.Sc Biotechnology', 'BA Journalism'],
  },
];

export default function CourseCategoriesGrid() {
  const [courseCounts, setCourseCounts] = useState<Record<string, number>>({});

  useEffect(() => {
    axios
      .get('/api/courses')
      .then((res) => {
        const counts: Record<string, number> = {};
        if (Array.isArray(res.data)) {
          res.data.forEach((c: { mainCategory?: string }) => {
            const raw = (c.mainCategory || '').toLowerCase();
            if (raw.includes('engineer')) counts['engineering'] = (counts['engineering'] || 0) + 1;
            else if (raw === 'medical') counts['medical'] = (counts['medical'] || 0) + 1;
            else if (raw.includes('allied') || raw.includes('nurs') || raw.includes('physio') || raw.includes('paramed')) {
              counts['allied-health'] = (counts['allied-health'] || 0) + 1;
            } else if (raw.includes('computer')) counts['computer-applications'] = (counts['computer-applications'] || 0) + 1;
            else if (raw.includes('manage') || raw.includes('commerce') || raw.includes('aviation')) {
              counts['management-commerce'] = (counts['management-commerce'] || 0) + 1;
            } else if (raw.includes('pharm')) counts['pharmacy'] = (counts['pharmacy'] || 0) + 1;
            else if (raw.includes('sci') || raw.includes('art') || raw.includes('des')) {
              counts['arts-science'] = (counts['arts-science'] || 0) + 1;
            }
          });
        }
        setCourseCounts(counts);
      })
      .catch(() => {});
  }, []);

  return (
    <section className="py-12 sm:py-16 lg:py-20 px-4 sm:px-6 bg-white border-b border-[#E5E9F0]">
      <div className="max-w-7xl mx-auto">
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto mb-10 sm:mb-12">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#FFF0CC] text-[#0B2348] text-xs font-bold uppercase tracking-wider mb-2.5">
            <BookOpen size={13} className="text-[#E9A21A]" />
            <span>Academic Streams</span>
          </div>
          <h2 className="text-2xl sm:text-3xl lg:text-4xl font-black text-[#0B2348] tracking-tight mb-3">
            Explore Courses That Match Your Goals
          </h2>
          <p className="text-xs sm:text-sm lg:text-base text-[#53647D] leading-relaxed">
            Browse structured course categories and find accredited institutions in India offering your desired undergraduate specialization.
          </p>
        </div>

        {/* Responsive Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 sm:gap-5">
          {CATEGORIES.map((cat) => {
            const Icon = cat.icon;
            const count = courseCounts[cat.id] || 0;
            const countLabel = count > 0 ? `${count}+ Course Options` : 'Programmes Available';
            const filterUrl = `/india/colleges?category=${encodeURIComponent(cat.categoryQuery)}`;

            return (
              <div
                key={cat.id}
                className="bg-[#F7F9FC] rounded-2xl p-5 border border-[#E5E9F0] hover:border-[#E9A21A]/50 hover:bg-white hover:shadow-lg transition-all duration-300 flex flex-col justify-between group"
              >
                <div>
                  {/* Top Bar: Icon + Count */}
                  <div className="flex items-center justify-between mb-4">
                    <div
                      className="w-11 h-11 rounded-xl flex items-center justify-center transition-transform duration-200 group-hover:scale-110 shadow-2xs"
                      style={{ backgroundColor: cat.bgLight, color: cat.color }}
                    >
                      <Icon size={22} />
                    </div>
                    <span className="text-[11px] font-bold text-[#0B2348] bg-white px-2.5 py-1 rounded-full border border-gray-200 shadow-2xs">
                      {countLabel}
                    </span>
                  </div>

                  {/* Title & Description */}
                  <h3 className="text-base sm:text-lg font-black text-[#0B2348] group-hover:text-[#E9A21A] transition-colors mb-2">
                    {cat.name}
                  </h3>
                  <p className="text-xs text-[#53647D] leading-relaxed mb-4">
                    {cat.description}
                  </p>

                  {/* Sample Courses Chips */}
                  <div className="flex flex-wrap gap-1.5 mb-5">
                    {cat.sampleCourses.map((cName) => (
                      <span
                        key={cName}
                        className="text-[10px] font-semibold text-[#172033] bg-white border border-gray-200 px-2 py-0.5 rounded-md"
                      >
                        {cName}
                      </span>
                    ))}
                  </div>
                </div>

                {/* Footer Action */}
                <div className="pt-3 border-t border-gray-200/60">
                  <Link
                    href={filterUrl}
                    className="inline-flex items-center justify-between w-full text-xs font-bold text-[#0B2348] group-hover:text-[#E9A21A] transition-colors"
                  >
                    <span>Explore Colleges</span>
                    <ArrowRight size={14} className="group-hover:translate-x-1 transition-transform" />
                  </Link>
                </div>
              </div>
            );
          })}

          {/* 8th Slot: View All Indian Colleges Discovery Card */}
          <div className="bg-gradient-to-br from-[#0B2348] to-[#071832] rounded-2xl p-5 text-white flex flex-col justify-between shadow-md">
            <div>
              <div className="w-11 h-11 rounded-xl bg-[#E9A21A]/20 text-[#E9A21A] flex items-center justify-center mb-4">
                <GraduationCap size={24} />
              </div>
              <h3 className="text-base sm:text-lg font-black text-white mb-2">
                Need Help Finding the Right Stream?
              </h3>
              <p className="text-xs text-gray-300 leading-relaxed mb-4">
                Our education counsellors evaluate your 12th marks, interests, and budget to recommend the most suitable course.
              </p>
            </div>
            <div className="pt-3 border-t border-white/10 flex flex-col gap-2">
              <Link
                href="/india/colleges"
                className="w-full text-center bg-[#E9A21A] hover:bg-[#D9A12E] text-[#071832] font-black py-2.5 px-3 rounded-xl text-xs transition"
              >
                Browse All 200+ Courses
              </Link>
              <a
                href="#enquiry"
                className="w-full text-center text-xs font-bold text-gray-300 hover:text-white transition py-1"
              >
                Get Free Counselling →
              </a>
            </div>
          </div>
        </div>

      </div>
    </section>
  );
}

