'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import axios from 'axios';

function WhatsAppSvgIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="#25D366" className="shrink-0">
      <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" />
    </svg>
  );
}

interface HomepageHeroSettings {
  badge?: string;
  showBadge?: boolean;
  heroTitle?: string;
  heroSubtitle?: string;
  btn1Text?: string;
  btn1Link?: string;
  btn2Text?: string;
  btn2Link?: string;
  heroImage?: string;
}

const DEFAULT_HERO: Required<HomepageHeroSettings> = {
  badge: 'ADMISSIONS OPEN 2026 – 27',
  showBadge: true,
  heroTitle: 'Your Future.\nOur Guidance.',
  heroSubtitle: 'Explore colleges, discover undergraduate courses and find the right admission opportunities in India and abroad.',
  btn1Text: 'Explore Colleges',
  btn1Link: '/india',
  btn2Text: 'Get Free Counselling',
  btn2Link: 'https://wa.me/919148528115?text=Hi%20StudyAxis%2C%20I%20would%20like%20to%20get%20free%20counselling%20for%20admission%20guidance.',
  heroImage: '/images/studyaxis-hero.webp',
};

export default function HeroSection() {
  const [settings, setSettings] = useState<Required<HomepageHeroSettings>>(DEFAULT_HERO);

  useEffect(() => {
    axios.get<HomepageHeroSettings>('/api/settings/homepage').then(({ data }) => {
      setSettings((current) => ({ ...current, ...data, heroImage: data.heroImage || current.heroImage }));
    }).catch(() => {});
  }, []);

  const titleLines = settings.heroTitle.split(/\r?\n/).filter(Boolean);
  const isExternalButton = /^(https?:|wa\.me\/)/i.test(settings.btn2Link);

  return (
    <section className="relative overflow-hidden bg-gradient-to-b from-[#F2F6FB] via-[#F7F9FC] to-[#EDF3FA] pt-5 pb-8 sm:pt-7 sm:pb-10 lg:pt-10 lg:pb-14">
      {/* 
        DECORATIVE VECTOR CURVES LAYER:
        Recreates the smooth golden-yellow (#E9A21A) and deep navy (#0B2348) swooshes
        flowing from behind the student artwork toward the right and bottom edges.
      */}
      <div className="pointer-events-none absolute inset-0 z-0 overflow-hidden select-none">
        {/* Ambient Top-Right Golden Glow */}
        <div
          className="absolute -top-32 right-0 w-[550px] h-[550px] rounded-full opacity-25 blur-3xl"
          style={{ background: 'radial-gradient(circle, #E9A21A 0%, transparent 70%)' }}
        />
        {/* Ambient Deep Navy Glow */}
        <div
          className="absolute top-28 right-[25%] w-[420px] h-[420px] rounded-full opacity-10 blur-3xl"
          style={{ background: 'radial-gradient(circle, #0B2348 0%, transparent 70%)' }}
        />

        {/* SVG Decorative Curved Waves on Desktop */}
        <svg
          className="hidden lg:block absolute right-0 top-0 h-full w-[60%] min-w-[650px] pointer-events-none"
          viewBox="0 0 800 600"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          preserveAspectRatio="none"
        >
          {/* Deep Navy Curved Wave */}
          <path
            d="M 280 600 C 460 520, 680 430, 800 480 L 800 600 Z"
            fill="url(#navyGrad)"
            opacity="0.85"
          />
          {/* Golden Yellow Curved Arc */}
          <path
            d="M 420 0 C 580 80, 720 220, 800 160 L 800 0 Z"
            fill="url(#goldGradTop)"
            opacity="0.9"
          />
          <path
            d="M 240 600 C 420 540, 600 480, 800 520 L 800 550 C 620 520, 440 560, 240 600 Z"
            fill="url(#goldGradBottom)"
            opacity="0.95"
          />
          <defs>
            <linearGradient id="navyGrad" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#0B2348" stopOpacity="0.8" />
              <stop offset="100%" stopColor="#071B38" stopOpacity="0.95" />
            </linearGradient>
            <linearGradient id="goldGradTop" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#F4B333" stopOpacity="0.8" />
              <stop offset="100%" stopColor="#E9A21A" stopOpacity="0.95" />
            </linearGradient>
            <linearGradient id="goldGradBottom" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="#E9A21A" stopOpacity="0.9" />
              <stop offset="100%" stopColor="#F4B333" stopOpacity="1" />
            </linearGradient>
          </defs>
        </svg>
      </div>

      {/* HERO SECTION MAIN CONTENT */}
      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 z-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 sm:gap-8 lg:gap-6 items-center">
          {/* LEFT CONTENT (6 cols desktop) */}
          <div className="lg:col-span-6 flex flex-col items-start text-left z-20">
            {/* Admissions Badge */}
            {settings.showBadge && <div className="inline-flex items-center gap-1.5 sm:gap-2 px-3 sm:px-4 py-1 sm:py-1.5 rounded-full bg-[#FFF0CC] border border-[#E9A21A]/35 shadow-2xs mb-3 sm:mb-4 lg:mb-6">
              <span className="w-1.5 sm:w-2 h-1.5 sm:h-2 rounded-full bg-[#E9A21A] animate-pulse" />
              <span className="text-[10px] sm:text-xs font-bold uppercase tracking-wider text-[#946200]">
                {settings.badge}
              </span>
            </div>}

            {/* Main Heading */}
            <h1 className="text-[32px] sm:text-4xl lg:text-[56px] font-extrabold text-[#10284B] tracking-tight leading-[1.14] mb-3 sm:mb-4 lg:mb-5">
              {titleLines.map((line, index) => <span key={`${line}-${index}`} className={index === titleLines.length - 1 ? 'text-[#946200]' : undefined}>{line}{index < titleLines.length - 1 && <br />}</span>)}
            </h1>

            {/* Description */}
            <p className="text-[15px] sm:text-base lg:text-[17px] text-[#475569] font-normal leading-relaxed max-w-lg mb-4 sm:mb-6 lg:mb-8">
              {settings.heroSubtitle}
            </p>

            {/* Action Buttons */}
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 sm:gap-4 w-full sm:w-auto">
              <Link
                href={settings.btn1Link || '/india'}
                className="inline-flex items-center justify-center gap-2.5 bg-[#0B2348] hover:bg-[#071B38] text-white px-6 sm:px-7 py-3 sm:py-3.5 rounded-full font-bold text-xs sm:text-sm lg:text-base shadow-md hover:shadow-lg hover:-translate-y-0.5 active:translate-y-0 transition-all duration-200"
              >
                <span>{settings.btn1Text}</span>
                <ArrowRight size={16} className="text-[#E9A21A]" />
              </Link>

              <a
                href={settings.btn2Link}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2.5 bg-white hover:bg-gray-50 text-[#0B2348] border border-[#E5E9F0] hover:border-gray-300 px-5 sm:px-6 py-3 sm:py-3.5 rounded-full font-semibold text-xs sm:text-sm lg:text-base shadow-2xs hover:shadow transition-all duration-200"
              >
                <span>{settings.btn2Text}</span>
                {isExternalButton && <WhatsAppSvgIcon />}
              </a>
            </div>
          </div>

          {/* 
            RIGHT VISUAL: Integrated Student & Campus Artwork with 4-way CSS mask feathering
            (occupies 6 cols on desktop, responsive block on mobile)
          */}
          <div className="lg:col-span-6 relative flex justify-center lg:justify-end z-10 mt-3 sm:mt-5 lg:mt-0">
            <div
              className="relative w-full max-w-md sm:max-w-lg lg:max-w-none flex justify-center lg:justify-end overflow-hidden"
              style={{
                maskImage:
                  'linear-gradient(to right, transparent 0%, rgba(0,0,0,0.85) 10%, black 22%, black 100%), linear-gradient(to bottom, transparent 0%, black 6%, black 86%, transparent 100%)',
                WebkitMaskImage:
                  'linear-gradient(to right, transparent 0%, rgba(0,0,0,0.85) 10%, black 22%, black 100%), linear-gradient(to bottom, transparent 0%, black 6%, black 86%, transparent 100%)',
                maskComposite: 'intersect',
                WebkitMaskComposite: 'source-in',
              }}
            >
              <img
                src={settings.heroImage}
                alt="Two Indian college students with books on university campus"
                className="w-full h-auto max-h-[250px] sm:max-h-[340px] lg:max-h-[500px] object-contain object-bottom-right select-none pointer-events-none drop-shadow-xs"
              />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
