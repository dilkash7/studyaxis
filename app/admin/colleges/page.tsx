'use client';
/* eslint-disable @next/next/no-img-element */
import { useEffect, useState, useCallback } from 'react';
import axios from 'axios';
import AdminLayout from '@/components/admin/AdminLayout';
import Modal from '@/components/ui/Modal';
import ConfirmDialog from '@/components/ui/ConfirmDialog';
import CollegeDetailPageBuilder from '@/components/admin/CollegeDetailPageBuilder';
import ImageEditorModal, { ImageEditorResult } from '@/components/admin/ImageEditorModal';
import FeaturedCollegeCard from '@/components/india/FeaturedCollegeCard';
import { LogoConfigData, ImageConfigData } from '@/lib/collegeTypes';
import {
  Plus,
  Pencil,
  Trash2,
  Search,
  Copy,
  Star,
  ArrowUp,
  ArrowDown,
  CheckCircle2,
  MapPin,
  Save,
  Sliders,
  Eye,
  EyeOff,
  Building2,
  Sparkles,
  Crosshair,
  ShieldCheck,
} from 'lucide-react';

export interface CollegeRecord {
  _id: string;
  name: string;
  slug?: string;
  type?: 'india' | 'abroad';
  locationId?: string;
  city?: string;
  state?: string;
  country?: string;
  fees?: string;
  image?: string;
  originalImage?: string;
  logo?: string;
  originalLogo?: string;
  logoConfig?: LogoConfigData;
  imageConfig?: ImageConfigData;
  description?: string;
  established?: string;
  affiliation?: string;
  rating?: number;
  featured?: boolean;
  featuredOrder?: number;
  isHighlighted?: boolean;
  showLogo?: boolean;
  showLocation?: boolean;
  featuredDisplayName?: string;
  featuredShortName?: string;
  featuredSubtitle?: string;
  featuredCardImage?: string;
  originalFeaturedCardImage?: string;
  featuredCardImageConfig?: ImageConfigData;
  featuredLogo?: string;
  featuredCourses?: string[];
  derivedCourses?: string[];
  brochureUrl?: string;
  verified?: boolean;
  showVerifiedBadge?: boolean;
  active?: boolean;
  courses?: string[];
  createdAt?: string;
  updatedAt?: string;
}

export interface LocationRecord {
  _id: string;
  name: string;
  type?: 'city' | 'country';
  flag?: string;
  city?: string;
  state?: string;
  country?: string;
}

const DEFAULT_IMAGE_CONFIG: ImageConfigData = {
  objectPosition: '50% 50%',
  scale: 1,
};

const DEFAULT_LOGO_CONFIG: LogoConfigData = {
  border: false,
  background: 'transparent',
  padding: 0,
  objectPosition: '50% 50%',
  scale: 1,
};

const empty = {
  name: '',
  type: 'india' as 'india' | 'abroad',
  locationId: '',
  city: '',
  country: '',
  fees: '',
  image: '',
  originalImage: '',
  logo: '',
  originalLogo: '',
  logoConfig: { ...DEFAULT_LOGO_CONFIG } as LogoConfigData,
  imageConfig: { ...DEFAULT_IMAGE_CONFIG } as ImageConfigData,
  description: '',
  established: '',
  rating: 4,
  featured: false,
  featuredOrder: 0,
  isHighlighted: false,
  showLogo: true,
  showLocation: true,
  featuredDisplayName: '',
  featuredShortName: '',
  featuredSubtitle: '',
  featuredCardImage: '',
  originalFeaturedCardImage: '',
  featuredCardImageConfig: { ...DEFAULT_IMAGE_CONFIG } as ImageConfigData,
  featuredLogo: '',
  featuredCourses: [] as string[],
  brochureUrl: '',
  verified: false,
  showVerifiedBadge: true,
};

type CollegeFormData = typeof empty;

interface CarouselSettings {
  enabled: boolean;
  autoplay: boolean;
  autoplayInterval: number;
  speed: 'slow' | 'normal' | 'fast';
  transitionDuration: number;
  pauseOnHover: boolean;
  pauseOnInteraction: boolean;
  resumeDelay: number;
  infiniteLoop: boolean;
  centerScale: number;
  sideScale: number;
  cardGap: number;
  cardsDesktop: number;
  cardsTablet: number;
  cardsMobile: number;
  mobileAutoplay: boolean;
  mobileSpeed: 'slow' | 'normal' | 'fast';
  showArrows: boolean;
  showPagination: boolean;
  reducedMotion: 'respect' | 'always-animate';
}

const DEFAULT_CAROUSEL: CarouselSettings = {
  enabled: true,
  autoplay: true,
  autoplayInterval: 5000,
  speed: 'slow',
  transitionDuration: 900,
  pauseOnHover: true,
  pauseOnInteraction: true,
  resumeDelay: 4000,
  infiniteLoop: true,
  centerScale: 1,
  sideScale: 1,
  cardGap: 18,
  cardsDesktop: 4,
  cardsTablet: 3,
  cardsMobile: 3,
  mobileAutoplay: true,
  mobileSpeed: 'slow',
  showArrows: true,
  showPagination: true,
  reducedMotion: 'respect',
};

function resolveEffectivePosition(college: {
  featuredCardImageConfig?: ImageConfigData;
  imageConfig?: ImageConfigData;
}): string {
  return (
    college.featuredCardImageConfig?.objectPosition ||
    college.imageConfig?.objectPosition ||
    '50% 50%'
  );
}

function resolveEffectiveCourses(college: {
  featuredCourses?: string[];
  courses?: string[];
  derivedCourses?: string[];
}): string[] {
  if (Array.isArray(college.featuredCourses) && college.featuredCourses.length > 0) {
    return college.featuredCourses;
  }
  if (Array.isArray(college.courses) && college.courses.length > 0) {
    return college.courses;
  }
  if (Array.isArray(college.derivedCourses) && college.derivedCourses.length > 0) {
    return college.derivedCourses;
  }
  return [];
}

function resolveLocationText(college: {
  city?: string;
  state?: string;
  country?: string;
}): string {
  return [college.city, college.state || college.country].filter(Boolean).join(', ') || 'India';
}

