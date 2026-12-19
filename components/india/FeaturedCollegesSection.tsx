'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import axios from 'axios';
import Link from 'next/link';
import { ArrowRight, Building2, ChevronLeft, ChevronRight, Pause, Play, RotateCcw } from 'lucide-react';
import FeaturedCollegeCard, { FeaturedCollegeCardData } from './FeaturedCollegeCard';

export type College = FeaturedCollegeCardData & { type?: 'india' | 'abroad'; featured?: boolean; featuredOrder?: number; active?: boolean };
export interface CarouselSettings {
  enabled: boolean; autoplay: boolean; autoplayInterval: number; speed: 'slow' | 'normal' | 'fast'; transitionDuration: number;
  pauseOnHover: boolean; pauseOnInteraction: boolean; resumeDelay: number; infiniteLoop: boolean; centerScale: number; sideScale: number;
  cardGap: number; cardsDesktop: number; cardsTablet: number; cardsMobile: number; mobileAutoplay: boolean; mobileSpeed: 'slow' | 'normal' | 'fast';
  showArrows: boolean; showPagination: boolean; reducedMotion: 'respect' | 'always-animate';
}
export const DEFAULT_SETTINGS: CarouselSettings = { enabled: true, autoplay: true, autoplayInterval: 5000, speed: 'slow', transitionDuration: 700, pauseOnHover: true, pauseOnInteraction: true, resumeDelay: 4000, infiniteLoop: true, centerScale: 1, sideScale: 1, cardGap: 18, cardsDesktop: 4, cardsTablet: 3, cardsMobile: 3, mobileAutoplay: true, mobileSpeed: 'slow', showArrows: true, showPagination: true, reducedMotion: 'respect' };
export interface FeaturedCollegesSectionProps { initialColleges?: College[]; initialSettings?: CarouselSettings; filterCity?: string; filterCourse?: string; excludeCollegeId?: string; heading?: string; description?: string; onResetFilters?: () => void; onEnquire?: (collegeName: string, city: string) => void; }

