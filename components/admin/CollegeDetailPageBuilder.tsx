'use client';
import { useState, useEffect } from 'react';
import axios from 'axios';
import {
  X,
  Save,
  ExternalLink,
  Eye,
  CheckCircle2,
  Plus,
  Trash2,
  HelpCircle,
  Building2,
  ClipboardCheck,
  MapPin,
  Image as ImageIcon,
  FileText,
} from 'lucide-react';
import {
  CollegeData,
  AdmissionStepData,
  FacilityData,
  FaqData,
  SectionVisibilityData,
  SectionHeadingsData,
} from '@/lib/collegeTypes';
import ImageEditorModal from '@/components/admin/ImageEditorModal';

interface CollegeDetailPageBuilderProps {
  college: CollegeData;
  isOpen: boolean;
  onClose: () => void;
  onSaved?: () => void;
}

export default function CollegeDetailPageBuilder({
  college,
  isOpen,
  onClose,
  onSaved,
}: CollegeDetailPageBuilderProps) {
  const [activeTab, setActiveTab] = useState<'visibility' | 'headings' | 'hero' | 'admission' | 'facilities' | 'faqs' | 'location'>('visibility');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [savedSuccess, setSavedSuccess] = useState(false);

  // Form State
  const [visibility, setVisibility] = useState<SectionVisibilityData>({
    hero: true,
    quickInfo: true,
    about: true,
    courses: true,
    admission: true,
    campus: true,
    gallery: true,
    brochures: true,
    location: true,
    faq: true,
    relatedColleges: true,
  });

  const [headings, setHeadings] = useState<SectionHeadingsData>({
    aboutTitle: 'About',
    coursesTitle: 'Courses & Programmes',
    coursesSubtitle: 'Explore available programmes, course duration and annual fees.',
    admissionTitle: 'Admission Process',
    admissionSubtitle: 'Understand the steps involved in applying to this institution.',
    campusTitle: 'Campus & Facilities',
    campusSubtitle: 'Explore the learning environment and facilities available at the institution.',
    galleryTitle: 'Campus Gallery',
    gallerySubtitle: 'Take a visual tour of the campus and academic spaces.',
    brochuresTitle: 'Brochures & Downloads',
    brochuresSubtitle: 'Official prospectus, admission guides, and fee structures.',
    locationTitle: 'Location & Contact',
    faqTitle: 'Frequently Asked Questions',
    relatedTitle: 'Explore Other Colleges',
  });

  const [initialCoursesCount, setInitialCoursesCount] = useState<number>(5);

  const [heroConfig, setHeroConfig] = useState({
    coverImage: '',
    showLogo: true,
    customBadgesText: '',
    showDescription: true,
    showEnquireCTA: true,
    showWhatsAppCTA: true,
    tagline: '',
  });
  const [heroEditorOpen, setHeroEditorOpen] = useState(false);

  const [admissionSteps, setAdmissionSteps] = useState<AdmissionStepData[]>([
    {
      stepNumber: 1,
      title: 'Check Eligibility',
      description: 'Review academic qualifications, required subject combinations, and minimum score criteria.',
      badge: 'Step 01',
    },
    {
      stepNumber: 2,
      title: 'Entrance Examination / Merit',
      description: 'Check applicable state/national entrance exam cutoff or qualifying board merit criteria.',
      badge: 'Step 02',
    },
    {
      stepNumber: 3,
      title: 'Application Submission',
      description: 'Submit your admission application along with academic marks and branch preferences.',
      badge: 'Step 03',
    },
    {
      stepNumber: 4,
      title: 'Document Verification',
      description: 'Submit original marks sheets, transfer certificate, and identity proofs for official validation.',
      badge: 'Step 04',
    },
    {
      stepNumber: 5,
      title: 'Admission Confirmation',
      description: 'Pay the initial booking / tuition fee instalment to reserve your seat and receive your admission letter.',
      badge: 'Step 05',
    },
  ]);

  const [facilities, setFacilities] = useState<FacilityData[]>([
    { name: 'Hostel', icon: 'BedDouble', description: 'Separate residential hostels with dining and security.', enabled: false, verified: false, displayOrder: 0 },
    { name: 'Library', icon: 'LibraryBig', description: 'Digital and physical academic book & journal collection.', enabled: false, verified: false, displayOrder: 1 },
    { name: 'Wi-Fi', icon: 'Wifi', description: 'Campus-wide wireless internet connectivity.', enabled: false, verified: false, displayOrder: 2 },
    { name: 'Laboratories', icon: 'FlaskConical', description: 'Practical labs meeting curriculum standards.', enabled: false, verified: false, displayOrder: 3 },
    { name: 'Computer Labs', icon: 'Monitor', description: 'Computing terminals with modern software suites.', enabled: false, verified: false, displayOrder: 4 },
    { name: 'Cafeteria', icon: 'Utensils', description: 'Hygienic campus dining and refreshments.', enabled: false, verified: false, displayOrder: 5 },
    { name: 'Transportation', icon: 'Bus', description: 'College bus fleet serving key transit routes.', enabled: false, verified: false, displayOrder: 6 },
    { name: 'Sports Facilities', icon: 'Trophy', description: 'Outdoor grounds and indoor sports courts.', enabled: false, verified: false, displayOrder: 7 },
    { name: 'Auditorium', icon: 'Presentation', description: 'Seminar and conference halls for academic events.', enabled: false, verified: false, displayOrder: 8 },
    { name: 'Medical Facilities', icon: 'HeartPulse', description: 'On-campus health clinic and first-aid support.', enabled: false, verified: false, displayOrder: 9 },
    { name: 'Parking', icon: 'Building2', description: 'Designated student and visitor parking area.', enabled: false, verified: false, displayOrder: 10 },
    { name: 'Security', icon: 'ShieldCheck', description: '24/7 campus security and CCTV monitoring.', enabled: false, verified: false, displayOrder: 11 },
    { name: 'Smart Classrooms', icon: 'Presentation', description: 'Audio-visual enabled lecture rooms.', enabled: false, verified: false, displayOrder: 12 },
    { name: 'Gymnasium', icon: 'Trophy', description: 'Equipped fitness centre for students.', enabled: false, verified: false, displayOrder: 13 },
    { name: 'Recreation Facilities', icon: 'Building2', description: 'Student common rooms and recreation spaces.', enabled: false, verified: false, displayOrder: 14 },
  ]);

  const [faqs, setFaqs] = useState<FaqData[]>([
    {
      question: `What undergraduate courses are available?`,
      answer: `The institution offers multiple undergraduate programmes across technical, management, allied health, and applied disciplines.`,
    },
    {
      question: `What is the eligibility requirement for admission?`,
      answer: `Applicants must typically possess a 10+2 / Higher Secondary (PUC) pass with required subjects from a recognized board.`,
    },
    {
      question: `What is the fee structure and mode of payment?`,
      answer: `Annual tuition fees, hostel fees, and booking advances are listed in the courses section. StudyAxis assists with payment breakdowns.`,
    },
  ]);

  const [locationDetails, setLocationDetails] = useState({
    fullAddress: '',
    city: '',
    state: '',
    pincode: '',
    landmarks: '',
    mapUrl: '',
  });

  const token = typeof window !== 'undefined' ? localStorage.getItem('token') : '';

  // Fetch college detail on modal open
  useEffect(() => {
    if (!isOpen || !college?._id) return;
    setLoading(true);

    axios
      .get(`/api/college-details/${college._id}`)
      .then(res => {
        const d = res.data;
        if (d) {
          if (d.sectionVisibility) {
            setVisibility(prev => ({ ...prev, ...d.sectionVisibility }));
          }
          if (d.sectionHeadings) {
            setHeadings(prev => ({ ...prev, ...d.sectionHeadings }));
          }
          if (typeof d.initialCoursesCount === 'number') {
            setInitialCoursesCount(Math.min(20, Math.max(1, Math.round(d.initialCoursesCount))));
          } else {
            setInitialCoursesCount(5);
          }
          if (d.heroConfig) {
            setHeroConfig({
              coverImage: d.heroConfig.coverImage || '',
              showLogo: d.heroConfig.showLogo !== false,
              customBadgesText: (d.heroConfig.customBadges || []).join(', '),
              showDescription: d.heroConfig.showDescription !== false,
              showEnquireCTA: d.heroConfig.showEnquireCTA !== false,
              showWhatsAppCTA: d.heroConfig.showWhatsAppCTA !== false,
              tagline: d.heroConfig.tagline || '',
            });
          }
          if (d.admissionSteps && d.admissionSteps.length > 0) {
            setAdmissionSteps(d.admissionSteps);
          }
          if (d.facilities && d.facilities.length > 0) {
            setFacilities(d.facilities);
          }
          if (d.faqs && d.faqs.length > 0) {
            setFaqs(d.faqs);
          }
          if (d.locationDetails) {
            setLocationDetails({
              fullAddress: d.locationDetails.fullAddress || '',
              city: d.locationDetails.city || '',
              state: d.locationDetails.state || '',
              pincode: d.locationDetails.pincode || '',
              landmarks: d.locationDetails.landmarks || '',
              mapUrl: d.locationDetails.mapUrl || '',
            });
          } else {
            // Default location from college
            setLocationDetails(prev => ({
              ...prev,
              city: college.city || '',
              state: college.state || '',
              fullAddress: college.address || [college.city, college.state].filter(Boolean).join(', '),
            }));
          }
        }
        setLoading(false);
      })
      .catch(() => {
        setLoading(false);
      });
  }, [isOpen, college]);

  if (!isOpen) return null;

  const handleSave = async () => {
    setSaving(true);
    try {
      const payload = {
        collegeName: college.name,
        sectionVisibility: visibility,
        sectionHeadings: headings,
        initialCoursesCount: Math.min(20, Math.max(1, Math.round(initialCoursesCount || 5))),
        heroConfig: {
          coverImage: heroConfig.coverImage,
          showLogo: heroConfig.showLogo,
          customBadges: heroConfig.customBadgesText
            .split(',')
            .map(s => s.trim())
            .filter(Boolean),
          showDescription: heroConfig.showDescription,
          showEnquireCTA: heroConfig.showEnquireCTA,
          showWhatsAppCTA: heroConfig.showWhatsAppCTA,
          tagline: heroConfig.tagline,
        },
        admissionSteps,
        facilities,
        faqs,
        locationDetails,
      };

      await axios.put(`/api/college-details/${college._id}`, payload, {
        headers: { Authorization: `Bearer ${token}` },
      });

      setSavedSuccess(true);
      setTimeout(() => setSavedSuccess(false), 3000);
      if (onSaved) onSaved();
    } catch (err: unknown) {
      const msg = axios.isAxiosError(err) ? err.response?.data?.error : 'Failed to save page settings';
      alert(msg || 'Failed to save page settings');
    } finally {
      setSaving(false);
    }
  };

  const previewUrl = `/college/${college.slug || college._id}`;

  return (
    <div
      role="dialog"
      aria-modal="true"
      className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-3 sm:p-6"
    >
      <div className="bg-white rounded-3xl max-w-4xl w-full h-[90vh] flex flex-col shadow-2xl border border-slate-200 overflow-hidden">
        
        {/* Top Header Bar */}
        <div className="bg-slate-900 text-white p-5 flex items-center justify-between shrink-0">
          <div>
            <div className="flex items-center gap-2">
              <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-300 uppercase tracking-wider">
                Detail Page Control Center
              </span>
              <a
                href={previewUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="text-xs text-emerald-400 hover:text-emerald-300 flex items-center gap-1 font-semibold hover:underline"
              >
                <span>Live Preview</span>
                <ExternalLink size={12} />
              </a>
            </div>
            <h2 className="text-base sm:text-lg font-extrabold text-white mt-1 line-clamp-1">
              {college.name}
            </h2>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={handleSave}
              disabled={saving}
              className="flex items-center gap-1.5 bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold py-2 px-4 rounded-xl shadow transition cursor-pointer disabled:opacity-50"
            >
              <Save size={14} />
              <span>{saving ? 'Saving...' : 'Save Settings'}</span>
            </button>
            <button
              onClick={onClose}
              className="p-2 text-slate-400 hover:text-white hover:bg-slate-800 rounded-full transition cursor-pointer"
            >
              <X size={20} />
            </button>
          </div>
        </div>

        {savedSuccess && (
          <div className="bg-emerald-50 border-b border-emerald-200 px-4 py-2.5 text-xs text-emerald-800 font-bold flex items-center gap-2 shrink-0">
            <CheckCircle2 size={16} className="text-emerald-600" />
            <span>College detail page configuration successfully saved and updated!</span>
          </div>
        )}

        {/* Tab Navigation */}
        <div className="bg-slate-50 border-b border-slate-200 px-4 flex items-center gap-2 overflow-x-auto no-scrollbar shrink-0 text-xs font-bold">
          <button
            onClick={() => setActiveTab('visibility')}
            className={`py-3 px-3 border-b-2 transition cursor-pointer whitespace-nowrap flex items-center gap-1.5 ${
              activeTab === 'visibility'
                ? 'border-emerald-600 text-emerald-700 bg-white'
                : 'border-transparent text-slate-600 hover:text-slate-900'
            }`}
          >
            <Eye size={14} />
            <span>Section Visibility</span>
          </button>

          <button
            onClick={() => setActiveTab('headings')}
            className={`py-3 px-3 border-b-2 transition cursor-pointer whitespace-nowrap flex items-center gap-1.5 ${
              activeTab === 'headings'
                ? 'border-emerald-600 text-emerald-700 bg-white'
                : 'border-transparent text-slate-600 hover:text-slate-900'
            }`}
          >
            <FileText size={14} />
            <span>Section Titles</span>
          </button>

          <button
            onClick={() => setActiveTab('hero')}
            className={`py-3 px-3 border-b-2 transition cursor-pointer whitespace-nowrap flex items-center gap-1.5 ${
              activeTab === 'hero'
                ? 'border-emerald-600 text-emerald-700 bg-white'
                : 'border-transparent text-slate-600 hover:text-slate-900'
            }`}
          >
            <ImageIcon size={14} />
            <span>Hero & Identity</span>
          </button>

          <button
            onClick={() => setActiveTab('admission')}
            className={`py-3 px-3 border-b-2 transition cursor-pointer whitespace-nowrap flex items-center gap-1.5 ${
              activeTab === 'admission'
                ? 'border-emerald-600 text-emerald-700 bg-white'
                : 'border-transparent text-slate-600 hover:text-slate-900'
            }`}
          >
            <ClipboardCheck size={14} />
            <span>Admission Steps ({admissionSteps.length})</span>
          </button>

          <button
            onClick={() => setActiveTab('facilities')}
            className={`py-3 px-3 border-b-2 transition cursor-pointer whitespace-nowrap flex items-center gap-1.5 ${
              activeTab === 'facilities'
                ? 'border-emerald-600 text-emerald-700 bg-white'
                : 'border-transparent text-slate-600 hover:text-slate-900'
            }`}
          >
            <Building2 size={14} />
            <span>Facilities ({facilities.filter(f => f.enabled).length}/{facilities.length})</span>
          </button>

          <button
            onClick={() => setActiveTab('faqs')}
            className={`py-3 px-3 border-b-2 transition cursor-pointer whitespace-nowrap flex items-center gap-1.5 ${
              activeTab === 'faqs'
                ? 'border-emerald-600 text-emerald-700 bg-white'
                : 'border-transparent text-slate-600 hover:text-slate-900'
            }`}
          >
            <HelpCircle size={14} />
            <span>FAQs ({faqs.length})</span>
          </button>

          <button
            onClick={() => setActiveTab('location')}
            className={`py-3 px-3 border-b-2 transition cursor-pointer whitespace-nowrap flex items-center gap-1.5 ${
              activeTab === 'location'
                ? 'border-emerald-600 text-emerald-700 bg-white'
                : 'border-transparent text-slate-600 hover:text-slate-900'
            }`}
          >
            <MapPin size={14} />
            <span>Location & Map</span>
          </button>
        </div>

        {/* Tab Body Content */}
        <div className="flex-1 p-6 overflow-y-auto space-y-6">
          {loading ? (
            <div className="text-center py-20 text-slate-400">Loading page configuration...</div>
          ) : (
            <>
              {/* TAB 1: SECTION VISIBILITY */}
              {activeTab === 'visibility' && (
                <div className="space-y-4">
                  <div>
                    <h3 className="text-sm font-extrabold text-slate-900">
                      College Detail Page Section Visibility
                    </h3>
                    <p className="text-xs text-slate-500 mt-0.5">
                      Toggle which sections appear on the public college detail page for {college.name}.
                    </p>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
                    {[
                      { key: 'hero', label: '01. College Hero', desc: 'Cover photo, logo, verified badge, description & CTAs' },
                      { key: 'quickInfo', label: '02. Quick Information Bar', desc: 'Location, type, programmes count & status strip' },
                      { key: 'courses', label: '03. Courses & Programmes', desc: 'Line-by-line courses list, UG/PG/Diploma filters & fees' },
                      { key: 'about', label: '04. About the College', desc: 'Institutional profile description & factual highlights' },
                      { key: 'admission', label: '05. Admission Process', desc: 'Step-by-step roadmap & application guidance' },
                      { key: 'campus', label: '06. Campus & Facilities', desc: 'Library, labs, hostels, sports & campus amenities' },
                      { key: 'gallery', label: '07. Campus Gallery', desc: 'Visual tour photographs and fullscreen lightbox' },
                      { key: 'brochures', label: '08. Brochures & Downloads', desc: 'Prospectus, fee charts & downloadable documents' },
                      { key: 'location', label: '09. Location & Contact', desc: 'Campus postal address, landmarks & Google Map embed' },
                      { key: 'faq', label: '10. College-Specific FAQs', desc: 'Interactive expandable frequently asked questions' },
                      { key: 'relatedColleges', label: '11. Related Colleges', desc: 'Similar accredited institutions in the region' },
                    ].map(item => (
                      <label
                        key={item.key}
                        className="flex items-start gap-3 p-4 rounded-2xl border border-slate-200 hover:border-emerald-300 hover:bg-slate-50 transition cursor-pointer"
                      >
                        <input
                          type="checkbox"
                          checked={visibility[item.key] !== false}
                          onChange={e =>
                            setVisibility({
                              ...visibility,
                              [item.key]: e.target.checked,
                            })
                          }
                          className="w-4 h-4 text-emerald-600 rounded border-slate-300 mt-1 focus:ring-emerald-500"
                        />
                        <div className="min-w-0 flex-1">
                          <span className="text-xs font-bold text-slate-900 block">
                            {item.label}
                          </span>
                          <span className="text-[11px] text-slate-500 block mt-0.5">
                            {item.desc}
                          </span>
                        </div>
                      </label>
                    ))}
                  </div>
                </div>
              )}

              {/* TAB 2: SECTION HEADINGS & TITLES */}
              {activeTab === 'headings' && (
                <div className="space-y-4">
                  <div>
                    <h3 className="text-sm font-extrabold text-slate-900">
                      Customize Section Headings & Subtitles
                    </h3>
                    <p className="text-xs text-slate-500 mt-0.5">
                      Tailor headings specifically for this college.
                    </p>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">About Section Title</label>
                      <input
                        type="text"
                        value={headings.aboutTitle}
                        onChange={e => setHeadings({ ...headings, aboutTitle: e.target.value })}
                        className="w-full text-xs p-2.5 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">Courses Section Title</label>
                      <input
                        type="text"
                        value={headings.coursesTitle}
                        onChange={e => setHeadings({ ...headings, coursesTitle: e.target.value })}
                        className="w-full text-xs p-2.5 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
                      />
                    </div>

                    <div className="sm:col-span-2">
                      <label className="block text-xs font-bold text-slate-700 mb-1">Courses Subtitle</label>
                      <input
                        type="text"
                        value={headings.coursesSubtitle}
                        onChange={e => setHeadings({ ...headings, coursesSubtitle: e.target.value })}
                        className="w-full text-xs p-2.5 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
                      />
                    </div>

                    <div className="sm:col-span-2">
                      <label
                        htmlFor="initial-courses-count"
                        className="block text-xs font-bold text-slate-700 mb-1"
                      >
                        Course Viewport Rows (default 5; custom 1–20)
                      </label>
                      <input
                        type="number"
                        id="initial-courses-count"
                        min={1}
                        max={20}
                        value={initialCoursesCount}
                        onChange={e => setInitialCoursesCount(Math.min(20, Math.max(1, Number(e.target.value) || 5)))}
                        className="w-full sm:w-56 text-xs p-2.5 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">Admission Section Title</label>
                      <input
                        type="text"
                        value={headings.admissionTitle}
                        onChange={e => setHeadings({ ...headings, admissionTitle: e.target.value })}
                        className="w-full text-xs p-2.5 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">Campus Section Title</label>
                      <input
                        type="text"
                        value={headings.campusTitle}
                        onChange={e => setHeadings({ ...headings, campusTitle: e.target.value })}
                        className="w-full text-xs p-2.5 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">Gallery Section Title</label>
                      <input
                        type="text"
                        value={headings.galleryTitle}
                        onChange={e => setHeadings({ ...headings, galleryTitle: e.target.value })}
                        className="w-full text-xs p-2.5 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">Brochures Section Title</label>
                      <input
                        type="text"
                        value={headings.brochuresTitle}
                        onChange={e => setHeadings({ ...headings, brochuresTitle: e.target.value })}
                        className="w-full text-xs p-2.5 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">Location Section Title</label>
                      <input
                        type="text"
                        value={headings.locationTitle}
                        onChange={e => setHeadings({ ...headings, locationTitle: e.target.value })}
                        className="w-full text-xs p-2.5 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">FAQ Section Title</label>
                      <input
                        type="text"
                        value={headings.faqTitle}
                        onChange={e => setHeadings({ ...headings, faqTitle: e.target.value })}
                        className="w-full text-xs p-2.5 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
                      />
                    </div>
                  </div>
                </div>
              )}

              {/* TAB 3: HERO & IDENTITY */}
              {activeTab === 'hero' && (
                <div className="space-y-4">
                  <div>
                    <h3 className="text-sm font-extrabold text-slate-900">
                      Hero Banner & Identity Settings
                    </h3>
                    <p className="text-xs text-slate-500 mt-0.5">
                      Configure cover photograph, badges, and button visibility.
                    </p>
                  </div>

                  <div className="space-y-4 pt-2">
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">
                        Custom Cover Image URL (Overrides default campus image)
                      </label>
                      <div className="flex gap-2">
                        <input
                          type="text"
                          placeholder="https://... or /images/..."
                          value={heroConfig.coverImage}
                          onChange={e => setHeroConfig({ ...heroConfig, coverImage: e.target.value })}
                          className="flex-1 text-xs p-2.5 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
                        />
                        <button
                          type="button"
                          onClick={() => setHeroEditorOpen(true)}
                          className="px-3 py-2 rounded-xl bg-[#10284B] text-white text-xs font-bold hover:bg-[#0B1D38] transition cursor-pointer shrink-0"
                        >
                          Edit & Crop (16:9)
                        </button>
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">
                        Custom Badges (Comma-separated, e.g. NAAC A+, NIRF Ranked, Autonomous)
                      </label>
                      <input
                        type="text"
                        placeholder="NAAC A+, Deemed University, Autonomous"
                        value={heroConfig.customBadgesText}
                        onChange={e => setHeroConfig({ ...heroConfig, customBadgesText: e.target.value })}
                        className="w-full text-xs p-2.5 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
                      />
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
                      <label className="flex items-center gap-2.5 p-3 rounded-xl border border-slate-200 bg-slate-50 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={heroConfig.showLogo}
                          onChange={e => setHeroConfig({ ...heroConfig, showLogo: e.target.checked })}
                          className="w-4 h-4 text-emerald-600 rounded border-slate-300"
                        />
                        <span className="text-xs font-bold text-slate-800">Display College Logo in Hero</span>
                      </label>

                      <label className="flex items-center gap-2.5 p-3 rounded-xl border border-slate-200 bg-slate-50 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={heroConfig.showDescription}
                          onChange={e => setHeroConfig({ ...heroConfig, showDescription: e.target.checked })}
                          className="w-4 h-4 text-emerald-600 rounded border-slate-300"
                        />
                        <span className="text-xs font-bold text-slate-800">Display Short Description in Hero</span>
                      </label>

                      <label className="flex items-center gap-2.5 p-3 rounded-xl border border-slate-200 bg-slate-50 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={heroConfig.showEnquireCTA}
                          onChange={e => setHeroConfig({ ...heroConfig, showEnquireCTA: e.target.checked })}
                          className="w-4 h-4 text-emerald-600 rounded border-slate-300"
                        />
                        <span className="text-xs font-bold text-slate-800">Display &quot;Enquire Now&quot; CTA Button</span>
                      </label>

                      <label className="flex items-center gap-2.5 p-3 rounded-xl border border-slate-200 bg-slate-50 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={heroConfig.showWhatsAppCTA}
                          onChange={e => setHeroConfig({ ...heroConfig, showWhatsAppCTA: e.target.checked })}
                          className="w-4 h-4 text-emerald-600 rounded border-slate-300"
                        />
                        <span className="text-xs font-bold text-slate-800">Display &quot;Chat on WhatsApp&quot; CTA</span>
                      </label>
                    </div>
                  </div>
                </div>
              )}

              {/* TAB 4: ADMISSION STEPS */}
              {activeTab === 'admission' && (
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <h3 className="text-sm font-extrabold text-slate-900">
                        Admission Roadmap Steps
                      </h3>
                      <p className="text-xs text-slate-500 mt-0.5">
                        Define the step-by-step admission application procedure.
                      </p>
                    </div>

                    <button
                      onClick={() =>
                        setAdmissionSteps([
                          ...admissionSteps,
                          {
                            stepNumber: admissionSteps.length + 1,
                            title: 'New Step',
                            description: 'Step instructions...',
                            badge: `Step 0${admissionSteps.length + 1}`,
                          },
                        ])
                      }
                      className="flex items-center gap-1 bg-emerald-600 text-white text-xs font-bold py-1.5 px-3 rounded-xl hover:bg-emerald-700 transition cursor-pointer"
                    >
                      <Plus size={14} /> Add Step
                    </button>
                  </div>

                  <div className="space-y-3 pt-2">
                    {admissionSteps.map((step, idx) => (
                      <div
                        key={idx}
                        className="bg-slate-50 p-4 rounded-2xl border border-slate-200 space-y-2 relative"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-xs font-extrabold text-emerald-700">
                            Step #{idx + 1}
                          </span>
                          <button
                            onClick={() =>
                              setAdmissionSteps(admissionSteps.filter((_, i) => i !== idx))
                            }
                            className="text-red-500 hover:text-red-700 p-1 cursor-pointer"
                            title="Delete step"
                          >
                            <Trash2 size={14} />
                          </button>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                          <input
                            type="text"
                            placeholder="Step Title"
                            value={step.title}
                            onChange={e => {
                              const updated = [...admissionSteps];
                              updated[idx].title = e.target.value;
                              setAdmissionSteps(updated);
                            }}
                            className="text-xs p-2 rounded-lg border border-slate-200 bg-white"
                          />
                          <input
                            type="text"
                            placeholder="Badge (e.g. Step 01)"
                            value={step.badge}
                            onChange={e => {
                              const updated = [...admissionSteps];
                              updated[idx].badge = e.target.value;
                              setAdmissionSteps(updated);
                            }}
                            className="text-xs p-2 rounded-lg border border-slate-200 bg-white"
                          />
                        </div>

                        <textarea
                          rows={2}
                          placeholder="Step Description"
                          value={step.description}
                          onChange={e => {
                            const updated = [...admissionSteps];
                            updated[idx].description = e.target.value;
                            setAdmissionSteps(updated);
                          }}
                          className="w-full text-xs p-2 rounded-lg border border-slate-200 bg-white"
                        />
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* TAB 5: FACILITIES */}
              {activeTab === 'facilities' && (
                <div className="space-y-4">
                  <div className="flex items-center justify-between gap-3 flex-wrap">
                    <div>
                      <h3 className="text-sm font-extrabold text-slate-900">
                        Campus Facilities & Amenities
                      </h3>
                      <p className="text-xs text-slate-500 mt-0.5">
                        Unchecked facilities stay hidden on the public page. Confirm only verified amenities for {college.name}.
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={() =>
                        setFacilities([
                          ...facilities,
                          {
                            name: 'Custom Facility',
                            icon: 'Building2',
                            description: 'Description of the amenity...',
                            enabled: false,
                            verified: false,
                            displayOrder: facilities.length,
                          },
                        ])
                      }
                      className="flex items-center gap-1 bg-emerald-600 text-white text-xs font-bold py-1.5 px-3 rounded-xl hover:bg-emerald-700 transition cursor-pointer"
                    >
                      <Plus size={14} /> Add Custom Facility
                    </button>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
                    {facilities.map((f, idx) => (
                      <div
                        key={idx}
                        className={`p-3.5 rounded-2xl border transition space-y-2 ${
                          f.enabled
                            ? 'bg-emerald-50/40 border-emerald-200'
                            : 'bg-slate-50 border-slate-200 opacity-75'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <label className="flex items-center gap-2 cursor-pointer">
                            <input
                              type="checkbox"
                              checked={Boolean(f.enabled)}
                              onChange={e => {
                                const updated = [...facilities];
                                updated[idx] = { ...updated[idx], enabled: e.target.checked, verified: e.target.checked };
                                setFacilities(updated);
                              }}
                              className="w-4 h-4 text-emerald-600 rounded border-slate-300"
                            />
                            <span className="text-[11px] font-bold text-slate-600">
                              {f.enabled ? 'Published' : 'Hidden'}
                            </span>
                          </label>

                          <div className="flex items-center gap-1">
                            <button
                              type="button"
                              disabled={idx === 0}
                              onClick={() => {
                                const updated = [...facilities];
                                [updated[idx - 1], updated[idx]] = [updated[idx], updated[idx - 1]];
                                setFacilities(updated.map((item, i) => ({ ...item, displayOrder: i })));
                              }}
                              className="p-1 text-slate-500 hover:text-slate-800 disabled:opacity-30 cursor-pointer text-xs font-bold"
                              title="Move up"
                            >
                              ↑
                            </button>
                            <button
                              type="button"
                              disabled={idx === facilities.length - 1}
                              onClick={() => {
                                const updated = [...facilities];
                                [updated[idx + 1], updated[idx]] = [updated[idx], updated[idx + 1]];
                                setFacilities(updated.map((item, i) => ({ ...item, displayOrder: i })));
                              }}
                              className="p-1 text-slate-500 hover:text-slate-800 disabled:opacity-30 cursor-pointer text-xs font-bold"
                              title="Move down"
                            >
                              ↓
                            </button>
                            <button
                              type="button"
                              onClick={() => setFacilities(facilities.filter((_, i) => i !== idx))}
                              className="text-red-400 hover:text-red-600 p-1 cursor-pointer"
                              title="Remove"
                            >
                              <Trash2 size={13} />
                            </button>
                          </div>
                        </div>

                        <div className="grid grid-cols-2 gap-2">
                          <input
                            type="text"
                            value={f.name}
                            onChange={e => {
                              const updated = [...facilities];
                              updated[idx] = { ...updated[idx], name: e.target.value };
                              setFacilities(updated);
                            }}
                            placeholder="Facility Name"
                            className="w-full text-xs font-bold p-1.5 rounded-lg border border-slate-200 bg-white"
                          />
                          <select
                            value={f.icon || 'Building2'}
                            onChange={e => {
                              const updated = [...facilities];
                              updated[idx] = { ...updated[idx], icon: e.target.value };
                              setFacilities(updated);
                            }}
                            className="w-full text-xs p-1.5 rounded-lg border border-slate-200 bg-white"
                          >
                            <option value="BedDouble">Hostel</option>
                            <option value="LibraryBig">Library</option>
                            <option value="Wifi">Wi-Fi</option>
                            <option value="FlaskConical">Labs</option>
                            <option value="Monitor">Computer Lab</option>
                            <option value="Utensils">Cafeteria</option>
                            <option value="Bus">Transport</option>
                            <option value="Trophy">Sports / Gym</option>
                            <option value="Presentation">Auditorium / Class</option>
                            <option value="HeartPulse">Medical</option>
                            <option value="ShieldCheck">Security</option>
                            <option value="Building2">Building</option>
                          </select>
                        </div>

                        <input
                          type="text"
                          value={f.description || ''}
                          onChange={e => {
                            const updated = [...facilities];
                            updated[idx] = { ...updated[idx], description: e.target.value };
                            setFacilities(updated);
                          }}
                          placeholder="Description"
                          className="w-full text-xs p-1.5 rounded-lg border border-slate-200 bg-white"
                        />

                        <input
                          type="text"
                          value={f.image || ''}
                          onChange={e => {
                            const updated = [...facilities];
                            updated[idx] = { ...updated[idx], image: e.target.value };
                            setFacilities(updated);
                          }}
                          placeholder="Optional Facility Photo URL (https://...)"
                          className="w-full text-[11px] p-1.5 rounded-lg border border-slate-200 bg-white"
                        />
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* TAB 6: FAQS */}
              {activeTab === 'faqs' && (
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <h3 className="text-sm font-extrabold text-slate-900">
                        Frequently Asked Questions
                      </h3>
                      <p className="text-xs text-slate-500 mt-0.5">
                        College-specific FAQs for prospective students.
                      </p>
                    </div>

                    <button
                      onClick={() =>
                        setFaqs([
                          ...faqs,
                          { question: 'New Question?', answer: 'Detailed answer...' },
                        ])
                      }
                      className="flex items-center gap-1 bg-emerald-600 text-white text-xs font-bold py-1.5 px-3 rounded-xl hover:bg-emerald-700 transition cursor-pointer"
                    >
                      <Plus size={14} /> Add FAQ
                    </button>
                  </div>

                  <div className="space-y-3 pt-2">
                    {faqs.map((faq, idx) => (
                      <div
                        key={idx}
                        className="bg-slate-50 p-4 rounded-2xl border border-slate-200 space-y-2 relative"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-xs font-extrabold text-emerald-700">
                            FAQ #{idx + 1}
                          </span>
                          <button
                            onClick={() => setFaqs(faqs.filter((_, i) => i !== idx))}
                            className="text-red-500 hover:text-red-700 p-1 cursor-pointer"
                            title="Delete FAQ"
                          >
                            <Trash2 size={14} />
                          </button>
                        </div>

                        <input
                          type="text"
                          placeholder="Question"
                          value={faq.question}
                          onChange={e => {
                            const updated = [...faqs];
                            updated[idx].question = e.target.value;
                            setFaqs(updated);
                          }}
                          className="w-full text-xs font-bold p-2 rounded-lg border border-slate-200 bg-white"
                        />

                        <textarea
                          rows={2}
                          placeholder="Answer"
                          value={faq.answer}
                          onChange={e => {
                            const updated = [...faqs];
                            updated[idx].answer = e.target.value;
                            setFaqs(updated);
                          }}
                          className="w-full text-xs p-2 rounded-lg border border-slate-200 bg-white"
                        />
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* TAB 7: LOCATION & MAP */}
              {activeTab === 'location' && (
                <div className="space-y-4">
                  <div>
                    <h3 className="text-sm font-extrabold text-slate-900">
                      Location & Map Embed
                    </h3>
                    <p className="text-xs text-slate-500 mt-0.5">
                      Campus physical address and Google Maps coordinates.
                    </p>
                  </div>

                  <div className="space-y-3 pt-2">
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">Full Postal Address</label>
                      <input
                        type="text"
                        placeholder="Campus Road, Deralakatte, Mangalore"
                        value={locationDetails.fullAddress}
                        onChange={e => setLocationDetails({ ...locationDetails, fullAddress: e.target.value })}
                        className="w-full text-xs p-2.5 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
                      />
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                      <div>
                        <label className="block text-xs font-bold text-slate-700 mb-1">City</label>
                        <input
                          type="text"
                          placeholder="Mangalore"
                          value={locationDetails.city}
                          onChange={e => setLocationDetails({ ...locationDetails, city: e.target.value })}
                          className="w-full text-xs p-2.5 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-bold text-slate-700 mb-1">State</label>
                        <input
                          type="text"
                          placeholder="Karnataka"
                          value={locationDetails.state}
                          onChange={e => setLocationDetails({ ...locationDetails, state: e.target.value })}
                          className="w-full text-xs p-2.5 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-bold text-slate-700 mb-1">PIN Code</label>
                        <input
                          type="text"
                          placeholder="575018"
                          value={locationDetails.pincode}
                          onChange={e => setLocationDetails({ ...locationDetails, pincode: e.target.value })}
                          className="w-full text-xs p-2.5 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">
                        Google Map Embed URL (Optional custom iframe URL)
                      </label>
                      <input
                        type="text"
                        placeholder="https://maps.google.com/maps?q=..."
                        value={locationDetails.mapUrl}
                        onChange={e => setLocationDetails({ ...locationDetails, mapUrl: e.target.value })}
                        className="w-full text-xs p-2.5 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
                      />
                    </div>
                  </div>
                </div>
              )}
            </>
          )}
        </div>

        {/* Modal Footer */}
        <div className="bg-slate-50 border-t border-slate-200 p-4 px-6 flex items-center justify-between shrink-0">
          <a
            href={previewUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="text-xs font-bold text-emerald-700 hover:text-emerald-800 flex items-center gap-1"
          >
            <ExternalLink size={13} />
            <span>Open {college.name} public page</span>
          </a>

          <div className="flex items-center gap-2">
            <button
              onClick={onClose}
              className="px-4 py-2 text-xs font-bold text-slate-600 hover:bg-slate-200 rounded-xl transition cursor-pointer"
            >
              Close
            </button>
            <button
              onClick={handleSave}
              disabled={saving}
              className="flex items-center gap-1.5 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold py-2 px-5 rounded-xl shadow transition cursor-pointer disabled:opacity-50"
            >
              <Save size={14} />
              <span>{saving ? 'Saving...' : 'Save Changes'}</span>
            </button>
          </div>
        </div>

      </div>

      <ImageEditorModal
        isOpen={heroEditorOpen}
        mode="photo"
        title="Edit Hero Cover Photograph"
        collegeId={college._id}
        initialUrl={heroConfig.coverImage || college.image || ''}
        initialImageConfig={college.imageConfig}
        onClose={() => setHeroEditorOpen(false)}
        onSave={(result) => {
          setHeroConfig((prev) => ({ ...prev, coverImage: result.url }));
        }}
      />
    </div>
  );
}
