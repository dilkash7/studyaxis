'use client';
/* eslint-disable @next/next/no-img-element */
import React, { useState, useRef, useEffect, useCallback } from 'react';
import axios from 'axios';
import {
  X,
  Upload,
  ZoomIn,
  ZoomOut,
  RotateCcw,
  Sparkles,
  Check,
  Monitor,
  Smartphone,
  Move,
  Loader2,
  Crosshair,
} from 'lucide-react';
import { LogoConfigData, ImageConfigData } from '@/lib/collegeTypes';

export interface ImageEditorResult {
  url: string;
  originalUrl?: string;
  logoConfig?: LogoConfigData;
  imageConfig?: ImageConfigData;
}

interface ImageEditorModalProps {
  isOpen: boolean;
  mode: 'logo' | 'photo';
  title?: string;
  collegeId?: string;
  initialUrl?: string;
  originalUrl?: string;
  initialLogoConfig?: LogoConfigData;
  initialImageConfig?: ImageConfigData;
  onClose: () => void;
  onSave: (result: ImageEditorResult) => void;
}

type AspectPreset = '16:9' | '4:3' | '1:1';

const ASPECT_RATIOS: Record<AspectPreset, number> = {
  '16:9': 16 / 9,
  '4:3': 4 / 3,
  '1:1': 1,
};

const FOCAL_PRESETS: Array<{ label: string; x: number; y: number }> = [
  { label: 'Top Left', x: 0, y: 0 },
  { label: 'Top Centre', x: 50, y: 0 },
  { label: 'Top Right', x: 100, y: 0 },
  { label: 'Centre Left', x: 0, y: 50 },
  { label: 'Centre', x: 50, y: 50 },
  { label: 'Centre Right', x: 100, y: 50 },
  { label: 'Bottom Left', x: 0, y: 100 },
  { label: 'Bottom Centre', x: 50, y: 100 },
  { label: 'Bottom Right', x: 100, y: 100 },
];

function clampPercent(value: number): number {
  if (!Number.isFinite(value)) return 50;
  return Math.min(100, Math.max(0, Math.round(value)));
}

function parseObjectPosition(pos?: string): { x: number; y: number } {
  if (!pos || typeof pos !== 'string') return { x: 50, y: 50 };
  const tokens = pos.trim().toLowerCase().split(/\s+/).filter(Boolean);
  if (tokens.length === 0) return { x: 50, y: 50 };

  const parseToken = (token: string, axis: 'x' | 'y'): number => {
    if (axis === 'x') {
      if (token === 'left') return 0;
      if (token === 'center' || token === 'centre') return 50;
      if (token === 'right') return 100;
    } else {
      if (token === 'top') return 0;
      if (token === 'center' || token === 'centre') return 50;
      if (token === 'bottom') return 100;
    }
    const num = parseFloat(token.replace(/%$/, ''));
    return clampPercent(num);
  };

  if (tokens.length === 1) {
    const t = tokens[0];
    if (t === 'top') return { x: 50, y: 0 };
    if (t === 'bottom') return { x: 50, y: 100 };
    if (t === 'left') return { x: 0, y: 50 };
    if (t === 'right') return { x: 100, y: 50 };
    if (t === 'center' || t === 'centre') return { x: 50, y: 50 };
    return { x: parseToken(t, 'x'), y: 50 };
  }

  const [t0, t1] = tokens;
  if (
    (t0 === 'top' || t0 === 'bottom') &&
    (t1 === 'left' || t1 === 'right' || t1 === 'center' || t1 === 'centre')
  ) {
    return { x: parseToken(t1, 'x'), y: parseToken(t0, 'y') };
  }

  return {
    x: parseToken(t0, 'x'),
    y: parseToken(t1, 'y'),
  };
}