export default function FeaturedCollegesSection({ initialColleges, initialSettings, filterCity = '', filterCourse = '', excludeCollegeId, heading = 'Featured Colleges', description = 'Explore top universities and medical colleges across India.', onResetFilters, onEnquire }: FeaturedCollegesSectionProps) {
  const filterExcluded = useCallback((items: College[]) => items.filter((college) => String(college._id) !== String(excludeCollegeId)), [excludeCollegeId]);
  const [colleges, setColleges] = useState<College[]>(() => filterExcluded(initialColleges || []));
  const [settings, setSettings] = useState<CarouselSettings>(initialSettings || DEFAULT_SETTINGS);
  const [loading, setLoading] = useState(!initialColleges);
  const [error, setError] = useState<string | null>(null);
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);
  const [hovered, setHovered] = useState(false);
  const [interactionPaused, setInteractionPaused] = useState(false);
  const viewportRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const hoverRef = useRef(false);
  const resumeRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const dragRef = useRef<{ x: number; moved: boolean } | null>(null);

  const scheduleResume = useCallback(() => {
    if (!settings.pauseOnInteraction) return;
    setInteractionPaused(true);
    if (resumeRef.current) clearTimeout(resumeRef.current);
    resumeRef.current = setTimeout(() => { setInteractionPaused(false); }, settings.resumeDelay);
  }, [settings.pauseOnInteraction, settings.resumeDelay]);
  const move = useCallback((direction: 1 | -1) => {
    if (colleges.length < 2) return;
    scheduleResume();
    setActive((index) => settings.infiniteLoop ? (index + direction + colleges.length) % colleges.length : Math.max(0, Math.min(colleges.length - 1, index + direction)));
  }, [colleges.length, scheduleResume, settings.infiniteLoop]);

  useEffect(() => () => { if (resumeRef.current) clearTimeout(resumeRef.current); }, []);
  useEffect(() => {
    let cancelled = false;
    if (initialColleges !== undefined && !filterCity && !filterCourse) return;
    const query = filterCity || filterCourse ? `/api/colleges?type=india&city=${encodeURIComponent(filterCity)}&course=${encodeURIComponent(filterCourse)}` : '/api/colleges?featured=true';
    Promise.all([axios.get<College[]>(query), axios.get<CarouselSettings>('/api/settings/featured-carousel')]).then(([collegeResponse, settingsResponse]) => {
      if (cancelled) return;
      setColleges(filterExcluded(Array.isArray(collegeResponse.data) ? collegeResponse.data : []));
      setSettings({ ...DEFAULT_SETTINGS, ...settingsResponse.data, centerScale: 1, sideScale: 1, cardsDesktop: 4, cardsMobile: 3 });
      setLoading(false);
    }).catch(() => { if (!cancelled) { setLoading(false); setError('Unable to load featured colleges.'); } });
    return () => { cancelled = true; };
  }, [filterCity, filterCourse, filterExcluded, initialColleges]);

  const copies = colleges.length > 1 ? [...colleges, ...colleges, ...colleges] : colleges;
  const motionDuration = settings.speed === 'fast' ? 32 : settings.speed === 'normal' ? 50 : 70;
  useEffect(() => {
    const viewport = viewportRef.current;
    const track = trackRef.current;
    if (!viewport || !track || colleges.length === 0) return;
      const centerItem = track.children[colleges.length + active] as HTMLElement | undefined;
      if (!centerItem) return;
      const isDesktop = window.innerWidth >= 1024;
      const desktopStartItem = isDesktop
        ? (track.children[colleges.length + Math.max(active - 1, 0)] as HTMLElement | undefined)
        : undefined;
      const offset = desktopStartItem
        ? -desktopStartItem.offsetLeft
        : viewport.clientWidth / 2 - (centerItem.offsetLeft + centerItem.offsetWidth / 2);
    const groupEnd = track.children[colleges.length] as HTMLElement | undefined;
    if (!groupEnd) return;
    const groupDistance = groupEnd.offsetLeft - (track.children[0] as HTMLElement).offsetLeft;
    track.style.setProperty('--carousel-start', `${offset}px`);
    track.style.setProperty('--carousel-distance', `${groupDistance}px`);
    const onResize = () => {
      const current = track.children[colleges.length + active] as HTMLElement | undefined;
      if (!current) return;
      const currentStart = window.innerWidth >= 1024
        ? (track.children[colleges.length + Math.max(active - 1, 0)] as HTMLElement | undefined)
        : undefined;
      const currentOffset = currentStart
        ? -currentStart.offsetLeft
        : viewport.clientWidth / 2 - (current.offsetLeft + current.offsetWidth / 2);
      track.style.setProperty('--carousel-start', `${currentOffset}px`);
    };
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, [active, colleges.length]);

  const hasFilter = Boolean(filterCity || filterCourse);
  return <section id="featured-colleges" className={`relative overflow-hidden border-b border-[#E5EAF1] bg-[#FFFDF8] px-4 py-9 sm:px-6 lg:py-12 ${settings.enabled ? '' : 'hidden'}`}>
    <div className="mx-auto max-w-7xl">
      <div className="mb-7 flex flex-wrap items-end justify-between gap-4"><div><span className="mb-2 inline-flex rounded-full bg-[#FFF0C7] px-3 py-1 text-[10px] font-black uppercase tracking-[0.14em] text-[#0D2348]">Study in India</span><h2 className="font-serif text-3xl font-black tracking-tight text-[#0D2348] sm:text-4xl">{heading}</h2><p className="mt-1 text-sm text-[#52627A]">{description}</p></div><Link href="/india/colleges" className="inline-flex items-center gap-2 rounded-full border border-[#D5DDE8] bg-white px-4 py-2 text-xs font-black text-[#0D2348] shadow-sm">View All Colleges <ArrowRight size={14} /></Link></div>
      {loading && <div className="grid gap-4 sm:grid-cols-3 lg:grid-cols-4">{[1, 2, 3, 4].map((item) => <div key={item} className="h-[410px] animate-pulse rounded-[22px] bg-[#EDF2F7]" />)}</div>}
      {!loading && error && <div className="rounded-2xl border border-red-100 bg-white p-8 text-center text-sm text-red-700">{error}</div>}
      {!loading && !error && colleges.length === 0 && <div className="rounded-2xl border border-[#E5EAF1] bg-white p-10 text-center"><Building2 className="mx-auto mb-2 text-[#52627A]" /><p className="font-bold text-[#0D2348]">{hasFilter ? 'No colleges match your filters.' : 'Colleges will appear as soon as published.'}</p>{hasFilter && onResetFilters && <button onClick={onResetFilters} className="mt-4 inline-flex items-center gap-2 rounded-xl bg-[#EBA51B] px-4 py-2 text-xs font-black text-[#0D2348]"><RotateCcw size={13} /> Reset filters</button>}</div>}
      {!loading && !error && colleges.length > 0 && <div className="relative" onMouseEnter={() => { hoverRef.current = true; setHovered(true); }} onMouseLeave={() => { hoverRef.current = false; setHovered(false); setInteractionPaused(false); }} onPointerEnter={() => { hoverRef.current = true; setHovered(true); }} onPointerLeave={() => { hoverRef.current = false; setHovered(false); setInteractionPaused(false); }}>
        <div className="flex items-center gap-2 sm:gap-4"><button type="button" aria-label="Previous colleges" onClick={() => move(-1)} className="z-10 flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#0D2348] text-white shadow-lg"><ChevronLeft size={20} /></button>
          <div ref={viewportRef} className="min-w-0 flex-1 overflow-hidden py-3" onPointerEnter={() => { hoverRef.current = true; setHovered(true); }} onPointerLeave={() => { hoverRef.current = false; setHovered(false); setInteractionPaused(false); }} onPointerDown={(event) => { if ((event.target as HTMLElement).closest('a,button')) return; hoverRef.current = true; setHovered(true); dragRef.current = { x: event.clientX, moved: false }; scheduleResume(); (event.currentTarget as HTMLElement).setPointerCapture?.(event.pointerId); }} onPointerMove={(event) => { if (dragRef.current && Math.abs(event.clientX - dragRef.current.x) > 8) dragRef.current.moved = true; }} onPointerUp={(event) => { const drag = dragRef.current; dragRef.current = null; if (!drag) return; const delta = event.clientX - drag.x; if (Math.abs(delta) > 35) move(delta > 0 ? -1 : 1); }}>
            <div ref={trackRef} className={`featured-carousel-track flex items-stretch gap-4 will-change-transform ${settings.pauseOnHover ? 'pause-on-hover' : ''} ${settings.reducedMotion === 'respect' ? 'respect-motion' : ''}`} style={{ animationPlayState: paused || (settings.pauseOnHover && hovered) || interactionPaused ? 'paused' : 'running', animationDuration: `${motionDuration}s` }} tabIndex={0} onKeyDown={(event) => { if (event.key === 'ArrowLeft') move(-1); if (event.key === 'ArrowRight') move(1); }}>
              {copies.map((college, itemIndex) => { const isCenter = itemIndex === colleges.length + active; return <div key={`${college._id}-${itemIndex}`} onMouseEnter={() => { hoverRef.current = true; setHovered(true); }} className="min-w-0 shrink-0 basis-[105%] sm:basis-1/3 lg:basis-[23%]"><FeaturedCollegeCard college={college} duplicate={itemIndex < colleges.length || itemIndex >= colleges.length * 2} active={isCenter} onEnquire={onEnquire} /></div>; })}
            </div>
          </div>
          <button type="button" aria-label="Next colleges" onClick={() => move(1)} className="z-10 flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#0D2348] text-white shadow-lg"><ChevronRight size={20} /></button>
        </div>
        {settings.showPagination && colleges.length > 1 && <div className="mt-5 flex items-center justify-center gap-3"><button type="button" aria-label={paused ? 'Resume carousel' : 'Pause carousel'} onClick={() => setPaused((value) => !value)} className="text-[#52627A]">{paused ? <Play size={13} /> : <Pause size={13} />}</button><div className="flex gap-1.5">{colleges.map((college, index) => <button key={college._id} type="button" aria-label={`Go to slide ${index + 1}`} onClick={() => { setActive(index); scheduleResume(); }} className={`h-1.5 rounded-full transition-all ${active === index ? 'w-6 bg-[#EBA51B]' : 'w-1.5 bg-[#CBD5E1]'}`} />)}</div></div>}
      </div>}
    </div>
    <style>{`@keyframes featured-carousel-train { from { transform: translate3d(var(--carousel-start, 0px), 0, 0); } to { transform: translate3d(calc(var(--carousel-start, 0px) - var(--carousel-distance, 0px)), 0, 0); } } .featured-carousel-track { animation-name: featured-carousel-train; animation-timing-function: linear; animation-iteration-count: infinite; } .featured-carousel-track.pause-on-hover:hover, .featured-carousel-track.pause-on-hover:focus-within { animation-play-state: paused !important; }`}</style>
  </section>;
}
