'use client';
import React, { useRef, useState, useEffect, useCallback } from 'react';
import {
  X,
  Download,
  Copy,
  Check,
  MessageSquare,
  Share2,
  Loader2,
  Image as ImageIcon,
} from 'lucide-react';

import { CollegeData, CourseData, FeeData } from '@/lib/collegeTypes';
import { FeeShareImage } from './FeeShareImage';
import { captureFeeImageElement, shareFeeImage, downloadFeeBlob } from '@/lib/feeImageGenerator';
import { getDefaultFeeTemplates, type FeeTemplate } from '@/lib/feeTemplates';

interface ShareFeeModalProps {
  isOpen: boolean;
  onClose: () => void;
  college: CollegeData;
  course: CourseData;
  fee?: FeeData | null;
  courseUrl?: string;
}

export default function ShareFeeModal({
  isOpen,
  onClose,
  college,
  course,
  fee,
  courseUrl,
}: ShareFeeModalProps) {
  const cardRef = useRef<HTMLDivElement>(null);
  const [generating, setGenerating] = useState(false);
  const [imageBlob, setImageBlob] = useState<Blob | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [copiedLink, setCopiedLink] = useState(false);
  const [shareError, setShareError] = useState<string | null>(null);
  const [template, setTemplate] = useState<FeeTemplate>(getDefaultFeeTemplates()[0]);

  const fullUrl =
    courseUrl ||
    (typeof window !== 'undefined'
      ? `${window.location.origin}/college/${college.slug || college._id}/courses/${course.slug || course._id}`
      : `https://studyaxis.in/college/${college.slug || college._id}/courses/${course.slug || course._id}`);

  const previewUrlRef = useRef<string | null>(null);
  useEffect(() => {
    const params = new URLSearchParams({ collegeId: college._id, courseId: course._id, department: course.mainCategory || course.stream || '' });
    fetch(`/api/settings/fee-template?${params.toString()}`)
      .then(response => response.ok ? response.json() : null)
      .then((item: FeeTemplate | null) => { if (item?.id) setTemplate(item); })
      .catch(() => {});
  }, [college._id, course._id, course.mainCategory, course.stream]);

  const handleGenerate = useCallback(async () => {
    if (!cardRef.current) return;
    setGenerating(true);
    setShareError(null);
    try {
      const blob = await Promise.race([
        captureFeeImageElement(cardRef.current),
        new Promise<Blob>((_, reject) => {
          window.setTimeout(() => reject(new Error('Fee poster generation timed out')), 8000);
        }),
      ]);
      setImageBlob(blob);
      if (previewUrlRef.current) {
        URL.revokeObjectURL(previewUrlRef.current);
      }
      const url = URL.createObjectURL(blob);
      previewUrlRef.current = url;
      setPreviewUrl(url);
    } catch (err: unknown) {
      console.error('Failed to generate image:', err);
      setShareError('Preview generation took too long. You can still copy or share the direct link.');
    } finally {
      setGenerating(false);
    }
  }, []);

  useEffect(() => {
    if (isOpen) {
      setImageBlob(null);
      setPreviewUrl(null);
      setShareError(null);
      setCopiedLink(false);

      const timer = setTimeout(() => {
        handleGenerate();
      }, 250);
      return () => {
        clearTimeout(timer);
        if (previewUrlRef.current) {
          URL.revokeObjectURL(previewUrlRef.current);
          previewUrlRef.current = null;
        }
      };
    }
  }, [isOpen, handleGenerate, template.id]);

  const handleDownload = () => {
    if (!imageBlob) return;
    downloadFeeBlob(
      imageBlob,
      `${course.slug || 'fee-structure'}-${college.slug || 'college'}.png`
    );
  };

  const handleWhatsAppShare = async () => {
    const title = `${course.name} - ${college.name}`;
    if (imageBlob) {
      const file = new File([imageBlob], 'fee-structure.png', { type: 'image/png' });
      if (
        typeof navigator !== 'undefined' &&
        navigator.canShare &&
        navigator.canShare({ files: [file] })
      ) {
        const shared = await shareFeeImage(imageBlob, title, fullUrl);
        if (shared) return;
      } else {
        // Fallback: download PNG and open WhatsApp with the public URL
        downloadFeeBlob(
          imageBlob,
          `${course.slug || 'fee-structure'}-${college.slug || 'college'}.png`
        );
      }
    }
    const text = encodeURIComponent(
      `Check out the fee structure for *${course.name}* at *${college.name}*:\n${fullUrl}`
    );
    window.open(`https://api.whatsapp.com/send?text=${text}`, '_blank');
  };

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(fullUrl);
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 2500);
    } catch {
      // fallback
    }
  };

  const handleShareLink = async () => {
    const title = `${course.name} — ${college.name}`;
    if (typeof navigator !== 'undefined' && navigator.share) {
      try {
        await navigator.share({
          title,
          text: `Fee structure for ${course.name} at ${college.name}`,
          url: fullUrl,
        });
        return;
      } catch (err: unknown) {
        if ((err as Error)?.name === 'AbortError') return;
      }
    }
    await handleCopyLink();
  };

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-in fade-in"
      onClick={onClose}
    >
      <div
        className="bg-white rounded-3xl w-full max-w-md overflow-hidden shadow-2xl border border-slate-200 flex flex-col max-h-[90vh]"
        onClick={e => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between p-5 border-b border-slate-100 bg-white">
          <div className="min-w-0 pr-2">
            <h3 className="text-base font-black text-[#0D2348]">
              Share Fee Structure
            </h3>
            <p className="text-xs text-slate-500 font-medium truncate">
              {course.name} • {college.name}
            </p>
          </div>
          <button
            onClick={onClose}
            aria-label="Close modal"
            className="w-8 h-8 rounded-full bg-slate-50 border border-slate-200 flex items-center justify-center text-slate-500 hover:text-slate-800 transition cursor-pointer shrink-0"
          >
            <X size={16} />
          </button>
        </div>

        {/* Hidden Container for html2canvas rendering */}
        <div
          style={{
            position: 'fixed',
            left: '-9999px',
            top: 0,
            zIndex: -1,
            pointerEvents: 'none',
          }}
        >
          <FeeShareImage
            ref={cardRef}
            college={college}
            course={course}
            fee={fee}
            courseUrl={fullUrl}
            template={template}
          />
        </div>

        {/* Modal Body */}
        <div className="p-5 overflow-y-auto space-y-4">
          {/* Card Preview Box */}
          <div className="relative rounded-2xl border border-slate-200 bg-slate-50 overflow-hidden min-h-[200px] flex items-center justify-center p-2 shadow-2xs">
            {generating ? (
              <div className="flex flex-col items-center justify-center py-8 space-y-2">
                <Loader2 className="animate-spin text-[#EBA51B]" size={26} />
                <span className="text-xs font-bold text-slate-600">Generating branded fee poster...</span>
              </div>
            ) : previewUrl ? (
              /* eslint-disable-next-line @next/next/no-img-element */
              <img
                src={previewUrl}
                alt="Fee Structure Card"
                className="w-full h-auto object-contain max-h-[280px] rounded-xl shadow-xs"
              />
            ) : (
              <div className="p-6 text-center text-xs text-slate-500">
                <ImageIcon className="mx-auto text-slate-400 mb-1" size={24} />
                {shareError || 'Preparing fee poster...'}
              </div>
            )}
          </div>

          {/* 4 Primary Actions: Share on WhatsApp, Download as Image, Copy Link, Share Link */}
          <div className="space-y-2.5 pt-1">
            <button
              onClick={handleWhatsAppShare}
              disabled={generating}
              className="w-full flex items-center justify-center gap-2 py-3 px-4 rounded-xl bg-[#25D366] hover:bg-[#1fb857] text-white text-xs sm:text-sm font-black transition cursor-pointer disabled:opacity-50 shadow-xs"
            >
              <MessageSquare size={16} />
              <span>Share on WhatsApp</span>
            </button>

            <button
              onClick={handleDownload}
              disabled={!imageBlob || generating}
              className="w-full flex items-center justify-center gap-2 py-3 px-4 rounded-xl bg-[#EBA51B] hover:bg-[#d99516] active:bg-[#c48410] text-[#0D2348] text-xs sm:text-sm font-black transition cursor-pointer disabled:opacity-50 shadow-xs"
            >
              <Download size={16} />
              <span>Download as Image</span>
            </button>

            <div className="grid grid-cols-2 gap-2.5">
              <button
                onClick={handleCopyLink}
                className="flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs font-bold transition cursor-pointer"
              >
                {copiedLink ? <Check size={14} className="text-emerald-600" /> : <Copy size={14} />}
                <span>{copiedLink ? 'Link Copied!' : 'Copy Link'}</span>
              </button>

              <button
                onClick={handleShareLink}
                className="flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs font-bold transition cursor-pointer"
              >
                <Share2 size={14} className="text-[#0D2348]" />
                <span>Share Link</span>
              </button>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="p-3 bg-slate-50 border-t border-slate-100 text-[11px] text-slate-400 text-center font-medium">
          Powered by StudyAxis • studyaxis.in
        </div>
      </div>
    </div>
  );
}