export default function ImageEditorModal({
  isOpen,
  mode,
  title,
  collegeId,
  initialUrl = '',
  originalUrl = '',
  initialLogoConfig,
  initialImageConfig,
  onClose,
  onSave,
}: ImageEditorModalProps) {
  const [sourceUrl, setSourceUrl] = useState<string>(initialUrl || originalUrl || '');
  const [preservedOriginalUrl, setPreservedOriginalUrl] = useState<string>(
    originalUrl || initialUrl || ''
  );
  const [aspect, setAspect] = useState<AspectPreset>(mode === 'logo' ? '1:1' : '16:9');
  const [zoom, setZoom] = useState<number>(1);
  const [offset, setOffset] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const [dragging, setDragging] = useState(false);
  const dragStartRef = useRef<{ x: number; y: number }>({ x: 0, y: 0 });
  const selectedFileRef = useRef<File | null>(null);
  const isFocalDraggingRef = useRef(false);

  // Focal point for photo mode (objectPosition)
  const [focalPoint, setFocalPoint] = useState<{ x: number; y: number }>(() =>
    parseObjectPosition(initialImageConfig?.objectPosition)
  );

  // Logo appearance & background removal controls
  const [removeBgEnabled, setRemoveBgEnabled] = useState(false);
  const [bgTolerance, setBgTolerance] = useState(36);
  const [logoConfig, setLogoConfig] = useState<LogoConfigData>({
    border: initialLogoConfig?.border ?? false,
    background: initialLogoConfig?.background ?? 'transparent',
    padding: initialLogoConfig?.padding ?? 0,
    objectPosition: initialLogoConfig?.objectPosition ?? '50% 50%',
    scale: initialLogoConfig?.scale ?? 1,
  });

  const [loadedImage, setLoadedImage] = useState<HTMLImageElement | null>(null);
  const [loadError, setLoadError] = useState('');
  const [saving, setSaving] = useState(false);
  const [previewTab, setPreviewTab] = useState<'desktop' | 'mobile'>('desktop');

  const canvasRef = useRef<HTMLCanvasElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Sync props when opened or re-targeted
  useEffect(() => {
    if (!isOpen) return;
    setSourceUrl(initialUrl || originalUrl || '');
    setPreservedOriginalUrl(originalUrl || initialUrl || '');
    setAspect(mode === 'logo' ? '1:1' : '16:9');
    setZoom(1);
    setOffset({ x: 0, y: 0 });
    setFocalPoint(parseObjectPosition(initialImageConfig?.objectPosition));
    setRemoveBgEnabled(false);
    setLoadError('');
    setPreviewTab('desktop');
    selectedFileRef.current = null;
    isFocalDraggingRef.current = false;
    setLogoConfig({
      border: initialLogoConfig?.border ?? false,
      background: initialLogoConfig?.background ?? 'transparent',
      padding: initialLogoConfig?.padding ?? 0,
      objectPosition: initialLogoConfig?.objectPosition ?? '50% 50%',
      scale: initialLogoConfig?.scale ?? 1,
    });
  }, [
    isOpen,
    initialUrl,
    originalUrl,
    mode,
    initialLogoConfig,
    initialImageConfig?.objectPosition,
  ]);

  // Load image into HTMLImageElement ONLY for logo mode canvas editing
  useEffect(() => {
    if (!isOpen || !sourceUrl || mode !== 'logo') {
      setLoadedImage(null);
      return;
    }
    let cancelled = false;
    const isLocal =
      sourceUrl.startsWith('data:') || sourceUrl.startsWith('blob:') || sourceUrl.startsWith('/');
    const img = new window.Image();
    if (!isLocal) {
      img.crossOrigin = 'anonymous';
    }
    img.onload = () => {
      if (!cancelled) {
        setLoadedImage(img);
        setLoadError('');
      }
    };
    img.onerror = () => {
      if (!isLocal && img.crossOrigin === 'anonymous') {
        const fallbackImg = new window.Image();
        fallbackImg.onload = () => {
          if (!cancelled) {
            setLoadedImage(fallbackImg);
            setLoadError('');
          }
        };
        fallbackImg.onerror = () => {
          if (!cancelled) {
            setLoadedImage(null);
            setLoadError('Unable to load image for editing. You can upload a local file instead.');
          }
        };
        fallbackImg.src = sourceUrl;
      } else if (!cancelled) {
        setLoadedImage(null);
        setLoadError('Unable to load image for editing. You can upload a local file instead.');
      }
    };
    img.src = sourceUrl;
    return () => {
      cancelled = true;
    };
  }, [isOpen, sourceUrl, mode]);

  // Edge-connected flood-fill background removal on canvas ImageData (logo mode)
  const applyBackgroundRemoval = useCallback(
    (ctx: CanvasRenderingContext2D, width: number, height: number, tolerance: number) => {
      try {
        const imgData = ctx.getImageData(0, 0, width, height);
        const data = imgData.data;

        const corners = [
          0,
          (width - 1) * 4,
          (height - 1) * width * 4,
          ((height - 1) * width + (width - 1)) * 4,
        ];
        let refR = 255;
        let refG = 255;
        let refB = 255;
        for (const c of corners) {
          if (data[c + 3] > 200) {
            refR = data[c];
            refG = data[c + 1];
            refB = data[c + 2];
            break;
          }
        }

        const visited = new Uint8Array(width * height);
        const queue = new Int32Array(width * height);
        let head = 0;
        let tail = 0;

        const isBgPixel = (idx: number) => {
          const p = idx * 4;
          if (data[p + 3] < 20) return true;
          const dr = data[p] - refR;
          const dg = data[p + 1] - refG;
          const db = data[p + 2] - refB;
          const dist = Math.sqrt(dr * dr + dg * dg + db * db);
          return dist <= tolerance * 1.75;
        };

        for (let x = 0; x < width; x++) {
          const top = x;
          const bottom = (height - 1) * width + x;
          if (!visited[top] && isBgPixel(top)) {
            visited[top] = 1;
            queue[tail++] = top;
          }
          if (!visited[bottom] && isBgPixel(bottom)) {
            visited[bottom] = 1;
            queue[tail++] = bottom;
          }
        }
        for (let y = 0; y < height; y++) {
          const left = y * width;
          const right = y * width + (width - 1);
          if (!visited[left] && isBgPixel(left)) {
            visited[left] = 1;
            queue[tail++] = left;
          }
          if (!visited[right] && isBgPixel(right)) {
            visited[right] = 1;
            queue[tail++] = right;
          }
        }

        while (head < tail) {
          const curr = queue[head++];
          const p = curr * 4;
          data[p + 3] = 0;

          const cx = curr % width;
          const cy = (curr - cx) / width;

          if (cx > 0) {
            const n = curr - 1;
            if (!visited[n] && isBgPixel(n)) {
              visited[n] = 1;
              queue[tail++] = n;
            }
          }
          if (cx < width - 1) {
            const n = curr + 1;
            if (!visited[n] && isBgPixel(n)) {
              visited[n] = 1;
              queue[tail++] = n;
            }
          }
          if (cy > 0) {
            const n = curr - width;
            if (!visited[n] && isBgPixel(n)) {
              visited[n] = 1;
              queue[tail++] = n;
            }
          }
          if (cy < height - 1) {
            const n = curr + width;
            if (!visited[n] && isBgPixel(n)) {
              visited[n] = 1;
              queue[tail++] = n;
            }
          }
        }

        ctx.putImageData(imgData, 0, 0);
      } catch {
        // Cross-origin tainted canvas fallback: skip pixel manipulation
      }
    },
    []
  );

  // Render preview canvas (logo mode only)
  const renderCanvas = useCallback(
    (targetCanvas: HTMLCanvasElement | null, outW: number, outH: number) => {
      if (mode !== 'logo' || !targetCanvas || !loadedImage) return;
      targetCanvas.width = outW;
      targetCanvas.height = outH;
      const ctx = targetCanvas.getContext('2d');
      if (!ctx) return;

      ctx.clearRect(0, 0, outW, outH);

      const imgRatio = loadedImage.naturalWidth / loadedImage.naturalHeight || 1;
      const boxRatio = outW / outH;

      let drawW: number;
      let drawH: number;
      if (imgRatio > boxRatio) {
        drawW = outW * zoom;
        drawH = drawW / imgRatio;
      } else {
        drawH = outH * zoom;
        drawW = drawH * imgRatio;
      }

      const drawX = (outW - drawW) / 2 + offset.x;
      const drawY = (outH - drawH) / 2 + offset.y;

      ctx.drawImage(loadedImage, drawX, drawY, drawW, drawH);

      if (removeBgEnabled) {
        applyBackgroundRemoval(ctx, outW, outH, bgTolerance);
      }
    },
    [loadedImage, mode, zoom, offset, removeBgEnabled, bgTolerance, applyBackgroundRemoval]
  );

  useEffect(() => {
    if (mode !== 'logo') return;
    const ratio = ASPECT_RATIOS[aspect];
    const baseW = 480;
    const baseH = Math.round(baseW / ratio);
    renderCanvas(canvasRef.current, baseW, baseH);
  }, [mode, aspect, renderCanvas]);

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      setLoadError('Please select a valid image file (PNG, JPG, WebP, SVG).');
      e.target.value = '';
      return;
    }
    if (file.size > 10 * 1024 * 1024) {
      setLoadError('Image must be smaller than 10MB.');
      e.target.value = '';
      return;
    }
    selectedFileRef.current = file;
    const reader = new FileReader();
    reader.onload = () => {
      const dataUrl = reader.result as string;
      setSourceUrl(dataUrl);
      setLoadError('');
      if (mode === 'photo') {
        // Replacement upload updates the preserved original image reference for this photo
        setPreservedOriginalUrl(dataUrl);
      } else if (!preservedOriginalUrl) {
        setPreservedOriginalUrl(dataUrl);
      }
      setZoom(1);
      setOffset({ x: 0, y: 0 });
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  // Logo canvas pointer handlers
  const handleLogoPointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    setDragging(true);
    dragStartRef.current = { x: e.clientX - offset.x, y: e.clientY - offset.y };
  };

  const handleLogoPointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!dragging) return;
    setOffset({
      x: e.clientX - dragStartRef.current.x,
      y: e.clientY - dragStartRef.current.y,
    });
  };

  const handleLogoPointerUp = () => {
    setDragging(false);
  };

  // Photo interactive 16:9 focal-point handlers
  const updateFocalFromPointer = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!sourceUrl) return;
    const rect = e.currentTarget.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return;
    const xPct = clampPercent(((e.clientX - rect.left) / rect.width) * 100);
    const yPct = clampPercent(((e.clientY - rect.top) / rect.height) * 100);
    setFocalPoint({ x: xPct, y: yPct });
  };

  const handleFocalPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!sourceUrl) return;
    isFocalDraggingRef.current = true;
    if (typeof e.currentTarget.setPointerCapture === 'function') {
      try {
        e.currentTarget.setPointerCapture(e.pointerId);
      } catch {
        // Ignore in synthetic pointer environments
      }
    }
    updateFocalFromPointer(e);
  };

  const handleFocalPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isFocalDraggingRef.current) return;
    updateFocalFromPointer(e);
  };

  const handleFocalPointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isFocalDraggingRef.current) return;
    isFocalDraggingRef.current = false;
    if (typeof e.currentTarget.releasePointerCapture === 'function') {
      try {
        e.currentTarget.releasePointerCapture(e.pointerId);
      } catch {
        // Ignore in synthetic pointer environments
      }
    }
  };

  const handleFocalKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (!sourceUrl) return;
    const step = e.shiftKey ? 10 : 2;
    if (e.key === 'ArrowLeft') {
      e.preventDefault();
      setFocalPoint((prev) => ({ ...prev, x: clampPercent(prev.x - step) }));
    } else if (e.key === 'ArrowRight') {
      e.preventDefault();
      setFocalPoint((prev) => ({ ...prev, x: clampPercent(prev.x + step) }));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setFocalPoint((prev) => ({ ...prev, y: clampPercent(prev.y - step) }));
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      setFocalPoint((prev) => ({ ...prev, y: clampPercent(prev.y + step) }));
    }
  };

  const handleReset = () => {
    setZoom(1);
    setOffset({ x: 0, y: 0 });
    setFocalPoint({ x: 50, y: 50 });
    setRemoveBgEnabled(false);
    setLogoConfig({
      border: false,
      background: 'transparent',
      padding: 0,
      objectPosition: '50% 50%',
      scale: 1,
    });
  };

  const handleRestoreOriginal = () => {
    if (preservedOriginalUrl) {
      setSourceUrl(preservedOriginalUrl);
      setRemoveBgEnabled(false);
      setZoom(1);
      setOffset({ x: 0, y: 0 });
    }
  };

  const handleSave = async () => {
    if (!sourceUrl) return;
    setSaving(true);
    try {
      const token = typeof window !== 'undefined' ? localStorage.getItem('token') || '' : '';
      const headers = { Authorization: `Bearer ${token}` };

      // Strictly non-destructive path for campus photographs (never crops/re-encodes via canvas)
      if (mode === 'photo') {
        let finalUrl = sourceUrl;
        let savedOriginalUrl = preservedOriginalUrl || sourceUrl;

        if (sourceUrl.startsWith('data:')) {
          const fd = new FormData();
          if (selectedFileRef.current) {
            fd.append('file', selectedFileRef.current, selectedFileRef.current.name);
          } else {
            const blob = await (await fetch(sourceUrl)).blob();
            fd.append('file', blob, 'campus-photo.webp');
          }
          fd.append('folder', 'studyaxis/colleges');
          if (collegeId) fd.append('collegeId', collegeId);
          fd.append('permission', 'colleges');
          const upRes = await axios.post('/api/upload', fd, { headers });
          finalUrl = upRes.data.url;
          savedOriginalUrl = upRes.data.url;
        }

        onSave({
          url: finalUrl,
          originalUrl: savedOriginalUrl,
          logoConfig: undefined,
          imageConfig: { objectPosition: `${focalPoint.x}% ${focalPoint.y}%`, scale: 1 },
        });
        onClose();
        return;
      }

      // Logo mode: preserve canvas crop, zoom & background removal workflow
      let savedOriginalUrl = preservedOriginalUrl;
      if (savedOriginalUrl && savedOriginalUrl.startsWith('data:')) {
        const fd = new FormData();
        if (selectedFileRef.current) {
          fd.append('file', selectedFileRef.current, selectedFileRef.current.name);
        } else {
          const blob = await (await fetch(savedOriginalUrl)).blob();
          fd.append('file', blob, 'logo-original.png');
        }
        if (collegeId) fd.append('collegeId', collegeId);
        fd.append('permission', 'colleges');
        const origRes = await axios.post('/api/upload', fd, { headers });
        savedOriginalUrl = origRes.data.url;
      }

      const isModified =
        zoom !== 1 ||
        offset.x !== 0 ||
        offset.y !== 0 ||
        removeBgEnabled ||
        sourceUrl.startsWith('data:');

      let finalUrl = sourceUrl;

      if (loadedImage && isModified) {
        const exportCanvas = document.createElement('canvas');
        const outW = 512;
        const outH = Math.round(outW / ASPECT_RATIOS[aspect]);
        const scaleFactor = outW / 480;

        exportCanvas.width = outW;
        exportCanvas.height = outH;
        const ctx = exportCanvas.getContext('2d');
        if (ctx) {
          const imgRatio = loadedImage.naturalWidth / loadedImage.naturalHeight || 1;
          const boxRatio = outW / outH;
          let drawW: number;
          let drawH: number;
          if (imgRatio > boxRatio) {
            drawW = outW * zoom;
            drawH = drawW / imgRatio;
          } else {
            drawH = outH * zoom;
            drawW = drawH * imgRatio;
          }
          const drawX = (outW - drawW) / 2 + offset.x * scaleFactor;
          const drawY = (outH - drawH) / 2 + offset.y * scaleFactor;
          ctx.drawImage(loadedImage, drawX, drawY, drawW, drawH);

          if (removeBgEnabled) {
            applyBackgroundRemoval(ctx, outW, outH, bgTolerance);
          }

          let blob: Blob | null = null;
          try {
            blob = await new Promise((resolve) =>
              exportCanvas.toBlob((b) => resolve(b), 'image/png', 0.92)
            );
          } catch {
            blob = null;
          }

          if (blob) {
            const fd = new FormData();
            fd.append('file', blob, 'logo-edited.png');
            if (collegeId) fd.append('collegeId', collegeId);
            fd.append('permission', 'colleges');
            const upRes = await axios.post('/api/upload', fd, { headers });
            finalUrl = upRes.data.url;
          }
        }
      }

      onSave({
        url: finalUrl,
        originalUrl: savedOriginalUrl,
        logoConfig,
        imageConfig: undefined,
      });
      onClose();
    } catch (err) {
      console.error('Image editor save error:', err);
      alert('Failed to save edited image. Please try again.');
    } finally {
      setSaving(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/75 backdrop-blur-xs flex items-center justify-center p-2 sm:p-4 overflow-y-auto">
      <div className="bg-white dark:bg-[#0B2348] rounded-2xl border border-slate-200 dark:border-slate-700 shadow-2xl w-full max-w-4xl max-h-[92vh] overflow-y-auto my-2 sm:my-4 text-slate-900 dark:text-slate-100">
        {/* Header */}
        <div className="px-4 sm:px-5 py-3.5 sm:py-4 border-b border-slate-200 dark:border-slate-700 flex items-center justify-between bg-slate-50 dark:bg-[#071832] sticky top-0 z-10">
          <div className="min-w-0 pr-3">
            <h3 className="text-sm sm:text-base font-extrabold text-[#10284B] dark:text-white truncate">
              {title || (mode === 'logo' ? 'College Logo Studio' : '16:9 Card Photo Framing')}
            </h3>
            <p className="text-[11px] sm:text-xs text-slate-500 dark:text-slate-300">
              {mode === 'logo'
                ? 'Crop, remove rectangular background, and configure transparent logo presentation.'
                : 'Position the 16:9 card framing non-destructively while keeping your original photograph intact.'}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-lg text-slate-500 dark:text-slate-300 hover:bg-slate-200/70 dark:hover:bg-slate-700 hover:text-slate-800 dark:hover:text-white transition cursor-pointer shrink-0"
            aria-label="Close editor"
          >
            <X size={18} />
          </button>
        </div>

        {/* Body */}
        <div className="p-4 sm:p-5 grid grid-cols-1 lg:grid-cols-12 gap-5 sm:gap-6">
          {/* Left Column (7 cols) */}
          <div className="lg:col-span-7 space-y-3 min-w-0">
            <div className="flex items-center justify-between gap-2 flex-wrap">
              {mode === 'logo' ? (
                <div className="flex items-center gap-1.5">
                  {(['16:9', '4:3', '1:1'] as AspectPreset[]).map((ratio) => (
                    <button
                      key={ratio}
                      type="button"
                      onClick={() => setAspect(ratio)}
                      className={`px-2.5 py-1 rounded-md text-xs font-bold border transition cursor-pointer ${
                        aspect === ratio
                          ? 'bg-[#10284B] dark:bg-[#EBA51B] text-white dark:text-[#071832] border-[#10284B] dark:border-[#EBA51B]'
                          : 'bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-200 border-slate-200 dark:border-slate-600 hover:bg-slate-50 dark:hover:bg-slate-700'
                      }`}
                    >
                      {ratio}
                    </button>
                  ))}
                </div>
              ) : (
                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-bold bg-[#10284B]/10 dark:bg-[#EBA51B]/15 text-[#10284B] dark:text-[#EBA51B] border border-[#10284B]/20 dark:border-[#EBA51B]/30">
                  <Crosshair size={12} />
                  <span>16:9 Card Frame</span>
                </span>
              )}

              <div className="flex items-center gap-2 flex-wrap">
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handleFileSelect}
                  className="hidden"
                />
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-[#10284B] dark:text-slate-100 text-xs font-bold transition cursor-pointer border border-slate-200 dark:border-slate-600"
                >
                  <Upload size={13} />
                  <span>Upload / Replace</span>
                </button>

                {mode === 'logo' && preservedOriginalUrl && (
                  <button
                    type="button"
                    onClick={handleRestoreOriginal}
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-600 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-200 text-xs font-semibold transition cursor-pointer"
                    title="Restore original uploaded logo"
                  >
                    <RotateCcw size={13} />
                    <span>Restore Original</span>
                  </button>
                )}
              </div>
            </div>

            {mode === 'logo' ? (
              <>
                {/* Logo Mode Canvas Container with Checkerboard Transparency */}
                <div
                  className="relative w-full rounded-xl border border-slate-200 dark:border-slate-700 overflow-hidden flex items-center justify-center select-none bg-slate-50 dark:bg-slate-900"
                  style={{
                    backgroundImage:
                      'linear-gradient(45deg, rgba(148,163,184,0.18) 25%, transparent 25%), linear-gradient(-45deg, rgba(148,163,184,0.18) 25%, transparent 25%), linear-gradient(45deg, transparent 75%, rgba(148,163,184,0.18) 75%), linear-gradient(-45deg, transparent 75%, rgba(148,163,184,0.18) 75%)',
                    backgroundSize: '20px 20px',
                    backgroundPosition: '0 0, 0 10px, 10px -10px, -10px 0px',
                    minHeight: '260px',
                  }}
                >
                  {loadedImage ? (
                    <canvas
                      ref={canvasRef}
                      onPointerDown={handleLogoPointerDown}
                      onPointerMove={handleLogoPointerMove}
                      onPointerUp={handleLogoPointerUp}
                      onPointerLeave={handleLogoPointerUp}
                      className="max-w-full max-h-[340px] cursor-grab active:cursor-grabbing touch-none"
                    />
                  ) : (
                    <div className="p-8 text-center space-y-2">
                      <p className="text-xs font-medium text-slate-500 dark:text-slate-300">
                        {loadError || 'No image selected. Upload an image or enter a URL.'}
                      </p>
                    </div>
                  )}
                  <div className="absolute bottom-2 left-2 bg-slate-900/75 text-white text-[10px] font-semibold px-2 py-0.5 rounded flex items-center gap-1 pointer-events-none">
                    <Move size={11} />
                    <span>Drag to reposition</span>
                  </div>
                </div>

                {/* Logo Mode Zoom & Reset Controls */}
                <div className="flex items-center gap-3 bg-slate-50 dark:bg-slate-800/80 p-3 rounded-xl border border-slate-200 dark:border-slate-700">
                  <ZoomOut size={15} className="text-slate-500 dark:text-slate-300 shrink-0" />
                  <input
                    type="range"
                    min="0.5"
                    max="3"
                    step="0.05"
                    value={zoom}
                    onChange={(e) => setZoom(parseFloat(e.target.value))}
                    className="flex-1 accent-[#10284B] dark:accent-[#EBA51B]"
                    aria-label="Zoom"
                  />
                  <ZoomIn size={15} className="text-slate-500 dark:text-slate-300 shrink-0" />
                  <span className="text-xs font-bold text-[#10284B] dark:text-white w-11 text-right">
                    {Math.round(zoom * 100)}%
                  </span>
                  <button
                    type="button"
                    onClick={handleReset}
                    className="text-xs font-semibold text-slate-600 dark:text-slate-200 hover:text-[#10284B] dark:hover:text-white px-2 py-1 rounded hover:bg-slate-200/60 dark:hover:bg-slate-700 transition cursor-pointer"
                  >
                    Reset
                  </button>
                </div>
              </>
            ) : (
              <>
                {/* Photo Mode: Interactive 16:9 Card-Dimension Focal-Point Box */}
                <div className="p-3 sm:p-4 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900/60 space-y-3">
                  <div
                    data-testid="focal-point-interactive"
                    aria-label="Focal point interactive 16:9 preview"
                    tabIndex={0}
                    onPointerDown={handleFocalPointerDown}
                    onPointerMove={handleFocalPointerMove}
                    onPointerUp={handleFocalPointerUp}
                    onPointerCancel={handleFocalPointerUp}
                    onPointerLeave={handleFocalPointerUp}
                    onKeyDown={handleFocalKeyDown}
                    className="relative w-full max-w-[356px] mx-auto aspect-video rounded-xl overflow-hidden border-2 border-slate-300 dark:border-slate-600 bg-slate-200 dark:bg-slate-800 cursor-crosshair touch-none select-none focus:outline-none focus:ring-2 focus:ring-[#EBA51B]"
                  >
                    {sourceUrl ? (
                      <>
                        <img
                          src={sourceUrl}
                          alt="Campus focal point preview"
                          className="w-full h-full object-cover pointer-events-none select-none"
                          style={{ objectPosition: `${focalPoint.x}% ${focalPoint.y}%` }}
                          onLoad={() => setLoadError('')}
                          onError={() =>
                            setLoadError(
                              'Unable to load image for preview. You can upload a local file instead.'
                            )
                          }
                        />
                        {/* Crosshair indicator */}
                        <div
                          aria-hidden="true"
                          className="pointer-events-none absolute -translate-x-1/2 -translate-y-1/2 w-7 h-7 rounded-full border-2 border-white shadow-[0_0_0_2px_rgba(13,35,72,0.85)] bg-[#EBA51B]/35 flex items-center justify-center"
                          style={{ left: `${focalPoint.x}%`, top: `${focalPoint.y}%` }}
                        >
                          <span className="w-2 h-2 rounded-full bg-[#EBA51B] border border-[#0D2348]" />
                        </div>
                      </>
                    ) : (
                      <div className="w-full h-full flex items-center justify-center p-6 text-center">
                        <p className="text-xs font-medium text-slate-600 dark:text-slate-300">
                          {loadError || 'No image selected. Upload an image or enter a URL.'}
                        </p>
                      </div>
                    )}
                  </div>

                  {loadError && sourceUrl && (
                    <p className="text-[11px] font-medium text-amber-700 dark:text-amber-300 text-center">
                      {loadError}
                    </p>
                  )}

                  <div className="flex items-center justify-between gap-2 flex-wrap text-xs bg-white dark:bg-slate-800 px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700">
                    <span className="font-semibold text-slate-600 dark:text-slate-300">
                      Drag or click preview to position ({focalPoint.x}% {focalPoint.y}%)
                    </span>
                    <button
                      type="button"
                      onClick={handleReset}
                      className="inline-flex items-center gap-1 text-xs font-bold text-[#10284B] dark:text-[#EBA51B] hover:bg-slate-100 dark:hover:bg-slate-700 px-2.5 py-1 rounded-md transition cursor-pointer"
                    >
                      Reset
                    </button>
                  </div>
                </div>
              </>
            )}
          </div>

          {/* Right Column: Mode-Specific Controls & Live Previews (5 cols) */}
          <div className="lg:col-span-5 space-y-4 min-w-0">
            {mode === 'logo' ? (
              <>
                {/* Background Removal Card */}
                <div className="p-3.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50/70 dark:bg-slate-800/70 space-y-3">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-1.5">
                      <Sparkles size={15} className="text-[#EBA51B]" />
                      <span className="text-xs font-extrabold text-[#10284B] dark:text-white">
                        Background Removal
                      </span>
                    </div>
                    <label className="inline-flex items-center gap-1.5 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={removeBgEnabled}
                        onChange={(e) => setRemoveBgEnabled(e.target.checked)}
                        className="w-4 h-4 accent-[#10284B]"
                      />
                      <span className="text-xs font-semibold text-slate-700 dark:text-slate-200">
                        Enable
                      </span>
                    </label>
                  </div>

                  {removeBgEnabled && (
                    <div className="space-y-1">
                      <div className="flex justify-between text-[11px] font-semibold text-slate-600 dark:text-slate-300">
                        <span>Edge Tolerance</span>
                        <span>{bgTolerance}</span>
                      </div>
                      <input
                        type="range"
                        min="10"
                        max="85"
                        value={bgTolerance}
                        onChange={(e) => setBgTolerance(Number(e.target.value))}
                        className="w-full accent-[#10284B] dark:accent-[#EBA51B]"
                      />
                    </div>
                  )}
                </div>

                {/* Logo Presentation Controls */}
                <div className="p-3.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800/50 space-y-3">
                  <span className="text-xs font-extrabold text-[#10284B] dark:text-white block">
                    Logo Presentation
                  </span>

                  <div>
                    <label className="text-[11px] font-semibold text-slate-600 dark:text-slate-300 block mb-1">
                      Container Background
                    </label>
                    <div className="grid grid-cols-3 gap-1.5">
                      {(['transparent', 'white', 'none'] as const).map((bg) => (
                        <button
                          key={bg}
                          type="button"
                          onClick={() => setLogoConfig({ ...logoConfig, background: bg })}
                          className={`py-1.5 px-2 rounded-lg text-xs font-bold capitalize border transition cursor-pointer ${
                            logoConfig.background === bg
                              ? 'bg-[#10284B] dark:bg-[#EBA51B] text-white dark:text-[#071832] border-[#10284B] dark:border-[#EBA51B]'
                              : 'bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-200 border-slate-200 dark:border-slate-600 hover:bg-slate-50 dark:hover:bg-slate-700'
                          }`}
                        >
                          {bg}
                        </button>
                      ))}
                    </div>
                  </div>

                  <label className="flex items-center justify-between pt-1 cursor-pointer">
                    <span className="text-xs font-semibold text-slate-700 dark:text-slate-200">
                      Outer Border
                    </span>
                    <input
                      type="checkbox"
                      checked={Boolean(logoConfig.border)}
                      onChange={(e) =>
                        setLogoConfig({ ...logoConfig, border: e.target.checked })
                      }
                      className="w-4 h-4 accent-[#10284B]"
                    />
                  </label>

                  <div className="space-y-1">
                    <div className="flex justify-between text-[11px] font-semibold text-slate-600 dark:text-slate-300">
                      <span>Padding</span>
                      <span>{logoConfig.padding ?? 0}px</span>
                    </div>
                    <input
                      type="range"
                      min="0"
                      max="16"
                      step="2"
                      value={logoConfig.padding ?? 0}
                      onChange={(e) =>
                        setLogoConfig({ ...logoConfig, padding: Number(e.target.value) })
                      }
                      className="w-full accent-[#10284B] dark:accent-[#EBA51B]"
                    />
                  </div>
                </div>
              </>
            ) : (
              <>
                {/* 9-Grid Position Presets */}
                <div className="p-3.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800/60 space-y-2.5">
                  <span className="text-xs font-extrabold text-[#10284B] dark:text-white block">
                    Focal Point (Object Position)
                  </span>

                  <div className="grid grid-cols-3 gap-1.5">
                    {FOCAL_PRESETS.map((preset) => {
                      const active = focalPoint.x === preset.x && focalPoint.y === preset.y;
                      return (
                        <button
                          key={preset.label}
                          type="button"
                          onClick={() => setFocalPoint({ x: preset.x, y: preset.y })}
                          className={`py-1.5 px-1.5 rounded-lg text-[11px] font-bold border transition cursor-pointer ${
                            active
                              ? 'bg-[#10284B] dark:bg-[#EBA51B] text-white dark:text-[#071832] border-[#10284B] dark:border-[#EBA51B]'
                              : 'bg-slate-50 dark:bg-slate-900/60 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-600 hover:bg-slate-100 dark:hover:bg-slate-700'
                          }`}
                        >
                          {preset.label}
                        </button>
                      );
                    })}
                  </div>

                  {/* Fine-Tune Sliders */}
                  <div className="grid grid-cols-2 gap-3 pt-1">
                    <div>
                      <label
                        htmlFor="focal-horizontal-slider"
                        className="text-[11px] font-semibold text-slate-600 dark:text-slate-300 flex justify-between"
                      >
                        <span>Horizontal</span>
                        <span>{focalPoint.x}%</span>
                      </label>
                      <input
                        id="focal-horizontal-slider"
                        type="range"
                        min="0"
                        max="100"
                        value={focalPoint.x}
                        onChange={(e) =>
                          setFocalPoint({ ...focalPoint, x: clampPercent(Number(e.target.value)) })
                        }
                        className="w-full accent-[#10284B] dark:accent-[#EBA51B]"
                      />
                    </div>
                    <div>
                      <label
                        htmlFor="focal-vertical-slider"
                        className="text-[11px] font-semibold text-slate-600 dark:text-slate-300 flex justify-between"
                      >
                        <span>Vertical</span>
                        <span>{focalPoint.y}%</span>
                      </label>
                      <input
                        id="focal-vertical-slider"
                        type="range"
                        min="0"
                        max="100"
                        value={focalPoint.y}
                        onChange={(e) =>
                          setFocalPoint({ ...focalPoint, y: clampPercent(Number(e.target.value)) })
                        }
                        className="w-full accent-[#10284B] dark:accent-[#EBA51B]"
                      />
                    </div>
                  </div>
                </div>

                {/* Desktop & Mobile 16:9 Live Card Preview */}
                <div className="p-3.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800/60 space-y-2.5">
                  <div className="flex items-center justify-between gap-2 flex-wrap">
                    <span className="text-xs font-extrabold text-[#10284B] dark:text-white">
                      16:9 Card Live Preview
                    </span>
                    <div className="flex gap-1">
                      <button
                        type="button"
                        onClick={() => setPreviewTab('desktop')}
                        className={`px-2 py-1 rounded text-[11px] font-bold flex items-center gap-1 cursor-pointer ${
                          previewTab === 'desktop'
                            ? 'bg-[#10284B] dark:bg-[#EBA51B] text-white dark:text-[#071832]'
                            : 'bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-200'
                        }`}
                      >
                        <Monitor size={12} /> Desktop
                      </button>
                      <button
                        type="button"
                        onClick={() => setPreviewTab('mobile')}
                        className={`px-2 py-1 rounded text-[11px] font-bold flex items-center gap-1 cursor-pointer ${
                          previewTab === 'mobile'
                            ? 'bg-[#10284B] dark:bg-[#EBA51B] text-white dark:text-[#071832]'
                            : 'bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-200'
                        }`}
                      >
                        <Smartphone size={12} /> Mobile
                      </button>
                    </div>
                  </div>

                  <div
                    className={`mx-auto rounded-lg overflow-hidden border border-slate-200 dark:border-slate-600 bg-slate-100 dark:bg-slate-900 aspect-video ${
                      previewTab === 'desktop' ? 'w-full' : 'w-[260px] max-w-full'
                    }`}
                  >
                    {sourceUrl && (
                      <img
                        src={sourceUrl}
                        alt="Responsive 16:9 card preview"
                        className="w-full h-full object-cover"
                        style={{ objectPosition: `${focalPoint.x}% ${focalPoint.y}%` }}
                      />
                    )}
                  </div>
                </div>
              </>
            )}
          </div>
        </div>

        {/* Footer */}
        <div className="px-4 sm:px-5 py-3.5 border-t border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#071832] flex items-center justify-end gap-2.5">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-lg border border-slate-200 dark:border-slate-600 bg-white dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 text-xs font-bold text-slate-700 dark:text-slate-200 transition cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={handleSave}
            disabled={saving || !sourceUrl}
            className="inline-flex items-center gap-1.5 px-5 py-2 rounded-lg bg-[#10284B] dark:bg-[#EBA51B] hover:bg-[#0B1D38] dark:hover:bg-[#d89412] text-white dark:text-[#071832] text-xs font-bold transition cursor-pointer disabled:opacity-50"
          >
            {saving ? <Loader2 size={14} className="animate-spin" /> : <Check size={14} />}
            <span>{saving ? 'Saving...' : 'Save Changes'}</span>
          </button>
        </div>
      </div>
    </div>
  );
}
