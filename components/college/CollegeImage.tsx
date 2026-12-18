'use client';

import Image from 'next/image';
import { Building2 } from 'lucide-react';
import { useState } from 'react';
import type { MediaData } from '@/lib/collegeTypes';

export function isAdminUploadedCollegeImage(url?: string | null): url is string {
  if (!url) return false;

  if (url.startsWith('/')) return true;

  try {
    const parsed = new URL(url);
    return parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

export function isSuitableCollegeCampusImage(url?: string | null): url is string {
  if (!isAdminUploadedCollegeImage(url)) return false;
  const lower = url.toLowerCase();
  return !(
    lower.includes('logo') ||
    lower.includes('icon') ||
    (lower.includes('bing.net') && (lower.includes('h=180') || lower.includes('haha')))
  );
}

export function selectAdminUploadedCollegeImage(
  ...urls: Array<string | null | undefined>
): string | undefined {
  return urls.find(isAdminUploadedCollegeImage) || undefined;
}

export function isPublishedAdminGalleryImage(media: MediaData): boolean {
  return (
    media.active === true &&
    media.fileType === 'image' &&
    media.source?.sourceType === 'admin' &&
    media.mediaType !== 'video' &&
    media.mediaType !== 'reel' &&
    isAdminUploadedCollegeImage(media.mediaUrl || media.url)
  );
}

function getCollegeInitials(name: string): string {
  return (
    name
      .split(/\s+/)
      .filter((part) => part.length > 2)
      .slice(0, 2)
      .map((part) => part[0]?.toUpperCase())
      .join('') ||
    name.charAt(0).toUpperCase() ||
    'C'
  );
}

interface CollegeImageProps {
  src?: string | null;
  name: string;
  alt?: string;
  sizes?: string;
  variant?: 'cover' | 'logo' | 'contain';
  objectPosition?: string;
  unoptimized?: boolean;
  priority?: boolean;
}

export default function CollegeImage({
  src,
  name,
  alt,
  sizes = '100vw',
  variant = 'cover',
  objectPosition = '50% 50%',
  unoptimized = false,
  priority = false,
}: CollegeImageProps) {
  const [failed, setFailed] = useState(false);
  const safeSrc = (variant === 'logo' ? isAdminUploadedCollegeImage(src) : isSuitableCollegeCampusImage(src))
    ? src
    : undefined;

  if (!safeSrc || failed) {
    return (
      <div
        className={`absolute inset-0 flex flex-col items-center justify-center gap-1 ${
          variant === 'logo'
            ? 'bg-slate-50 text-[#10284B]'
            : 'bg-gradient-to-br from-slate-50 via-slate-100 to-slate-200 text-slate-500'
        }`}
        aria-label={`${name} ${variant === 'logo' ? 'logo' : 'campus image'} unavailable`}
      >
        {variant === 'logo' ? (
          <span className="text-sm font-bold tracking-wide">{getCollegeInitials(name)}</span>
        ) : (
          <>
            <Building2 size={26} strokeWidth={1.5} />
            <span className="text-[11px] font-medium">Campus image unavailable</span>
          </>
        )}
      </div>
    );
  }

  return (
    <Image
      src={safeSrc}
      alt={alt || `${name} ${variant === 'logo' ? 'logo' : 'campus'}`}
      fill
      priority={priority}
      unoptimized={unoptimized || !src?.includes('res.cloudinary.com')}
      sizes={sizes}
      className={variant === 'logo' || variant === 'contain' ? 'object-contain' : 'object-cover'}
      style={{ objectPosition }}
      onError={() => setFailed(true)}
    />
  );
}