export default function CollegesPage() {
  const [activeTab, setActiveTab] = useState<'all' | 'featured'>('all');
  const [colleges, setColleges] = useState<CollegeRecord[]>([]);
  const [locations, setLocations] = useState<LocationRecord[]>([]);
  const [modal, setModal] = useState(false);
  const [form, setForm] = useState<CollegeFormData>(empty);
  const [editId, setEditId] = useState('');
  const [deleteId, setDeleteId] = useState('');
  const [builderCollege, setBuilderCollege] = useState<CollegeRecord | null>(null);
  const [search, setSearch] = useState('');
  const [cityFilter, setCityFilter] = useState('');
  const [imageMode, setImageMode] = useState<'url' | 'upload'>('url');
  const [logoMode, setLogoMode] = useState<'url' | 'upload'>('url');
  const [uploading, setUploading] = useState(false);
  const [uploadingLogo, setUploadingLogo] = useState(false);
  const [editorState, setEditorState] = useState<{
    isOpen: boolean;
    mode: 'logo' | 'photo';
    target: 'image' | 'logo' | 'featuredCardImage' | 'featuredLogo';
    title: string;
    initialUrl: string;
    originalUrl?: string;
    initialImageConfig?: ImageConfigData;
    initialLogoConfig?: LogoConfigData;
  }>({
    isOpen: false,
    mode: 'photo',
    target: 'image',
    title: '',
    initialUrl: '',
  });

  // Featured management states
  const [featuredColleges, setFeaturedColleges] = useState<CollegeRecord[]>([]);
  const [featuredSearch, setFeaturedSearch] = useState('');
  const [featuredCityFilter, setFeaturedCityFilter] = useState('');
  const [savingOrder, setSavingOrder] = useState(false);
  const [orderSavedMessage, setOrderSavedMessage] = useState(false);
  const [selectedCollegeToAdd, setSelectedCollegeToAdd] = useState('');
  const [featuredModal, setFeaturedModal] = useState(false);
  const [featuredForm, setFeaturedForm] = useState<CollegeRecord | null>(null);
  const [featuredCoursesText, setFeaturedCoursesText] = useState('');
  const [carouselSettings, setCarouselSettings] = useState<CarouselSettings>(DEFAULT_CAROUSEL);
  const [savingSettings, setSavingSettings] = useState(false);
  const [settingsSavedMessage, setSettingsSavedMessage] = useState(false);
  const [showSettingsPanel, setShowSettingsPanel] = useState(false);
  const [previewCollege, setPreviewCollege] = useState<CollegeRecord | null>(null);

  const getAuthHeaders = () => {
    const token = typeof window !== 'undefined' ? localStorage.getItem('token') || '' : '';
    return { Authorization: `Bearer ${token}` };
  };

  const fetchAll = useCallback(async () => {
    try {
      const [c, l, s] = await Promise.all([
        axios.get('/api/colleges?all=true'),
        axios.get('/api/locations'),
        axios.get('/api/settings/featured-carousel'),
      ]);
      const allCols: CollegeRecord[] = Array.isArray(c.data) ? c.data : c.data?.data || [];
      setColleges(allCols);
      setLocations(l.data || []);
      if (s.data) {
        setCarouselSettings({ ...DEFAULT_CAROUSEL, ...s.data });
      }

      const featured = allCols
        .filter((col: CollegeRecord) => col.featured)
        .sort(
          (a: CollegeRecord, b: CollegeRecord) => (a.featuredOrder ?? 0) - (b.featuredOrder ?? 0)
        );
      setFeaturedColleges(featured);
      setPreviewCollege((prev) => {
        if (!prev) return featured[0] ?? null;
        return featured.find((f) => f._id === prev._id) ?? featured[0] ?? null;
      });
    } catch (err) {
      console.error('Error fetching colleges data:', err);
    }
  }, []);

  useEffect(() => {
    fetchAll();
  }, [fetchAll]);

  // Filtered colleges for All tab
  const filtered = colleges.filter((c) => {
    const matchesSearch =
      c.name.toLowerCase().includes(search.toLowerCase()) ||
      (c.city || '').toLowerCase().includes(search.toLowerCase()) ||
      (c.country || '').toLowerCase().includes(search.toLowerCase());
    const matchesCity = !cityFilter || (c.city || '').toLowerCase() === cityFilter.toLowerCase();
    return matchesSearch && matchesCity;
  });

  // Filtered colleges for Featured tab
  const filteredFeatured = featuredColleges.filter((c) => {
    const matchesSearch =
      c.name.toLowerCase().includes(featuredSearch.toLowerCase()) ||
      (c.city || '').toLowerCase().includes(featuredSearch.toLowerCase());
    const matchesCity =
      !featuredCityFilter || (c.city || '').toLowerCase() === featuredCityFilter.toLowerCase();
    return matchesSearch && matchesCity;
  });

  const availableToAdd = colleges.filter((c) => !c.featured);
  const citiesList = Array.from(new Set(colleges.map((c) => c.city).filter(Boolean))) as string[];

  const getErrMsg = (e: unknown, fallback: string) =>
    (axios.isAxiosError(e) ? e.response?.data?.error : null) || fallback;

  const handleLocationChange = (locationId: string) => {
    if (!locationId) {
      setForm((prev) => ({
        ...prev,
        locationId: '',
        city: '',
        country: '',
      }));
      return;
    }
    const loc = locations.find((l: LocationRecord) => l._id === locationId);
    if (loc) {
      setForm((prev) => ({
        ...prev,
        locationId,
        city: loc.type === 'city' ? loc.name : '',
        country: loc.type === 'country' ? loc.name : '',
        type: loc.type === 'city' ? 'india' : 'abroad',
      }));
    }
  };

  const handleImageUpload = async (
    e: React.ChangeEvent<HTMLInputElement>,
    targetField: 'image' | 'featuredCardImage' = 'image'
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    const fd = new FormData();
    fd.append('file', file);
    fd.append('folder', 'studyaxis/colleges');
    fd.append('permission', 'colleges');
    if (targetField === 'featuredCardImage' && featuredForm?._id) {
      fd.append('collegeId', featuredForm._id);
    } else if (editId) {
      fd.append('collegeId', editId);
    }
    try {
      const res = await axios.post('/api/upload', fd, { headers: getAuthHeaders() });
      const uploadedUrl = res.data.url as string;
      if (targetField === 'featuredCardImage') {
        setFeaturedForm((prev) => {
          if (!prev) return prev;
          const next: CollegeRecord = {
            ...prev,
            featuredCardImage: uploadedUrl,
            originalFeaturedCardImage: uploadedUrl,
            featuredCardImageConfig: prev.featuredCardImageConfig || { ...DEFAULT_IMAGE_CONFIG },
          };
          setPreviewCollege((curr) => (curr && curr._id === prev._id ? next : curr));
          return next;
        });
      } else {
        setForm((prev) => ({
          ...prev,
          image: uploadedUrl,
          originalImage: uploadedUrl,
          imageConfig: prev.imageConfig || { ...DEFAULT_IMAGE_CONFIG },
        }));
      }
    } catch {
      alert('Upload failed. Please enter a valid URL instead.');
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  };

  const handleLogoUpload = async (
    e: React.ChangeEvent<HTMLInputElement>,
    isFeaturedModal = false
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingLogo(true);
    const fd = new FormData();
    fd.append('file', file);
    fd.append('folder', 'studyaxis/logos');
    fd.append('permission', 'colleges');
    const collegeId = isFeaturedModal ? featuredForm?._id : editId;
    if (collegeId) fd.append('collegeId', collegeId);
    try {
      const res = await axios.post('/api/upload', fd, { headers: getAuthHeaders() });
      const uploadedUrl = res.data.url as string;
      if (isFeaturedModal) {
        setFeaturedForm((prev) => {
          if (!prev) return prev;
          const next: CollegeRecord = {
            ...prev,
            featuredLogo: uploadedUrl,
            originalLogo: prev.originalLogo || uploadedUrl,
            showLogo: true,
          };
          setPreviewCollege((curr) => (curr && curr._id === prev._id ? next : curr));
          return next;
        });
      } else {
        setForm((prev) => ({
          ...prev,
          logo: uploadedUrl,
          originalLogo: uploadedUrl,
          showLogo: true,
        }));
      }
    } catch {
      alert('Logo upload failed. Please enter a valid URL instead.');
    } finally {
      setUploadingLogo(false);
      e.target.value = '';
    }
  };

  const handleSave = async () => {
    if (!form.name.trim()) return alert('College name is required');
    try {
      const payload: Record<string, unknown> = {
        name: form.name.trim(),
        type: form.type,
        city: form.city || '',
        country: form.country || '',
        fees: form.fees || '',
        image: form.image || '',
        originalImage: form.originalImage || form.image || '',
        imageConfig: form.imageConfig || { ...DEFAULT_IMAGE_CONFIG },
        logo: form.logo || '',
        originalLogo: form.originalLogo || form.logo || '',
        logoConfig: form.logoConfig || { ...DEFAULT_LOGO_CONFIG },
        description: form.description || '',
        established: form.established || '',
        rating: Number.isFinite(Number(form.rating)) ? Number(form.rating) : 4,
        featured: Boolean(form.featured),
        featuredOrder: Number.isFinite(Number(form.featuredOrder)) ? Number(form.featuredOrder) : 0,
        isHighlighted: Boolean(form.isHighlighted),
        showLogo: form.showLogo !== false,
        showLocation: form.showLocation !== false,
        showVerifiedBadge: form.showVerifiedBadge !== false,
        featuredDisplayName: form.featuredDisplayName || '',
        featuredShortName: form.featuredShortName || '',
        featuredSubtitle: form.featuredSubtitle || '',
        featuredCardImage: form.featuredCardImage || '',
        originalFeaturedCardImage: form.originalFeaturedCardImage || '',
        featuredCardImageConfig: form.featuredCardImageConfig || { ...DEFAULT_IMAGE_CONFIG },
        featuredLogo: form.featuredLogo || '',
        featuredCourses: Array.isArray(form.featuredCourses) ? form.featuredCourses : [],
        brochureUrl: form.brochureUrl || '',
        verified: Boolean(form.verified),
      };

      if (editId) {
        payload.locationId = form.locationId || '';
        await axios.put(`/api/colleges/${editId}`, payload, { headers: getAuthHeaders() });
      } else {
        if (form.locationId) {
          payload.locationId = form.locationId;
        }
        await axios.post('/api/colleges', payload, { headers: getAuthHeaders() });
      }

      setModal(false);
      setForm(empty);
      setEditId('');
      fetchAll();
    } catch (err: unknown) {
      alert(getErrMsg(err, 'Error saving college'));
    }
  };

  const handleEdit = (c: CollegeRecord) => {
    setForm({
      ...empty,
      name: c.name || '',
      type: c.type === 'abroad' ? 'abroad' : 'india',
      locationId: c.locationId || '',
      city: c.city || '',
      country: c.country || '',
      fees: c.fees || '',
      image: c.image || '',
      originalImage: c.originalImage || c.image || '',
      logo: c.logo || '',
      originalLogo: c.originalLogo || c.logo || '',
      logoConfig: c.logoConfig || { ...DEFAULT_LOGO_CONFIG },
      imageConfig: c.imageConfig || { ...DEFAULT_IMAGE_CONFIG },
      description: c.description || '',
      established: c.established || '',
      rating: c.rating ?? 4,
      featured: Boolean(c.featured),
      featuredOrder: c.featuredOrder ?? 0,
      isHighlighted: Boolean(c.isHighlighted),
      showLogo: c.showLogo !== false,
      showLocation: c.showLocation !== false,
      showVerifiedBadge: c.showVerifiedBadge !== false,
      featuredDisplayName: c.featuredDisplayName || '',
      featuredShortName: c.featuredShortName || '',
      featuredSubtitle: c.featuredSubtitle || '',
      featuredCardImage: c.featuredCardImage || '',
      originalFeaturedCardImage: c.originalFeaturedCardImage || c.featuredCardImage || '',
      featuredCardImageConfig: c.featuredCardImageConfig ||
        c.imageConfig || { ...DEFAULT_IMAGE_CONFIG },
      featuredLogo: c.featuredLogo || '',
      featuredCourses: Array.isArray(c.featuredCourses) ? c.featuredCourses : [],
      brochureUrl: c.brochureUrl || '',
      verified: Boolean(c.verified),
    });
    setEditId(c._id);
    setImageMode('url');
    setLogoMode('url');
    setModal(true);
  };

  const handleDelete = async () => {
    await axios.delete(`/api/colleges/${deleteId}`, { headers: getAuthHeaders() });
    setDeleteId('');
    fetchAll();
  };

  const handleClone = async (c: CollegeRecord) => {
    const newName = prompt(`Clone "${c.name}" as:`, `${c.name} (Copy)`);
    if (!newName) return;
    try {
      const r = await axios.post(
        '/api/clone',
        { collegeId: c._id, newName },
        { headers: getAuthHeaders() }
      );
      alert(`✅ Cloned! ${r.data.clonedCourses} courses, ${r.data.clonedFees} fees copied.`);
      fetchAll();
    } catch (err: unknown) {
      alert(getErrMsg(err, 'Clone failed'));
    }
  };

  // ── FEATURED COLLEGES MANAGEMENT HANDLERS ──

  const handleMoveOrder = (collegeId: string, direction: 'up' | 'down') => {
    const index = featuredColleges.findIndex((col) => col._id === collegeId);
    if (index === -1) return;
    const targetIndex = direction === 'up' ? index - 1 : index + 1;
    if (targetIndex < 0 || targetIndex >= featuredColleges.length) return;

    const updated = [...featuredColleges];
    const [moved] = updated.splice(index, 1);
    updated.splice(targetIndex, 0, moved);

    const reordered = updated.map((col, idx) => ({ ...col, featuredOrder: idx + 1 }));
    setFeaturedColleges(reordered);
  };

  const handleSaveOrder = async () => {
    setSavingOrder(true);
    try {
      const items = featuredColleges.map((col, idx) => ({
        id: col._id,
        featuredOrder: idx + 1,
      }));
      await axios.put('/api/colleges/featured-order', { items }, { headers: getAuthHeaders() });
      setOrderSavedMessage(true);
      setTimeout(() => setOrderSavedMessage(false), 3000);
      fetchAll();
    } catch (err: unknown) {
      alert(getErrMsg(err, 'Failed to save display order'));
    } finally {
      setSavingOrder(false);
    }
  };

  const handleAddCollegeToFeatured = async () => {
    if (!selectedCollegeToAdd) return;
    try {
      const maxOrder =
        featuredColleges.length > 0
          ? Math.max(...featuredColleges.map((c) => c.featuredOrder || 0))
          : 0;
      await axios.put(
        `/api/colleges/${selectedCollegeToAdd}`,
        {
          featured: true,
          featuredOrder: maxOrder + 1,
        },
        { headers: getAuthHeaders() }
      );
      setSelectedCollegeToAdd('');
      fetchAll();
    } catch (err: unknown) {
      alert(getErrMsg(err, 'Failed to add college to featured list'));
    }
  };

  const handleRemoveFromFeatured = async (college: CollegeRecord) => {
    if (
      !confirm(
        `Remove "${college.name}" from the Featured Colleges carousel? (The college record will remain intact)`
      )
    ) {
      return;
    }
    try {
      await axios.put(
        `/api/colleges/${college._id}`,
        { featured: false },
        { headers: getAuthHeaders() }
      );
      fetchAll();
    } catch (err: unknown) {
      alert(getErrMsg(err, 'Failed to remove from featured'));
    }
  };

  const handleToggleFeaturedField = async (
    college: CollegeRecord,
    field: 'showLogo' | 'showLocation' | 'isHighlighted' | 'verified' | 'showVerifiedBadge',
    currentValue: boolean
  ) => {
    try {
      const nextValue = !currentValue;
      await axios.put(
        `/api/colleges/${college._id}`,
        { [field]: nextValue },
        { headers: getAuthHeaders() }
      );
      setFeaturedColleges((prev) =>
        prev.map((c) => (c._id === college._id ? { ...c, [field]: nextValue } : c))
      );
      setPreviewCollege((prev) =>
        prev && prev._id === college._id ? { ...prev, [field]: nextValue } : prev
      );
    } catch (err: unknown) {
      alert(getErrMsg(err, `Failed to update ${field}`));
    }
  };

  const handleOpenFeaturedEdit = (college: CollegeRecord) => {
    setFeaturedForm({
      ...college,
      featuredDisplayName: college.featuredDisplayName || college.name || '',
      featuredShortName: college.featuredShortName || '',
      featuredSubtitle: college.featuredSubtitle || college.affiliation || '',
      featuredCardImage: college.featuredCardImage || '',
      originalFeaturedCardImage:
        college.originalFeaturedCardImage ||
        college.featuredCardImage ||
        college.originalImage ||
        college.image ||
        '',
      featuredCardImageConfig: college.featuredCardImageConfig ||
        college.imageConfig || { ...DEFAULT_IMAGE_CONFIG },
      featuredLogo: college.featuredLogo || '',
      originalLogo: college.originalLogo || college.featuredLogo || college.logo || '',
      logoConfig: college.logoConfig || { ...DEFAULT_LOGO_CONFIG },
      showLogo: college.showLogo !== false,
      showLocation: college.showLocation !== false,
      showVerifiedBadge: college.showVerifiedBadge !== false,
      isHighlighted: Boolean(college.isHighlighted),
      verified: Boolean(college.verified),
      featuredOrder: college.featuredOrder ?? 0,
    });
    setFeaturedCoursesText(
      Array.isArray(college.featuredCourses) && college.featuredCourses.length > 0
        ? college.featuredCourses.join(', ')
        : ''
    );
    setPreviewCollege(college);
    setFeaturedModal(true);
  };

  const handleSaveFeaturedModal = async () => {
    if (!featuredForm) return;
    try {
      const coursesArray = featuredCoursesText
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean);

      const parsedOrder = Number(featuredForm.featuredOrder);
      const payload = {
        featuredDisplayName: featuredForm.featuredDisplayName || '',
        featuredShortName: featuredForm.featuredShortName || '',
        featuredSubtitle: featuredForm.featuredSubtitle || '',
        featuredCardImage: featuredForm.featuredCardImage || '',
        originalFeaturedCardImage: featuredForm.originalFeaturedCardImage || '',
        featuredCardImageConfig: featuredForm.featuredCardImageConfig || { ...DEFAULT_IMAGE_CONFIG },
        featuredLogo: featuredForm.featuredLogo || '',
        originalLogo: featuredForm.originalLogo || '',
        logoConfig: featuredForm.logoConfig,
        showLogo: featuredForm.showLogo !== false,
        showLocation: featuredForm.showLocation !== false,
        featuredCourses: coursesArray,
        isHighlighted: Boolean(featuredForm.isHighlighted),
        verified: Boolean(featuredForm.verified),
        showVerifiedBadge: featuredForm.showVerifiedBadge !== false,
        featuredOrder: Number.isFinite(parsedOrder) ? parsedOrder : 0,
      };

      await axios.put(`/api/colleges/${featuredForm._id}`, payload, {
        headers: getAuthHeaders(),
      });
      setPreviewCollege((prev) =>
        prev && prev._id === featuredForm._id ? { ...prev, ...payload } : prev
      );
      setFeaturedModal(false);
      fetchAll();
    } catch (err: unknown) {
      alert(getErrMsg(err, 'Failed to update featured college settings'));
    }
  };

  const handleSaveCarouselSettings = async () => {
    setSavingSettings(true);
    try {
      await axios.post('/api/settings/featured-carousel', carouselSettings, {
        headers: getAuthHeaders(),
      });
      setSettingsSavedMessage(true);
      setTimeout(() => setSettingsSavedMessage(false), 3000);
    } catch (err: unknown) {
      alert(getErrMsg(err, 'Failed to save carousel settings'));
    } finally {
      setSavingSettings(false);
    }
  };

  const inputClass =
    'w-full border border-gray-300 dark:border-slate-600 rounded-xl px-3.5 py-2 text-sm text-gray-800 dark:text-slate-100 bg-white dark:bg-slate-800 placeholder:text-gray-400 dark:placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#0D2348] dark:focus:ring-[#EBA51B]';
  const labelClass = 'block text-sm font-semibold text-gray-700 dark:text-slate-200 mb-1';

  const previewCover = previewCollege
    ? previewCollege.featuredCardImage || previewCollege.image || ''
    : '';
  const previewObjectPosition = previewCollege
    ? resolveEffectivePosition(previewCollege)
    : '50% 50%';
  const previewLogoUrl = previewCollege
    ? previewCollege.featuredLogo || previewCollege.logo || ''
    : '';
  const previewDisplayName = previewCollege
    ? previewCollege.featuredDisplayName || previewCollege.name
    : '';
  const previewSubtitle = previewCollege
    ? previewCollege.featuredSubtitle || previewCollege.affiliation || ''
    : '';
  const previewCourses = previewCollege ? resolveEffectiveCourses(previewCollege) : [];
  const previewVisibleCourses = previewCourses.slice(0, 3);
  const previewExtraCoursesCount = Math.max(0, previewCourses.length - 3);

  return (
    <AdminLayout title="Colleges Management">
      {/* TOP TAB NAVIGATION */}
      <div className="flex flex-wrap items-center gap-2.5 sm:gap-3 mb-6 border-b border-gray-200 dark:border-slate-700 pb-3">
        <button
          type="button"
          onClick={() => setActiveTab('all')}
          className={`px-3.5 sm:px-4 py-2.5 rounded-xl font-bold text-xs sm:text-sm transition flex items-center gap-2 cursor-pointer ${
            activeTab === 'all'
              ? 'bg-[#0D2348] dark:bg-[#EBA51B] text-white dark:text-[#071832] shadow-xs'
              : 'bg-white dark:bg-[#0B2348] text-gray-700 dark:text-slate-200 border border-gray-200 dark:border-slate-700 hover:bg-gray-50 dark:hover:bg-slate-800'
          }`}
        >
          <Building2 size={16} />
          <span>All Colleges Directory</span>
          <span
            className={`text-xs px-2 py-0.5 rounded-full font-semibold ${
              activeTab === 'all'
                ? 'bg-white/20 dark:bg-[#071832]/20'
                : 'bg-gray-100 dark:bg-slate-700'
            }`}
          >
            {colleges.length}
          </span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('featured')}
          className={`px-3.5 sm:px-4 py-2.5 rounded-xl font-bold text-xs sm:text-sm transition flex items-center gap-2 cursor-pointer ${
            activeTab === 'featured'
              ? 'bg-[#EBA51B] text-[#0D2348] shadow-xs'
              : 'bg-white dark:bg-[#0B2348] text-gray-700 dark:text-slate-200 border border-gray-200 dark:border-slate-700 hover:bg-gray-50 dark:hover:bg-slate-800'
          }`}
        >
          <Star size={16} className="fill-current" />
          <span>Featured Colleges Management</span>
          <span className="text-xs bg-[#0D2348] text-white px-2 py-0.5 rounded-full font-semibold">
            {featuredColleges.length}
          </span>
        </button>
      </div>

      {/* ───────────────────────────────────────────────────────────── */}
      {/* TAB 1: ALL COLLEGES DIRECTORY */}
      {/* ───────────────────────────────────────────────────────────── */}
      {activeTab === 'all' && (
        <div>
          {/* Header Controls */}
          <div className="flex flex-wrap gap-3 sm:gap-4 justify-between items-center mb-6">
            <div className="flex items-center gap-3 flex-wrap w-full sm:w-auto">
              <div className="relative w-full sm:w-64">
                <Search
                  size={16}
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 dark:text-slate-400"
                />
                <input
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search colleges..."
                  className="pl-9 pr-4 py-2 border border-gray-200 dark:border-slate-700 rounded-xl text-sm text-gray-800 dark:text-slate-100 bg-white dark:bg-[#0B2348] focus:outline-none focus:ring-2 focus:ring-[#0D2348] dark:focus:ring-[#EBA51B] w-full"
                />
              </div>

              {citiesList.length > 0 && (
                <select
                  value={cityFilter}
                  onChange={(e) => setCityFilter(e.target.value)}
                  className="px-3 py-2 border border-gray-200 dark:border-slate-700 rounded-xl text-sm text-gray-800 dark:text-slate-100 bg-white dark:bg-[#0B2348] focus:outline-none focus:ring-2 focus:ring-[#0D2348] dark:focus:ring-[#EBA51B] w-full sm:w-auto"
                >
                  <option value="">All Cities</option>
                  {citiesList.map((city) => (
                    <option key={city} value={city}>
                      {city}
                    </option>
                  ))}
                </select>
              )}
            </div>

            <button
              type="button"
              onClick={() => {
                setForm(empty);
                setEditId('');
                setImageMode('url');
                setLogoMode('url');
                setModal(true);
              }}
              className="flex items-center justify-center gap-2 bg-[#0D2348] dark:bg-[#EBA51B] text-white dark:text-[#071832] px-4 py-2 rounded-xl text-sm font-bold hover:bg-[#071832] dark:hover:bg-[#d89412] transition shadow-xs cursor-pointer w-full sm:w-auto"
            >
              <Plus size={16} /> Add College
            </button>
          </div>

          <p className="text-gray-500 dark:text-slate-400 text-sm mb-4">
            Showing {filtered.length} of {colleges.length} colleges total
          </p>

          {/* Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {filtered.map((c: CollegeRecord) => (
              <div
                key={c._id}
                className={`bg-white dark:bg-[#0B2348] rounded-2xl shadow-xs p-4 border transition hover:shadow-md ${
                  c.featured
                    ? 'border-[#EBA51B]/60 ring-1 ring-[#EBA51B]/20'
                    : 'border-gray-100 dark:border-slate-700'
                }`}
              >
                <div className="relative aspect-video rounded-xl overflow-hidden bg-gray-100 dark:bg-slate-800 mb-3">
                  {c.image || c.featuredCardImage ? (
                    <img
                      src={c.featuredCardImage || c.image}
                      alt={c.name}
                      className="w-full h-full object-cover"
                      style={{ objectPosition: resolveEffectivePosition(c) }}
                    />
                  ) : (
                    <div className="w-full h-full flex flex-col items-center justify-center text-gray-400 dark:text-slate-500 gap-1">
                      <Building2 size={28} />
                      <span className="text-[11px] font-medium">No Campus Photo</span>
                    </div>
                  )}

                  {c.showLogo !== false && (c.featuredLogo || c.logo) && (
                    <div className="absolute top-2 left-2 bg-white/95 rounded-lg p-1 shadow-sm border border-gray-100 max-w-[120px]">
                      <img
                        src={c.featuredLogo || c.logo}
                        alt="Logo"
                        className="h-5 w-auto object-contain"
                      />
                    </div>
                  )}

                  {c.featured && (
                    <div className="absolute top-2 right-2 bg-[#EBA51B] text-[#0D2348] px-2 py-0.5 rounded-full text-[10px] font-black flex items-center gap-1 shadow-xs">
                      <Star size={10} className="fill-current" />
                      <span>Order #{c.featuredOrder || '—'}</span>
                    </div>
                  )}
                </div>

                <div className="flex items-start justify-between gap-2 mb-1">
                  <h3 className="font-bold text-gray-900 dark:text-white text-base leading-snug line-clamp-1">
                    {c.name}
                  </h3>
                  {c.verified && c.showVerifiedBadge !== false && (
                    <span title="Verified">
                      <CheckCircle2 size={15} className="text-emerald-500 shrink-0 mt-0.5" />
                    </span>
                  )}
                </div>

                <p className="text-xs text-gray-500 dark:text-slate-300 mb-1 flex items-center gap-1">
                  <MapPin size={12} className="text-gray-400 dark:text-slate-400" />
                  <span>{c.city || c.country || '—'}</span>
                </p>

                <p className="text-xs text-emerald-700 dark:text-emerald-400 font-semibold mb-3">
                  {c.fees || 'Fees on enquiry'}
                </p>

                <div className="flex items-center gap-2 mb-3 flex-wrap">
                  <span
                    className={`text-[11px] px-2 py-0.5 rounded-full font-medium ${
                      c.type === 'india'
                        ? 'bg-orange-100 text-orange-700 dark:bg-orange-950/60 dark:text-orange-300'
                        : 'bg-blue-100 text-blue-700 dark:bg-blue-950/60 dark:text-blue-300'
                    }`}
                  >
                    {c.type === 'india' ? 'India' : 'Abroad'}
                  </span>
                  {c.isHighlighted && (
                    <span className="text-[11px] bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300 px-2 py-0.5 rounded-full font-bold">
                      Highlighted
                    </span>
                  )}
                  {c.brochureUrl && (
                    <span className="text-[11px] bg-blue-50 text-blue-700 dark:bg-blue-950/60 dark:text-blue-300 px-2 py-0.5 rounded-full">
                      Brochure
                    </span>
                  )}
                </div>

                <div className="pt-2 border-t border-gray-100 dark:border-slate-700 space-y-2">
                  <button
                    type="button"
                    onClick={() => setBuilderCollege(c)}
                    className="w-full flex items-center justify-center gap-1.5 py-1.5 bg-emerald-50 dark:bg-emerald-950/40 hover:bg-emerald-100 dark:hover:bg-emerald-900/50 text-emerald-800 dark:text-emerald-300 rounded-xl text-xs font-bold transition cursor-pointer border border-emerald-200 dark:border-emerald-800"
                  >
                    <Sliders size={13} className="text-emerald-600 dark:text-emerald-400" /> Page
                    Settings &amp; Builder
                  </button>

                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => handleEdit(c)}
                      className="flex-1 flex items-center justify-center gap-1 py-1.5 bg-gray-100 dark:bg-slate-800 hover:bg-gray-200 dark:hover:bg-slate-700 rounded-xl text-xs font-semibold text-gray-700 dark:text-slate-200 transition cursor-pointer"
                    >
                      <Pencil size={13} /> Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => handleClone(c)}
                      className="flex items-center justify-center gap-1 py-1.5 px-3 bg-blue-50 dark:bg-blue-950/50 hover:bg-blue-100 dark:hover:bg-blue-900/60 text-blue-700 dark:text-blue-300 rounded-xl text-xs font-semibold transition cursor-pointer"
                      title="Clone"
                    >
                      <Copy size={13} />
                    </button>
                    <button
                      type="button"
                      onClick={() => setDeleteId(c._id)}
                      className="flex items-center justify-center gap-1 py-1.5 px-3 bg-red-50 dark:bg-red-950/50 hover:bg-red-100 dark:hover:bg-red-900/60 text-red-600 dark:text-red-300 rounded-xl text-xs font-semibold transition cursor-pointer"
                      title="Delete"
                    >
                      <Trash2 size={13} />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ───────────────────────────────────────────────────────────── */}
      {/* TAB 2: FEATURED COLLEGES MANAGEMENT */}
      {/* ───────────────────────────────────────────────────────────── */}
      {activeTab === 'featured' && (
        <div className="space-y-6">
          {/* 1. METRICS OVERVIEW STRIP */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3.5">
            <div className="bg-white dark:bg-[#0B2348] rounded-2xl p-4 border border-gray-100 dark:border-slate-700 shadow-2xs">
              <span className="text-xs text-gray-500 dark:text-slate-300 font-medium block">
                Total Colleges
              </span>
              <span className="text-2xl font-black text-[#0D2348] dark:text-white mt-1 block">
                {colleges.length}
              </span>
            </div>
            <div className="bg-amber-50/30 dark:bg-[#0B2348] rounded-2xl p-4 border border-[#EBA51B]/50 shadow-2xs">
              <span className="text-xs text-[#0D2348] dark:text-[#EBA51B] font-bold block">
                Featured in Carousel
              </span>
              <span className="text-2xl font-black text-[#0D2348] dark:text-white mt-1 block">
                {featuredColleges.length}
              </span>
            </div>
            <div className="bg-white dark:bg-[#0B2348] rounded-2xl p-4 border border-gray-100 dark:border-slate-700 shadow-2xs">
              <span className="text-xs text-emerald-700 dark:text-emerald-400 font-medium block">
                Active in Website
              </span>
              <span className="text-2xl font-black text-emerald-700 dark:text-emerald-300 mt-1 block">
                {featuredColleges.filter((c) => c.active !== false).length}
              </span>
            </div>
            <div className="bg-white dark:bg-[#0B2348] rounded-2xl p-4 border border-gray-100 dark:border-slate-700 shadow-2xs">
              <span className="text-xs text-amber-700 dark:text-amber-300 font-medium block">
                Highlighted Spotlight
              </span>
              <span className="text-2xl font-black text-amber-700 dark:text-amber-300 mt-1 block">
                {featuredColleges.filter((c) => c.isHighlighted).length}
              </span>
            </div>
          </div>

          {/* 2. TOP ACTION & CAROUSEL SETTINGS TOGGLE BAR */}
          <div className="bg-white dark:bg-[#0B2348] rounded-2xl p-4 border border-gray-200 dark:border-slate-700 shadow-xs flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2.5 sm:gap-3 flex-wrap flex-1 min-w-0 w-full lg:w-auto">
              {/* Quick Add College to Featured Dropdown */}
              <div className="flex items-center gap-2 w-full sm:w-auto min-w-0">
                <select
                  value={selectedCollegeToAdd}
                  onChange={(e) => setSelectedCollegeToAdd(e.target.value)}
                  className="px-3 py-2 border border-gray-300 dark:border-slate-600 rounded-xl text-xs sm:text-sm text-gray-800 dark:text-slate-100 bg-white dark:bg-slate-800 focus:outline-none focus:ring-2 focus:ring-[#0D2348] dark:focus:ring-[#EBA51B] w-full sm:max-w-xs min-w-0"
                >
                  <option value="">-- Add College to Featured --</option>
                  {availableToAdd.map((c) => (
                    <option key={c._id} value={c._id}>
                      {c.name} ({c.city || 'India'})
                    </option>
                  ))}
                </select>
                <button
                  type="button"
                  onClick={handleAddCollegeToFeatured}
                  disabled={!selectedCollegeToAdd}
                  className="bg-[#0D2348] dark:bg-[#EBA51B] text-white dark:text-[#071832] px-3.5 py-2 rounded-xl text-xs sm:text-sm font-bold hover:bg-[#071832] dark:hover:bg-[#d89412] transition disabled:opacity-50 cursor-pointer shrink-0"
                >
                  + Add
                </button>
              </div>

              {/* Search within featured */}
              <div className="relative w-full sm:w-48">
                <Search
                  size={14}
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 dark:text-slate-400"
                />
                <input
                  value={featuredSearch}
                  onChange={(e) => setFeaturedSearch(e.target.value)}
                  placeholder="Filter featured..."
                  className="pl-8 pr-3 py-1.5 border border-gray-200 dark:border-slate-600 rounded-xl text-xs text-gray-800 dark:text-slate-100 bg-white dark:bg-slate-800 focus:outline-none focus:ring-2 focus:ring-[#0D2348] dark:focus:ring-[#EBA51B] w-full"
                />
              </div>

              {citiesList.length > 0 && (
                <select
                  value={featuredCityFilter}
                  onChange={(e) => setFeaturedCityFilter(e.target.value)}
                  className="px-2.5 py-1.5 border border-gray-200 dark:border-slate-600 rounded-xl text-xs text-gray-800 dark:text-slate-100 bg-white dark:bg-slate-800 w-full sm:w-auto"
                >
                  <option value="">All Cities</option>
                  {citiesList.map((city) => (
                    <option key={city} value={city}>
                      {city}
                    </option>
                  ))}
                </select>
              )}
            </div>

            <div className="flex items-center gap-2.5 flex-wrap w-full lg:w-auto justify-end">
              <button
                type="button"
                onClick={() => setShowSettingsPanel(!showSettingsPanel)}
                className="flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl border border-gray-300 dark:border-slate-600 text-xs sm:text-sm font-bold text-gray-700 dark:text-slate-200 hover:bg-gray-50 dark:hover:bg-slate-800 transition cursor-pointer flex-1 sm:flex-initial"
              >
                <Sliders size={14} />
                <span>Carousel Settings</span>
              </button>

              <button
                type="button"
                onClick={handleSaveOrder}
                disabled={savingOrder}
                className="flex items-center justify-center gap-1.5 bg-[#EBA51B] text-[#0D2348] px-4 py-2 rounded-xl text-xs sm:text-sm font-black hover:bg-[#d89412] transition shadow-xs cursor-pointer disabled:opacity-50 flex-1 sm:flex-initial"
              >
                <Save size={14} />
                <span>{savingOrder ? 'Saving...' : 'Save Display Order'}</span>
              </button>
            </div>
          </div>

          {orderSavedMessage && (
            <div className="p-3 bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-800 rounded-xl text-xs text-emerald-800 dark:text-emerald-200 font-bold flex items-center gap-2">
              <CheckCircle2 size={16} className="text-emerald-600 dark:text-emerald-400" />
              <span>
                Display order updated successfully! Public website carousel reflects new order
                immediately.
              </span>
            </div>
          )}

          {/* 3. COLLAPSIBLE CAROUSEL SETTINGS PANEL */}
          {showSettingsPanel && (
            <div className="bg-white dark:bg-[#0B2348] rounded-2xl p-5 border border-[#EBA51B]/40 shadow-sm space-y-4">
              <div className="flex items-center justify-between border-b border-gray-100 dark:border-slate-700 pb-3">
                <div className="flex items-center gap-2">
                  <Sliders size={18} className="text-[#EBA51B]" />
                  <h3 className="font-bold text-gray-900 dark:text-white text-base">
                    Public Carousel Settings
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => setShowSettingsPanel(false)}
                  className="text-xs text-gray-400 dark:text-slate-400 hover:text-gray-700 dark:hover:text-white cursor-pointer"
                >
                  ✕ Close
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="p-3 bg-gray-50 dark:bg-slate-800/70 rounded-xl border border-gray-200 dark:border-slate-700">
                  <label className="flex items-center justify-between cursor-pointer">
                    <span className="text-xs font-bold text-gray-800 dark:text-slate-100">
                      Autoplay Continuous Carousel
                    </span>
                    <input
                      type="checkbox"
                      checked={carouselSettings.autoplay}
                      onChange={(e) =>
                        setCarouselSettings({ ...carouselSettings, autoplay: e.target.checked })
                      }
                      className="w-4 h-4 accent-[#0D2348]"
                    />
                  </label>
                  <p className="text-[11px] text-gray-500 dark:text-slate-400 mt-1">
                    Continuous smooth translation without sudden interval jumps
                  </p>
                </div>

                <div className="p-3 bg-gray-50 dark:bg-slate-800/70 rounded-xl border border-gray-200 dark:border-slate-700">
                  <label className="block text-xs font-bold text-gray-800 dark:text-slate-100 mb-1">
                    Scrolling Speed
                  </label>
                  <select
                    value={carouselSettings.speed}
                    onChange={(e) =>
                      setCarouselSettings({
                        ...carouselSettings,
                        speed: e.target.value as 'slow' | 'normal' | 'fast',
                      })
                    }
                    className="w-full text-xs font-semibold p-1.5 border border-gray-300 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-900 text-gray-800 dark:text-slate-100"
                  >
                    <option value="slow">Slow (~15px/s - Smooth &amp; Easy to Read)</option>
                    <option value="normal">Normal (~35px/s)</option>
                    <option value="fast">Fast (~60px/s)</option>
                  </select>
                </div>

                <div className="p-3 bg-gray-50 dark:bg-slate-800/70 rounded-xl border border-gray-200 dark:border-slate-700">
                  <label className="flex items-center justify-between cursor-pointer">
                    <span className="text-xs font-bold text-gray-800 dark:text-slate-100">
                      Pause on Hover
                    </span>
                    <input
                      type="checkbox"
                      checked={carouselSettings.pauseOnHover}
                      onChange={(e) =>
                        setCarouselSettings({
                          ...carouselSettings,
                          pauseOnHover: e.target.checked,
                        })
                      }
                      className="w-4 h-4 accent-[#0D2348]"
                    />
                  </label>
                  <p className="text-[11px] text-gray-500 dark:text-slate-400 mt-1">
                    Temporarily pauses continuous movement while the pointer is over the cards
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="p-3 bg-gray-50 dark:bg-slate-800/70 rounded-xl border border-gray-200 dark:border-slate-700">
                  <label className="flex items-center justify-between cursor-pointer">
                    <span className="text-xs font-bold text-gray-800 dark:text-slate-100">
                      Pause after manual interaction
                    </span>
                    <input
                      type="checkbox"
                      checked={carouselSettings.pauseOnInteraction}
                      onChange={(e) =>
                        setCarouselSettings({
                          ...carouselSettings,
                          pauseOnInteraction: e.target.checked,
                        })
                      }
                      className="w-4 h-4 accent-[#0D2348]"
                    />
                  </label>
                  <p className="text-[11px] text-gray-500 dark:text-slate-400 mt-1">
                    Pause after touch, scrolling, keyboard or button navigation
                  </p>
                </div>

                <div className="p-3 bg-gray-50 dark:bg-slate-800/70 rounded-xl border border-gray-200 dark:border-slate-700">
                  <label className="block text-xs font-bold text-gray-800 dark:text-slate-100 mb-1">
                    Resume delay (milliseconds)
                  </label>
                  <input
                    type="number"
                    min={500}
                    max={30000}
                    step={500}
                    value={carouselSettings.resumeDelay}
                    onChange={(e) =>
                      setCarouselSettings({
                        ...carouselSettings,
                        resumeDelay: Number(e.target.value),
                      })
                    }
                    className="w-full text-xs font-semibold p-1.5 border border-gray-300 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-900 text-gray-800 dark:text-slate-100"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <label className="flex items-center justify-between rounded-xl border border-gray-200 bg-gray-50 p-3 text-xs font-bold dark:border-slate-700 dark:bg-slate-800/70">
                  Featured section visible
                  <input type="checkbox" checked={carouselSettings.enabled} onChange={(e) => setCarouselSettings({ ...carouselSettings, enabled: e.target.checked })} className="h-4 w-4 accent-[#0D2348]" />
                </label>
                <label className="flex items-center justify-between rounded-xl border border-gray-200 bg-gray-50 p-3 text-xs font-bold dark:border-slate-700 dark:bg-slate-800/70">
                  Mobile autoplay
                  <input type="checkbox" checked={carouselSettings.mobileAutoplay} onChange={(e) => setCarouselSettings({ ...carouselSettings, mobileAutoplay: e.target.checked })} className="h-4 w-4 accent-[#0D2348]" />
                </label>
                <label className="flex items-center justify-between rounded-xl border border-gray-200 bg-gray-50 p-3 text-xs font-bold dark:border-slate-700 dark:bg-slate-800/70">
                  Infinite loop
                  <input type="checkbox" checked={carouselSettings.infiniteLoop} onChange={(e) => setCarouselSettings({ ...carouselSettings, infiniteLoop: e.target.checked })} className="h-4 w-4 accent-[#0D2348]" />
                </label>
                <label className="rounded-xl border border-gray-200 bg-gray-50 p-3 text-xs font-bold dark:border-slate-700 dark:bg-slate-800/70">Autoplay interval (ms)<input type="number" min={3500} max={30000} step={500} value={carouselSettings.autoplayInterval} onChange={(e) => setCarouselSettings({ ...carouselSettings, autoplayInterval: Number(e.target.value) })} className="mt-1 w-full rounded-lg border border-gray-300 p-1.5 text-xs font-semibold dark:border-slate-600 dark:bg-slate-900" /></label>
                <label className="rounded-xl border border-gray-200 bg-gray-50 p-3 text-xs font-bold dark:border-slate-700 dark:bg-slate-800/70">Transition (ms)<input type="number" min={200} max={2000} step={100} value={carouselSettings.transitionDuration} onChange={(e) => setCarouselSettings({ ...carouselSettings, transitionDuration: Number(e.target.value) })} className="mt-1 w-full rounded-lg border border-gray-300 p-1.5 text-xs font-semibold dark:border-slate-600 dark:bg-slate-900" /></label>
                <label className="rounded-xl border border-gray-200 bg-gray-50 p-3 text-xs font-bold dark:border-slate-700 dark:bg-slate-800/70">Card gap (px)<input type="number" min={8} max={40} value={carouselSettings.cardGap} onChange={(e) => setCarouselSettings({ ...carouselSettings, cardGap: Number(e.target.value) })} className="mt-1 w-full rounded-lg border border-gray-300 p-1.5 text-xs font-semibold dark:border-slate-600 dark:bg-slate-900" /></label>
              </div>

              <div className="flex justify-end pt-2">
                <button
                  type="button"
                  onClick={handleSaveCarouselSettings}
                  disabled={savingSettings}
                  className="bg-[#0D2348] dark:bg-[#EBA51B] text-white dark:text-[#071832] px-5 py-2 rounded-xl text-xs font-bold hover:bg-[#071832] dark:hover:bg-[#d89412] transition disabled:opacity-50 cursor-pointer"
                >
                  {savingSettings ? 'Saving...' : 'Save Carousel Settings'}
                </button>
              </div>

              {settingsSavedMessage && (
                <p className="text-xs text-emerald-700 dark:text-emerald-400 font-bold">
                  Carousel settings saved! Public website will update on next refresh.
                </p>
              )}
            </div>
          )}

          {/* 4. MAIN FEATURED COLLEGES TABLE & LIVE PREVIEW GRID */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* TABLE (8 cols on desktop) */}
            <div className="lg:col-span-8 bg-white dark:bg-[#0B2348] rounded-2xl shadow-xs border border-gray-200 dark:border-slate-700 overflow-hidden min-w-0">
              <div className="p-4 bg-gray-50 dark:bg-[#071832] border-b border-gray-200 dark:border-slate-700 flex items-center justify-between">
                <div>
                  <h3 className="font-bold text-gray-900 dark:text-white text-sm sm:text-base">
                    Featured Colleges Display Order
                  </h3>
                  <p className="text-xs text-gray-500 dark:text-slate-400 mt-0.5">
                    Order #1 appears first in the public carousel. Use Up/Down buttons to reorder,
                    then click &ldquo;Save Display Order&rdquo;.
                  </p>
                </div>
              </div>

              {filteredFeatured.length === 0 ? (
                <div className="text-center py-12 text-gray-400 dark:text-slate-400 px-4">
                  <Star size={36} className="mx-auto text-gray-300 dark:text-slate-600 mb-2" />
                  <p className="text-sm font-bold text-gray-700 dark:text-slate-200">
                    No Featured Colleges
                  </p>
                  <p className="text-xs text-gray-500 dark:text-slate-400 mt-1">
                    Select a college from the dropdown above to add it to the Featured Colleges
                    carousel.
                  </p>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs text-gray-700 dark:text-slate-200">
                    <thead className="bg-gray-50/80 dark:bg-slate-800/80 text-[11px] uppercase tracking-wider text-gray-500 dark:text-slate-300 border-b border-gray-200 dark:border-slate-700">
                      <tr>
                        <th className="py-2.5 px-3 w-14 text-center">Order</th>
                        <th className="py-2.5 px-3">Cover Image</th>
                        <th className="py-2.5 px-3">Logo</th>
                        <th className="py-2.5 px-3">College Name &amp; City</th>
                        <th className="py-2.5 px-2 text-center">Logo On</th>
                        <th className="py-2.5 px-2 text-center">Location</th>
                        <th className="py-2.5 px-2 text-center">Highlight</th>
                        <th className="py-2.5 px-2 text-center">Verified</th>
                        <th className="py-2.5 px-2 text-center">Badge</th>
                        <th className="py-2.5 px-3 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100 dark:divide-slate-700">
                      {filteredFeatured.map((c: CollegeRecord, idx: number) => {
                        const globalIdx = featuredColleges.findIndex((f) => f._id === c._id);
                        const isFirst = globalIdx <= 0;
                        const isLast =
                          globalIdx === -1 || globalIdx >= featuredColleges.length - 1;
                        const rowCover = c.featuredCardImage || c.image || '';

                        return (
                          <tr
                            key={c._id}
                            className={`hover:bg-gray-50/80 dark:hover:bg-slate-800/60 transition cursor-pointer ${
                              previewCollege?._id === c._id
                                ? 'bg-blue-50/40 dark:bg-slate-800/80'
                                : ''
                            }`}
                            onClick={() => setPreviewCollege(c)}
                          >
                            {/* Order position and up/down arrows */}
                            <td className="py-3 px-3 text-center">
                              <div className="flex flex-col items-center gap-0.5">
                                <span className="font-black text-[#0D2348] dark:text-[#EBA51B] text-xs">
                                  #{globalIdx >= 0 ? globalIdx + 1 : idx + 1}
                                </span>
                                <div className="flex items-center gap-0.5">
                                  <button
                                    type="button"
                                    disabled={isFirst}
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      handleMoveOrder(c._id, 'up');
                                    }}
                                    className="p-1 rounded hover:bg-gray-200 dark:hover:bg-slate-700 disabled:opacity-20 text-gray-700 dark:text-slate-200 cursor-pointer"
                                    title="Move Up"
                                  >
                                    <ArrowUp size={12} />
                                  </button>
                                  <button
                                    type="button"
                                    disabled={isLast}
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      handleMoveOrder(c._id, 'down');
                                    }}
                                    className="p-1 rounded hover:bg-gray-200 dark:hover:bg-slate-700 disabled:opacity-20 text-gray-700 dark:text-slate-200 cursor-pointer"
                                    title="Move Down"
                                  >
                                    <ArrowDown size={12} />
                                  </button>
                                </div>
                              </div>
                            </td>

                            {/* Cover Image Thumbnail (16:9 with objectPosition) */}
                            <td className="py-3 px-3">
                              <div className="w-16 aspect-video rounded-lg overflow-hidden bg-gray-100 dark:bg-slate-800 border border-gray-200 dark:border-slate-600 shrink-0">
                                {rowCover ? (
                                  <img
                                    src={rowCover}
                                    alt={c.name}
                                    className="w-full h-full object-cover"
                                    style={{ objectPosition: resolveEffectivePosition(c) }}
                                  />
                                ) : (
                                  <div className="w-full h-full flex items-center justify-center text-gray-400 dark:text-slate-500">
                                    <Building2 size={14} />
                                  </div>
                                )}
                              </div>
                            </td>

                            {/* Logo Thumbnail */}
                            <td className="py-3 px-3">
                              <div className="w-9 h-9 rounded-lg overflow-hidden bg-white border border-gray-200 flex items-center justify-center shrink-0 p-0.5">
                                {c.featuredLogo || c.logo ? (
                                  <img
                                    src={c.featuredLogo || c.logo}
                                    alt="Logo"
                                    className="w-full h-full object-contain"
                                  />
                                ) : (
                                  <span className="text-[9px] text-gray-400 font-bold">None</span>
                                )}
                              </div>
                            </td>

                            {/* Name and Location */}
                            <td className="py-3 px-3 max-w-[200px]">
                              <p className="font-bold text-gray-900 dark:text-white truncate text-xs">
                                {c.featuredDisplayName || c.name}
                              </p>
                              <p className="text-[11px] text-gray-500 dark:text-slate-400 truncate">
                                {resolveLocationText(c)}
                                {c.featuredSubtitle ? ` • ${c.featuredSubtitle}` : ''}
                              </p>
                            </td>

                            {/* Logo Visibility toggle */}
                            <td className="py-3 px-2 text-center">
                              <button
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  handleToggleFeaturedField(c, 'showLogo', c.showLogo !== false);
                                }}
                                className={`p-1.5 rounded-lg text-xs font-bold transition cursor-pointer ${
                                  c.showLogo !== false
                                    ? 'bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 hover:bg-emerald-100'
                                    : 'bg-gray-100 dark:bg-slate-800 text-gray-400 dark:text-slate-500 hover:bg-gray-200'
                                }`}
                                title={c.showLogo !== false ? 'Logo is VISIBLE' : 'Logo is HIDDEN'}
                              >
                                {c.showLogo !== false ? <Eye size={13} /> : <EyeOff size={13} />}
                              </button>
                            </td>

                            {/* Location Visibility toggle */}
                            <td className="py-3 px-2 text-center">
                              <button
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  handleToggleFeaturedField(
                                    c,
                                    'showLocation',
                                    c.showLocation !== false
                                  );
                                }}
                                className={`p-1.5 rounded-lg text-xs font-bold transition cursor-pointer ${
                                  c.showLocation !== false
                                    ? 'bg-blue-50 dark:bg-blue-950/60 text-blue-700 dark:text-blue-300 hover:bg-blue-100'
                                    : 'bg-gray-100 dark:bg-slate-800 text-gray-400 dark:text-slate-500 hover:bg-gray-200'
                                }`}
                                title={
                                  c.showLocation !== false
                                    ? 'Location is VISIBLE'
                                    : 'Location is HIDDEN'
                                }
                              >
                                <MapPin size={13} />
                              </button>
                            </td>

                            {/* Highlight toggle */}
                            <td className="py-3 px-2 text-center">
                              <button
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  handleToggleFeaturedField(
                                    c,
                                    'isHighlighted',
                                    Boolean(c.isHighlighted)
                                  );
                                }}
                                className={`p-1.5 rounded-lg text-xs font-bold transition cursor-pointer ${
                                  c.isHighlighted
                                    ? 'bg-amber-100 dark:bg-amber-950/60 text-amber-700 dark:text-amber-300 hover:bg-amber-200'
                                    : 'bg-gray-100 dark:bg-slate-800 text-gray-400 dark:text-slate-500 hover:bg-gray-200'
                                }`}
                                title={c.isHighlighted ? 'Highlighted in Gold' : 'Normal Card'}
                              >
                                <Sparkles size={13} />
                              </button>
                            </td>

                            {/* Verified toggle */}
                            <td className="py-3 px-2 text-center">
                              <button
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  handleToggleFeaturedField(c, 'verified', Boolean(c.verified));
                                }}
                                className={`p-1.5 rounded-lg text-xs font-bold transition cursor-pointer ${
                                  c.verified
                                    ? 'bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 hover:bg-emerald-100'
                                    : 'bg-gray-100 dark:bg-slate-800 text-gray-400 dark:text-slate-500 hover:bg-gray-200'
                                }`}
                                title={c.verified ? 'Verified Status ON' : 'Not Verified'}
                              >
                                <CheckCircle2 size={13} />
                              </button>
                            </td>

                            {/* Show Verified Badge toggle */}
                            <td className="py-3 px-2 text-center">
                              <button
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  handleToggleFeaturedField(
                                    c,
                                    'showVerifiedBadge',
                                    c.showVerifiedBadge !== false
                                  );
                                }}
                                className={`p-1.5 rounded-lg text-xs font-bold transition cursor-pointer ${
                                  c.showVerifiedBadge !== false
                                    ? 'bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 hover:bg-emerald-100'
                                    : 'bg-gray-100 dark:bg-slate-800 text-gray-400 dark:text-slate-500 hover:bg-gray-200'
                                }`}
                                title={
                                  c.showVerifiedBadge !== false
                                    ? 'Verified Badge VISIBLE'
                                    : 'Verified Badge HIDDEN'
                                }
                              >
                                <ShieldCheck size={13} />
                              </button>
                            </td>

                            {/* Actions */}
                            <td className="py-3 px-3 text-right">
                              <div className="flex items-center justify-end gap-1">
                                <button
                                  type="button"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    handleOpenFeaturedEdit(c);
                                  }}
                                  className="p-1.5 bg-gray-100 dark:bg-slate-800 hover:bg-gray-200 dark:hover:bg-slate-700 rounded-lg text-gray-700 dark:text-slate-200 transition cursor-pointer"
                                  title="Edit Card Appearance"
                                >
                                  <Pencil size={13} />
                                </button>
                                <button
                                  type="button"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    handleRemoveFromFeatured(c);
                                  }}
                                  className="p-1.5 bg-red-50 dark:bg-red-950/50 hover:bg-red-100 dark:hover:bg-red-900/60 text-red-600 dark:text-red-300 rounded-lg transition cursor-pointer"
                                  title="Remove from Featured"
                                >
                                  <Trash2 size={13} />
                                </button>
                              </div>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </div>

            {/* LIVE PUBLIC PREVIEW CARD — 4-AREA R2 STANDARD (4 cols on desktop) */}
            <div className="lg:col-span-4 bg-white dark:bg-[#0B2348] rounded-2xl p-4 border border-gray-200 dark:border-slate-700 shadow-xs space-y-3 sticky top-4">
              <div className="flex items-center justify-between border-b border-gray-100 dark:border-slate-700 pb-2">
                <span className="text-xs font-bold uppercase tracking-wider text-gray-500 dark:text-slate-300">
                  Live Public Card Preview
                </span>
                <span className="text-[10px] text-gray-400 dark:text-slate-400">
                  Click any row to preview
                </span>
              </div>

              {previewCollege ? (
                <div
                  className={`bg-white dark:bg-[#071832] rounded-2xl border shadow-sm transition-all overflow-hidden flex flex-col justify-between ${
                    previewCollege.isHighlighted
                      ? 'border-[#EBA51B]/80 ring-2 ring-[#EBA51B]/20'
                      : 'border-[#E5EAF1] dark:border-slate-700'
                  }`}
                >
                  <div className="border-b border-[#E5EAF1] bg-[#FFFDF8] p-3 dark:border-slate-700 dark:bg-[#071832]">
                    <p className="mb-2 text-[10px] font-black uppercase tracking-[0.14em] text-[#52627A] dark:text-slate-300">Public split-card renderer</p>
                    <FeaturedCollegeCard college={previewCollege} />
                  </div>
                  {/* AREA A: 16:9 Campus Image (zero overlays inside Area A) */}
                  <div data-testid="manual-card-areas" className="contents">
                  <div className="relative w-full aspect-video bg-slate-100 dark:bg-slate-800 overflow-hidden shrink-0">
                    {previewCover ? (
                      <img
                        src={previewCover}
                        alt={previewDisplayName}
                        className="w-full h-full object-cover"
                        style={{ objectPosition: previewObjectPosition }}
                      />
                    ) : (
                      <div className="w-full h-full flex flex-col items-center justify-center text-slate-400 dark:text-slate-500 gap-1">
                        <Building2 size={28} />
                        <span className="text-[11px] font-medium">No Campus Photo</span>
                      </div>
                    )}
                  </div>

                  {/* AREA B: Compact Identity Row below Area A */}
                  <div className="px-4 pt-3.5 pb-2 flex items-start gap-3">
                    {previewCollege.showLogo !== false && previewLogoUrl && (
                      <div className="w-11 h-11 rounded-xl bg-white border border-slate-200 dark:border-slate-600 p-1 shrink-0 flex items-center justify-center overflow-hidden">
                        <img
                          src={previewLogoUrl}
                          alt={`${previewDisplayName} logo`}
                          className="w-full h-full object-contain"
                        />
                      </div>
                    )}

                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-2">
                        <h3 className="text-sm font-black text-[#0D2348] dark:text-white leading-snug line-clamp-2">
                          {previewDisplayName}
                        </h3>
                        {previewCollege.verified && previewCollege.showVerifiedBadge !== false && (
                          <span className="shrink-0 inline-flex items-center gap-1 bg-emerald-50 dark:bg-emerald-950/70 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800 px-2 py-0.5 rounded-full text-[10px] font-bold">
                            <CheckCircle2 size={10} />
                            <span>Verified</span>
                          </span>
                        )}
                      </div>

                      {(previewCollege.featuredShortName || previewSubtitle || previewCollege.isHighlighted) && (
                        <div className="mt-1 flex items-center gap-1.5 flex-wrap">
                          {previewCollege.featuredShortName && (
                            <span className="text-[10px] font-extrabold uppercase tracking-wide text-[#0D2348] dark:text-[#EBA51B] bg-[#F1F5F9] dark:bg-slate-800 px-1.5 py-0.5 rounded">
                              {previewCollege.featuredShortName}
                            </span>
                          )}
                          {previewCollege.isHighlighted && (
                            <span className="text-[10px] font-bold text-amber-800 dark:text-amber-300 bg-amber-100 dark:bg-amber-950/60 px-1.5 py-0.5 rounded">
                              Spotlight
                            </span>
                          )}
                          {previewSubtitle && (
                            <span className="text-[11px] font-medium text-[#64748B] dark:text-slate-300 truncate">
                              {previewSubtitle}
                            </span>
                          )}
                        </div>
                      )}
                    </div>
                  </div>

                  {/* AREA C: Location + Max 3 Course Tags + +N Overflow */}
                  <div className="px-4 pb-3 flex-1 flex flex-col justify-start gap-2">
                    {previewCollege.showLocation !== false && (
                      <div className="flex items-center gap-1 text-[#64748B] dark:text-slate-300 text-xs font-medium">
                        <MapPin size={12} className="text-[#EBA51B] shrink-0" />
                        <span className="truncate">{resolveLocationText(previewCollege)}</span>
                      </div>
                    )}

                    <div className="min-h-[48px] flex flex-wrap items-center gap-1.5 content-start">
                      {previewVisibleCourses.map((tag: string) => (
                        <span
                          key={tag}
                          className="text-[10px] font-semibold text-[#17243B] dark:text-slate-200 bg-[#F6F8FC] dark:bg-slate-800 border border-[#E5EAF1] dark:border-slate-700 px-2 py-0.5 rounded-md"
                        >
                          {tag}
                        </span>
                      ))}
                      {previewExtraCoursesCount > 0 && (
                        <span className="text-[10px] font-bold text-[#0D2348] dark:text-[#EBA51B] bg-[#EBA51B]/20 border border-[#EBA51B]/40 px-2 py-0.5 rounded-md">
                          +{previewExtraCoursesCount}
                        </span>
                      )}
                    </div>
                  </div>

                  {/* AREA D: Equal-Height Bottom-Aligned Action Buttons */}
                  <div className="px-4 pb-4 pt-2.5 border-t border-[#E5EAF1] dark:border-slate-700 grid grid-cols-2 gap-2 mt-auto">
                    <div className="py-2 px-3 bg-white dark:bg-slate-800 text-[#0D2348] dark:text-white border border-[#E5EAF1] dark:border-slate-600 rounded-xl text-xs font-bold text-center">
                      Details
                    </div>
                    <div className="py-2 px-3 bg-[#075B46] text-white rounded-xl text-xs font-bold text-center">
                      Enquire Now
                    </div>
                  </div>
                  </div>
                </div>
              ) : (
                <p className="text-xs text-gray-400 dark:text-slate-400 text-center py-8">
                  Select a college to see live preview
                </p>
              )}
            </div>
          </div>
        </div>
      )}

      {/* ───────────────────────────────────────────────────────────── */}
      {/* MODAL 1: ADD / EDIT COLLEGE (GENERAL DIRECTORY) */}
      {/* ───────────────────────────────────────────────────────────── */}
      <Modal
        isOpen={modal}
        onClose={() => {
          setModal(false);
          setForm(empty);
          setEditId('');
        }}
        title={editId ? 'Edit College' : 'Add College'}
      >
        <div className="space-y-4 max-h-[75vh] overflow-y-auto bg-white dark:bg-[#0B2348] text-gray-900 dark:text-slate-100 rounded-xl p-2 sm:p-3">
          <div>
            <label className={labelClass}>College Name *</label>
            <input
              placeholder="e.g. Yenepoya (Deemed to be University)"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              className={inputClass}
            />
          </div>

          <div>
            <label className={labelClass}>Location</label>
            <select
              value={form.locationId || ''}
              onChange={(e) => handleLocationChange(e.target.value)}
              className={inputClass}
            >
              <option value="">Select Location</option>
              <optgroup label="Cities (India)">
                {locations
                  .filter((l: LocationRecord) => l.type === 'city')
                  .map((l: LocationRecord) => (
                    <option key={l._id} value={l._id}>
                      {l.name}
                    </option>
                  ))}
              </optgroup>
              <optgroup label="Countries (Abroad)">
                {locations
                  .filter((l: LocationRecord) => l.type === 'country')
                  .map((l: LocationRecord) => (
                    <option key={l._id} value={l._id}>
                      {l.flag} {l.name}
                    </option>
                  ))}
              </optgroup>
            </select>
            {form.city && (
              <p className="text-xs text-emerald-700 dark:text-emerald-400 mt-1">
                City: {form.city}
              </p>
            )}
            {form.country && (
              <p className="text-xs text-blue-700 dark:text-blue-400 mt-1">
                Country: {form.country}
              </p>
            )}
          </div>

          {/* College Main Campus Image */}
          <div>
            <label className={labelClass}>Campus Cover Image</label>
            <div className="flex gap-2 mb-2">
              <button
                type="button"
                onClick={() => setImageMode('url')}
                className={`px-3 py-1 rounded-lg text-xs font-medium transition cursor-pointer ${
                  imageMode === 'url'
                    ? 'bg-[#0D2348] dark:bg-[#EBA51B] text-white dark:text-[#071832]'
                    : 'bg-gray-100 dark:bg-slate-800 text-gray-700 dark:text-slate-200'
                }`}
              >
                URL
              </button>
              <button
                type="button"
                onClick={() => setImageMode('upload')}
                className={`px-3 py-1 rounded-lg text-xs font-medium transition cursor-pointer ${
                  imageMode === 'upload'
                    ? 'bg-[#0D2348] dark:bg-[#EBA51B] text-white dark:text-[#071832]'
                    : 'bg-gray-100 dark:bg-slate-800 text-gray-700 dark:text-slate-200'
                }`}
              >
                Upload File
              </button>
            </div>
            {imageMode === 'url' ? (
              <input
                placeholder="https://..."
                value={form.image || ''}
                onChange={(e) =>
                  setForm({
                    ...form,
                    image: e.target.value,
                    originalImage: e.target.value,
                  })
                }
                className={inputClass}
              />
            ) : (
              <div>
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) => handleImageUpload(e, 'image')}
                  className={inputClass}
                />
                {uploading && (
                  <p className="text-xs text-[#0D2348] dark:text-[#EBA51B] mt-1">Uploading...</p>
                )}
              </div>
            )}
            {form.image ? (
              <div className="mt-2 flex items-center gap-3 flex-wrap">
                <div className="aspect-video w-36 rounded-xl overflow-hidden border border-gray-200 dark:border-slate-600 bg-slate-100 dark:bg-slate-800 shrink-0">
                  <img
                    src={form.image}
                    className="w-full h-full object-cover"
                    style={{ objectPosition: form.imageConfig?.objectPosition || '50% 50%' }}
                    alt="Preview"
                  />
                </div>
                <div className="flex items-center gap-2 flex-wrap">
                  <button
                    type="button"
                    onClick={() =>
                      setEditorState({
                        isOpen: true,
                        mode: 'photo',
                        target: 'image',
                        title: 'Campus Photograph Framing (16:9)',
                        initialUrl: form.image,
                        originalUrl: form.originalImage || form.image,
                        initialImageConfig: form.imageConfig,
                      })
                    }
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#0D2348] dark:bg-[#EBA51B] text-white dark:text-[#071832] text-xs font-bold hover:bg-[#071832] dark:hover:bg-[#d89412] transition cursor-pointer"
                  >
                    <Crosshair size={12} />
                    <span>Adjust 16:9 Position</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setForm({ ...form, image: '', originalImage: '' })}
                    className="px-2.5 py-1.5 rounded-lg bg-red-50 dark:bg-red-950/50 text-red-600 dark:text-red-300 border border-red-200 dark:border-red-800 text-xs font-semibold hover:bg-red-100 transition cursor-pointer"
                  >
                    Remove
                  </button>
                </div>
              </div>
            ) : (
              <button
                type="button"
                onClick={() =>
                  setEditorState({
                    isOpen: true,
                    mode: 'photo',
                    target: 'image',
                    title: 'Upload & Position Campus Photograph (16:9)',
                    initialUrl: '',
                    originalUrl: '',
                    initialImageConfig: form.imageConfig,
                  })
                }
                className="mt-2 px-3 py-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 text-[#0D2348] dark:text-slate-100 text-xs font-bold hover:bg-slate-200 dark:hover:bg-slate-700 transition cursor-pointer"
              >
                Open 16:9 Photo Editor
              </button>
            )}
          </div>

          {/* Official College Logo */}
          <div>
            <label className={labelClass}>Official College Logo</label>
            <div className="flex gap-2 mb-2">
              <button
                type="button"
                onClick={() => setLogoMode('url')}
                className={`px-3 py-1 rounded-lg text-xs font-medium transition cursor-pointer ${
                  logoMode === 'url'
                    ? 'bg-[#0D2348] dark:bg-[#EBA51B] text-white dark:text-[#071832]'
                    : 'bg-gray-100 dark:bg-slate-800 text-gray-700 dark:text-slate-200'
                }`}
              >
                URL
              </button>
              <button
                type="button"
                onClick={() => setLogoMode('upload')}
                className={`px-3 py-1 rounded-lg text-xs font-medium transition cursor-pointer ${
                  logoMode === 'upload'
                    ? 'bg-[#0D2348] dark:bg-[#EBA51B] text-white dark:text-[#071832]'
                    : 'bg-gray-100 dark:bg-slate-800 text-gray-700 dark:text-slate-200'
                }`}
              >
                Upload File
              </button>
            </div>
            {logoMode === 'url' ? (
              <input
                placeholder="https://..."
                value={form.logo || ''}
                onChange={(e) => setForm({ ...form, logo: e.target.value })}
                className={inputClass}
              />
            ) : (
              <div>
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) => handleLogoUpload(e, false)}
                  className={inputClass}
                />
                {uploadingLogo && (
                  <p className="text-xs text-[#0D2348] dark:text-[#EBA51B] mt-1">
                    Uploading logo...
                  </p>
                )}
              </div>
            )}
            <div className="mt-2 flex items-center gap-3 flex-wrap">
              {form.logo && (
                <img
                  src={form.logo}
                  className={`h-12 w-12 rounded-lg object-contain ${
                    form.logoConfig?.border ? 'border border-slate-200' : ''
                  } ${form.logoConfig?.background === 'white' ? 'bg-white' : 'bg-white'}`}
                  style={{ padding: `${form.logoConfig?.padding ?? 0}px` }}
                  alt="Logo Preview"
                />
              )}
              <button
                type="button"
                onClick={() =>
                  setEditorState({
                    isOpen: true,
                    mode: 'logo',
                    target: 'logo',
                    title: 'Logo Studio (Crop & Background Removal)',
                    initialUrl: form.logo || '',
                    originalUrl: form.originalLogo || form.logo || '',
                    initialLogoConfig: form.logoConfig,
                  })
                }
                className="px-3 py-1.5 rounded-lg bg-[#0D2348] dark:bg-[#EBA51B] text-white dark:text-[#071832] text-xs font-bold hover:bg-[#071832] dark:hover:bg-[#d89412] transition cursor-pointer"
              >
                Open Logo Studio
              </button>
              {form.logo && (
                <button
                  type="button"
                  onClick={() => setForm({ ...form, logo: '', originalLogo: '' })}
                  className="text-xs text-red-600 dark:text-red-400 hover:underline cursor-pointer"
                >
                  Remove logo
                </button>
              )}
            </div>
          </div>

          {(
            [
              {
                key: 'fees' as const,
                label: 'Fees (e.g. ₹50,000/year)',
                placeholder: '₹50,000/year',
              },
              { key: 'established' as const, label: 'Established Year', placeholder: '2002' },
            ]
          ).map((f) => (
            <div key={f.key}>
              <label className={labelClass}>{f.label}</label>
              <input
                placeholder={f.placeholder}
                value={form[f.key] || ''}
                onChange={(e) => setForm({ ...form, [f.key]: e.target.value })}
                className={inputClass}
              />
            </div>
          ))}

          <div>
            <label className={labelClass}>Brochure URL (PDF/DOC)</label>
            <input
              placeholder="https://... (publicly accessible PDF link)"
              value={form.brochureUrl || ''}
              onChange={(e) => setForm({ ...form, brochureUrl: e.target.value })}
              className={inputClass}
            />
          </div>

          <div>
            <label className={labelClass}>Description</label>
            <textarea
              rows={3}
              placeholder="About the college..."
              value={form.description || ''}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              className={inputClass}
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 p-3 bg-gray-50 dark:bg-slate-800/70 rounded-xl border border-gray-200 dark:border-slate-700">
            <label className="flex items-center gap-2 text-sm text-gray-700 dark:text-slate-200 cursor-pointer">
              <input
                type="checkbox"
                checked={form.featured || false}
                onChange={(e) => setForm({ ...form, featured: e.target.checked })}
                className="w-4 h-4 accent-[#0D2348]"
              />
              <span className="font-semibold">Mark as Featured</span>
            </label>

            <label className="flex items-center gap-2 text-sm text-gray-700 dark:text-slate-200 cursor-pointer">
              <input
                type="checkbox"
                checked={form.verified || false}
                onChange={(e) => setForm({ ...form, verified: e.target.checked })}
                className="w-4 h-4 accent-emerald-600"
              />
              <span className="font-semibold">Verified Status</span>
            </label>

            <label className="flex items-center gap-2 text-sm text-gray-700 dark:text-slate-200 cursor-pointer">
              <input
                type="checkbox"
                checked={form.showLogo !== false}
                onChange={(e) => setForm({ ...form, showLogo: e.target.checked })}
                className="w-4 h-4 accent-[#0D2348]"
              />
              <span className="font-semibold">Show Logo on Card</span>
            </label>

            <label className="flex items-center gap-2 text-sm text-gray-700 dark:text-slate-200 cursor-pointer">
              <input
                type="checkbox"
                checked={form.showLocation !== false}
                onChange={(e) => setForm({ ...form, showLocation: e.target.checked })}
                className="w-4 h-4 accent-[#0D2348]"
              />
              <span className="font-semibold">Show Location on Card</span>
            </label>

            <label className="flex items-center gap-2 text-sm text-gray-700 dark:text-slate-200 cursor-pointer">
              <input
                type="checkbox"
                checked={form.showVerifiedBadge !== false}
                onChange={(e) => setForm({ ...form, showVerifiedBadge: e.target.checked })}
                className="w-4 h-4 accent-emerald-600"
              />
              <span className="font-semibold">Show Verified Badge</span>
            </label>
          </div>

          <button
            type="button"
            onClick={handleSave}
            disabled={uploading || uploadingLogo}
            className="w-full bg-[#0D2348] dark:bg-[#EBA51B] text-white dark:text-[#071832] py-3 rounded-xl font-bold hover:bg-[#071832] dark:hover:bg-[#d89412] transition disabled:opacity-60 cursor-pointer mt-4"
          >
            {editId ? 'Update College' : 'Add College'}
          </button>
        </div>
      </Modal>

      {/* ───────────────────────────────────────────────────────────── */}
      {/* MODAL 2: EDIT FEATURED CARD SETTINGS */}
      {/* ───────────────────────────────────────────────────────────── */}
      {featuredForm && (
        <Modal
          isOpen={featuredModal}
          onClose={() => setFeaturedModal(false)}
          title={`Featured Card Settings: ${featuredForm.name}`}
        >
          <div className="space-y-4 max-h-[75vh] overflow-y-auto bg-white dark:bg-[#0B2348] text-gray-900 dark:text-slate-100 rounded-xl p-2 sm:p-3">
            <p className="text-xs text-gray-500 dark:text-slate-300">
              Customize how this college appears inside the public Featured Colleges carousel on
              the homepage and /india page.
            </p>

            {/* Featured Card Cover Image (16:9 Non-Destructive Position) */}
            <div>
              <label className={labelClass}>Featured Cover Image (16:9)</label>
              <div className="flex gap-2 mb-2">
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) => handleImageUpload(e, 'featuredCardImage')}
                  className="w-full border border-gray-300 dark:border-slate-600 rounded-xl px-3 py-1.5 text-xs text-gray-800 dark:text-slate-100 bg-white dark:bg-slate-800"
                />
              </div>
              <input
                placeholder="Or paste image URL (https://...)"
                value={featuredForm.featuredCardImage || ''}
                onChange={(e) =>
                  setFeaturedForm({
                    ...featuredForm,
                    featuredCardImage: e.target.value,
                    originalFeaturedCardImage: e.target.value,
                  })
                }
                className={inputClass}
              />

              {(featuredForm.featuredCardImage || featuredForm.image) && (
                <div className="mt-2.5 space-y-2">
                  <div className="relative aspect-video w-full max-w-[280px] rounded-xl overflow-hidden border border-gray-200 dark:border-slate-600 bg-slate-100 dark:bg-slate-800">
                    <img
                      src={featuredForm.featuredCardImage || featuredForm.image}
                      alt="Cover preview"
                      className="w-full h-full object-cover"
                      style={{
                        objectPosition: resolveEffectivePosition(featuredForm),
                      }}
                    />
                    {featuredForm.featuredCardImage && (
                      <button
                        type="button"
                        onClick={() =>
                          setFeaturedForm({
                            ...featuredForm,
                            featuredCardImage: '',
                            originalFeaturedCardImage: '',
                          })
                        }
                        className="absolute top-1.5 right-1.5 bg-red-600 hover:bg-red-700 text-white rounded-md px-2 py-0.5 text-[10px] font-bold cursor-pointer"
                      >
                        Remove
                      </button>
                    )}
                  </div>

                  <div className="flex items-center gap-2 flex-wrap">
                    <button
                      type="button"
                      onClick={() =>
                        setEditorState({
                          isOpen: true,
                          mode: 'photo',
                          target: 'featuredCardImage',
                          title: 'Card Cover Framing (16:9)',
                          initialUrl: featuredForm.featuredCardImage || featuredForm.image || '',
                          originalUrl:
                            featuredForm.originalFeaturedCardImage ||
                            featuredForm.featuredCardImage ||
                            featuredForm.originalImage ||
                            featuredForm.image ||
                            '',
                          initialImageConfig:
                            featuredForm.featuredCardImageConfig ||
                            featuredForm.imageConfig || { ...DEFAULT_IMAGE_CONFIG },
                        })
                      }
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#0D2348] dark:bg-[#EBA51B] text-white dark:text-[#071832] text-xs font-bold hover:bg-[#071832] dark:hover:bg-[#d89412] transition cursor-pointer"
                    >
                      <Crosshair size={12} />
                      <span>Adjust 16:9 Position</span>
                    </button>
                    <span className="text-[11px] text-gray-500 dark:text-slate-400">
                      Position: {resolveEffectivePosition(featuredForm)}
                    </span>
                  </div>
                </div>
              )}
            </div>

            {/* Official Logo */}
            <div>
              <div className="flex items-center justify-between gap-2 flex-wrap mb-1">
                <label className={labelClass}>Official College Logo</label>
                <label className="flex items-center gap-1.5 text-xs font-bold text-gray-700 dark:text-slate-200 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={featuredForm.showLogo !== false}
                    onChange={(e) =>
                      setFeaturedForm({ ...featuredForm, showLogo: e.target.checked })
                    }
                    className="w-3.5 h-3.5 accent-[#0D2348]"
                  />
                  <span>Show Logo on Card</span>
                </label>
              </div>
              <input
                type="file"
                accept="image/*"
                onChange={(e) => handleLogoUpload(e, true)}
                className="w-full border border-gray-300 dark:border-slate-600 rounded-xl px-3 py-1.5 text-xs text-gray-800 dark:text-slate-100 bg-white dark:bg-slate-800 mb-2"
              />
              <input
                placeholder="Or paste logo URL (https://...)"
                value={featuredForm.featuredLogo || ''}
                onChange={(e) =>
                  setFeaturedForm({ ...featuredForm, featuredLogo: e.target.value })
                }
                className={inputClass}
              />
              {featuredForm.featuredLogo && (
                <div className="mt-2 flex items-center gap-2.5 flex-wrap">
                  <img
                    src={featuredForm.featuredLogo}
                    alt="Logo preview"
                    className="h-10 w-10 rounded border border-gray-200 p-1 bg-white object-contain"
                  />
                  <button
                    type="button"
                    onClick={() =>
                      setEditorState({
                        isOpen: true,
                        mode: 'logo',
                        target: 'featuredLogo',
                        title: 'Featured Card Logo Studio',
                        initialUrl: featuredForm.featuredLogo || '',
                        originalUrl:
                          featuredForm.originalLogo || featuredForm.featuredLogo || '',
                        initialLogoConfig: featuredForm.logoConfig,
                      })
                    }
                    className="px-2.5 py-1 rounded-lg bg-[#0D2348] dark:bg-[#EBA51B] text-white dark:text-[#071832] text-xs font-bold hover:bg-[#071832] transition cursor-pointer"
                  >
                    Logo Studio
                  </button>
                  <button
                    type="button"
                    onClick={() => setFeaturedForm({ ...featuredForm, featuredLogo: '' })}
                    className="text-xs text-red-600 dark:text-red-400 hover:underline cursor-pointer"
                  >
                    Remove logo
                  </button>
                </div>
              )}
            </div>

            {/* Display Name & Short Display Name */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className={labelClass}>Display Name on Card</label>
                <input
                  placeholder="e.g. Yenepoya (Deemed to be University)"
                  value={featuredForm.featuredDisplayName || ''}
                  onChange={(e) =>
                    setFeaturedForm({ ...featuredForm, featuredDisplayName: e.target.value })
                  }
                  className={inputClass}
                />
                <p className="text-[11px] text-gray-400 dark:text-slate-400 mt-0.5">
                  Leave blank to use official college name
                </p>
              </div>

              <div>
                <label className={labelClass}>Short Display Name</label>
                <input
                  placeholder="e.g. YENEPOYA"
                  value={featuredForm.featuredShortName || ''}
                  onChange={(e) =>
                    setFeaturedForm({ ...featuredForm, featuredShortName: e.target.value })
                  }
                  className={inputClass}
                />
                <p className="text-[11px] text-gray-400 dark:text-slate-400 mt-0.5">
                  Optional short label/acronym on card
                </p>
              </div>
            </div>

            {/* Subtitle & Display Order */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div className="sm:col-span-2">
                <label className={labelClass}>Institution Subtitle / Badge Text</label>
                <input
                  placeholder="e.g. Deemed to be University, Autonomous Campus"
                  value={featuredForm.featuredSubtitle || ''}
                  onChange={(e) =>
                    setFeaturedForm({ ...featuredForm, featuredSubtitle: e.target.value })
                  }
                  className={inputClass}
                />
              </div>

              <div>
                <label className={labelClass}>Display Order</label>
                <input
                  type="number"
                  min={0}
                  value={featuredForm.featuredOrder ?? 0}
                  onChange={(e) =>
                    setFeaturedForm({
                      ...featuredForm,
                      featuredOrder: Number(e.target.value),
                    })
                  }
                  className={inputClass}
                />
              </div>
            </div>

            {/* Course tags */}
            <div>
              <label className={labelClass}>Course Tags (comma separated)</label>
              <input
                placeholder="Leave blank to auto-derive from college courses (e.g. B.Tech, MBBS, BCA)"
                value={featuredCoursesText}
                onChange={(e) => setFeaturedCoursesText(e.target.value)}
                className={inputClass}
              />
              {!featuredCoursesText.trim() && (
                <div className="mt-1.5 text-[11px] text-gray-500 dark:text-slate-300">
                  <span>Auto-derived fallback tags: </span>
                  {(featuredForm.courses?.length
                    ? featuredForm.courses
                    : featuredForm.derivedCourses || []
                  ).length > 0 ? (
                    <span className="font-semibold">
                      {(featuredForm.courses?.length
                        ? featuredForm.courses
                        : featuredForm.derivedCourses || []
                      ).join(', ')}
                    </span>
                  ) : (
                    <span className="italic text-gray-400 dark:text-slate-400">
                      None recorded yet
                    </span>
                  )}
                </div>
              )}
            </div>

            {/* Toggles: Highlight, Verified, Show Location, Show Verified Badge */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 p-3 bg-gray-50 dark:bg-slate-800/70 rounded-xl border border-gray-200 dark:border-slate-700">
              <label className="flex items-center gap-2 text-xs font-bold text-gray-800 dark:text-slate-100 cursor-pointer">
                <input
                  type="checkbox"
                  checked={Boolean(featuredForm.isHighlighted)}
                  onChange={(e) =>
                    setFeaturedForm({ ...featuredForm, isHighlighted: e.target.checked })
                  }
                  className="w-4 h-4 accent-amber-500"
                />
                <span>Highlight this College (Gold Spotlight)</span>
              </label>

              <label className="flex items-center gap-2 text-xs font-bold text-gray-800 dark:text-slate-100 cursor-pointer">
                <input
                  type="checkbox"
                  checked={Boolean(featuredForm.verified)}
                  onChange={(e) =>
                    setFeaturedForm({ ...featuredForm, verified: e.target.checked })
                  }
                  className="w-4 h-4 accent-emerald-600"
                />
                <span>Verified College Status</span>
              </label>

              <label className="flex items-center gap-2 text-xs font-bold text-gray-800 dark:text-slate-100 cursor-pointer">
                <input
                  type="checkbox"
                  checked={featuredForm.showLocation !== false}
                  onChange={(e) =>
                    setFeaturedForm({ ...featuredForm, showLocation: e.target.checked })
                  }
                  className="w-4 h-4 accent-[#0D2348]"
                />
                <span>Show Location on Card</span>
              </label>

              <label className="flex items-center gap-2 text-xs font-bold text-gray-800 dark:text-slate-100 cursor-pointer">
                <input
                  type="checkbox"
                  checked={featuredForm.showVerifiedBadge !== false}
                  onChange={(e) =>
                    setFeaturedForm({ ...featuredForm, showVerifiedBadge: e.target.checked })
                  }
                  className="w-4 h-4 accent-emerald-600"
                />
                <span>Show Verified Badge</span>
              </label>
            </div>

            <button
              type="button"
              onClick={handleSaveFeaturedModal}
              className="w-full bg-[#0D2348] dark:bg-[#EBA51B] text-white dark:text-[#071832] py-3 rounded-xl font-bold hover:bg-[#071832] dark:hover:bg-[#d89412] transition cursor-pointer mt-4"
            >
              Save Card Settings
            </button>
          </div>
        </Modal>
      )}

      {/* CONFIRM DELETE MODAL */}
      <ConfirmDialog
        isOpen={!!deleteId}
        message="Delete this college permanently? This will remove all associated fees and gallery entries."
        onConfirm={handleDelete}
        onCancel={() => setDeleteId('')}
      />

      {/* COLLEGE DETAIL PAGE BUILDER MODAL */}
      {builderCollege && (
        <CollegeDetailPageBuilder
          college={builderCollege}
          isOpen={!!builderCollege}
          onClose={() => setBuilderCollege(null)}
          onSaved={fetchAll}
        />
      )}

      {/* IMAGE & LOGO STUDIO MODAL */}
      <ImageEditorModal
        isOpen={editorState.isOpen}
        mode={editorState.mode}
        title={editorState.title}
        collegeId={
          editorState.target === 'featuredCardImage' || editorState.target === 'featuredLogo'
            ? featuredForm?._id
            : editId
        }
        initialUrl={editorState.initialUrl}
        originalUrl={editorState.originalUrl}
        initialLogoConfig={editorState.initialLogoConfig ?? form.logoConfig}
        initialImageConfig={editorState.initialImageConfig ?? form.imageConfig}
        onClose={() => setEditorState((prev) => ({ ...prev, isOpen: false }))}
        onSave={(result: ImageEditorResult) => {
          if (editorState.target === 'logo') {
            setForm((prev) => ({
              ...prev,
              logo: result.url,
              originalLogo: result.originalUrl || prev.originalLogo || result.url,
              logoConfig: result.logoConfig || prev.logoConfig,
              showLogo: true,
            }));
          } else if (editorState.target === 'image') {
            setForm((prev) => ({
              ...prev,
              image: result.url,
              originalImage: result.originalUrl || prev.originalImage || result.url,
              imageConfig: result.imageConfig || prev.imageConfig,
            }));
          } else if (editorState.target === 'featuredCardImage') {
            setFeaturedForm((prev) => {
              if (!prev) return prev;
              const next: CollegeRecord = {
                ...prev,
                featuredCardImage: result.url,
                originalFeaturedCardImage:
                  result.originalUrl || prev.originalFeaturedCardImage || result.url,
                featuredCardImageConfig: result.imageConfig ||
                  prev.featuredCardImageConfig || { ...DEFAULT_IMAGE_CONFIG },
              };
              setPreviewCollege((curr) => (curr && curr._id === prev._id ? next : curr));
              return next;
            });
          } else if (editorState.target === 'featuredLogo') {
            setFeaturedForm((prev) => {
              if (!prev) return prev;
              const next: CollegeRecord = {
                ...prev,
                featuredLogo: result.url,
                originalLogo: result.originalUrl || prev.originalLogo || result.url,
                logoConfig: result.logoConfig || prev.logoConfig,
                showLogo: true,
              };
              setPreviewCollege((curr) => (curr && curr._id === prev._id ? next : curr));
              return next;
            });
          }
        }}
      />
    </AdminLayout>
  );
}
