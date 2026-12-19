'use client';
import { useState, useEffect, useCallback } from 'react';
import Image from 'next/image';
import { Images, X, ChevronLeft, ChevronRight } from 'lucide-react';
import { CollegeData, MediaData } from '@/lib/collegeTypes';

interface CampusGallerySectionProps {
  college: CollegeData;
  media: MediaData[];
  title?: string;
  subtitle?: string;
}

export default function CampusGallerySection({
  college,
  media,
  title = 'Campus Gallery',
  subtitle = 'Photos of the campus and academic spaces.',
}: CampusGallerySectionProps) {
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);

  const seenUrls = new Set<string>();
  const galleryItems: Array<{ url: string; title: string; caption: string }> = [];

  const isLogoLike = (url: string) => {
    const lower = url.toLowerCase();
    return lower.includes('logo') || lower.includes('icon') ||
      (lower.includes('bing.net') && (lower.includes('h=180') || lower.includes('haha')));
  };

  const addPhoto = (url?: string, photoTitle?: string, caption?: string) => {
    if (!url || seenUrls.has(url) || isLogoLike(url)) return;
    seenUrls.add(url);
    galleryItems.push({
      url,
      title: photoTitle || `${college.name} Campus`,
      caption: caption || '',
    });
  };

  if (media && media.length > 0) {
    media.forEach((m: MediaData) => {
      const url = m.mediaUrl || m.url;
      if (url) addPhoto(url, m.title, m.caption || m.description);
    });
  }
  if (college.image) addPhoto(college.image, `${college.name} Campus`, 'Main Campus View');
  if (college.banner) addPhoto(college.banner, `${college.name} Infrastructure`, 'Campus Infrastructure');

  const handleKeyDown = useCallback(
    (e: KeyboardEvent) => {
      if (lightboxIndex === null) return;
      if (e.key === 'Escape') setLightboxIndex(null);
      if (e.key === 'ArrowRight') setLightboxIndex((lightboxIndex + 1) % galleryItems.length);
      if (e.key === 'ArrowLeft')
        setLightboxIndex((lightboxIndex - 1 + galleryItems.length) % galleryItems.length);
    },
    [lightboxIndex, galleryItems.length]
  );

  useEffect(() => {
    if (lightboxIndex !== null) {
      document.body.style.overflow = 'hidden';
      window.addEventListener('keydown', handleKeyDown);
    } else {
      document.body.style.overflow = 'auto';
    }
    return () => {
      document.body.style.overflow = 'auto';
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [lightboxIndex, handleKeyDown]);

  if (galleryItems.length === 0) return null;

  const featuredPhoto = galleryItems[0];
  const thumbnails = galleryItems.slice(1, 5);

  return (
    <section id="gallery" className="scroll-mt-28 sm:scroll-mt-32 space-y-4">
      <div className="flex items-end justify-between gap-4 pb-2 border-b border-slate-200/80">
        <div>
          <h2 className="text-lg sm:text-xl font-extrabold text-[#0B2348] tracking-tight">
            {title}
          </h2>
          <p className="text-xs sm:text-sm text-slate-500 mt-0.5">{subtitle}</p>
        </div>

        <button
          type="button"
          onClick={() => setLightboxIndex(0)}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#0B2348] hover:text-[#EBA51B] transition cursor-pointer shrink-0"
        >
          <Images size={14} />
          <span>View All Photos ({galleryItems.length})</span>
        </button>
      </div>

      {/* Desktop: 1 Prominent Featured Image + Smaller Thumbnails */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
        <button
          type="button"
          onClick={() => setLightboxIndex(0)}
          className={`${
            thumbnails.length > 0 ? 'md:col-span-7' : 'md:col-span-12'
          } relative h-52 sm:h-64 md:h-72 rounded-xl overflow-hidden bg-slate-100 border border-slate-200/80 cursor-pointer group text-left`}
        >
          <Image
            src={featuredPhoto.url}
            alt={featuredPhoto.title}
            fill
            sizes="(max-width: 768px) 100vw, 58vw"
            className="object-cover group-hover:scale-102 transition duration-300"
          />
        </button>

        {thumbnails.length > 0 && (
          <div className="md:col-span-5 grid grid-cols-2 gap-3">
            {thumbnails.map((photo, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => setLightboxIndex(idx + 1)}
                className="relative h-28 sm:h-32 md:h-[138px] rounded-xl overflow-hidden bg-slate-100 border border-slate-200/80 cursor-pointer group text-left"
              >
                <Image
                  src={photo.url}
                  alt={photo.title}
                  fill
                  sizes="(max-width: 768px) 50vw, 20vw"
                  className="object-cover group-hover:scale-103 transition duration-300"
                />
              </button>
            ))}
          </div>
        )}
      </div>

      {lightboxIndex !== null && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 bg-black/90 flex items-center justify-center p-4"
          onClick={() => setLightboxIndex(null)}
        >
          <button
            type="button"
            onClick={() => setLightboxIndex(null)}
            className="absolute top-4 right-4 text-white/80 hover:text-white p-2 rounded-full bg-white/10 hover:bg-white/20 transition cursor-pointer"
            aria-label="Close gallery"
          >
            <X size={20} />
          </button>

          {galleryItems.length > 1 && (
            <>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setLightboxIndex((lightboxIndex - 1 + galleryItems.length) % galleryItems.length);
                }}
                className="absolute left-3 sm:left-6 text-white/80 hover:text-white p-2 rounded-full bg-white/10 hover:bg-white/20 transition cursor-pointer"
                aria-label="Previous photo"
              >
                <ChevronLeft size={22} />
              </button>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setLightboxIndex((lightboxIndex + 1) % galleryItems.length);
                }}
                className="absolute right-3 sm:right-6 text-white/80 hover:text-white p-2 rounded-full bg-white/10 hover:bg-white/20 transition cursor-pointer"
                aria-label="Next photo"
              >
                <ChevronRight size={22} />
              </button>
            </>
          )}

          <div
            className="relative w-full max-w-4xl h-[65vh] sm:h-[75vh]"
            onClick={(e) => e.stopPropagation()}
          >
            <Image
              src={galleryItems[lightboxIndex].url}
              alt={galleryItems[lightboxIndex].title}
              fill
              className="object-contain"
            />
            <div className="absolute bottom-2 inset-x-0 text-center text-white text-xs bg-black/50 py-1.5 px-3 rounded-lg max-w-md mx-auto">
              {galleryItems[lightboxIndex].title} ({lightboxIndex + 1}/{galleryItems.length})
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
