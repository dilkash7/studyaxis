'use client';
import { useEffect, useMemo, useState } from 'react';
import axios from 'axios';
import AdminLayout from '@/components/admin/AdminLayout';
import Modal from '@/components/ui/Modal';
import ConfirmDialog from '@/components/ui/ConfirmDialog';
import FileUploader from '@/components/ui/FileUploader';
import { Plus, Pencil, Trash2, Eye, EyeOff, RotateCcw, Calculator } from 'lucide-react';
import {
  calculateCourseFeeSummary,
  formatINR,
  getYearLabel,
  parseDurationYears,
} from '@/lib/feeCalculator';
import { CollegeData, CourseData, FeeData, YearFeeItem } from '@/lib/collegeTypes';

interface AdminCustomComp {
  name: string;
  amount: string;
  visible: boolean;
}

interface AdminYearRow {
  label: string;
  amount: string;
  tuitionFee: string;
  admissionFee: string;
  otherCharges: string;
  customComponents: AdminCustomComp[];
}

interface AdminCampus {
  _id: string;
  name: string;
  city?: string;
  collegeId?: string | { _id?: string };
}

interface AdminCategory {
  _id: string;
  name: string;
}

interface FeeSourceForm {
  sourceType: 'official' | 'admin' | 'student' | 'third-party';
  sourceUrl: string;
  uploadedBy: string;
  verified: boolean;
}

interface AdminFeeRecord extends Omit<FeeData, 'manualTotalOverride'> {
  _id: string;
  manualTotalOverride?: number | string;
  source?: FeeSourceForm;
}

interface AdminFeeForm {
  collegeId: string;
  collegeName: string;
  courseId: string;
  courseName: string;
  campusId: string;
  campusName: string;
  admissionCategoryName: string;
  categoryShortCode: string;
  academicYear: string;
  durationYears: number;
  bookingApplicable: boolean;
  bookingAmount: string;
  bookingType: 'included' | 'additional';
  bookingNotes: string;
  totalFee: string;
  isTotalOverridden: boolean;
  manualTotalOverride: string;
  eligibility: string;
  extraInfo: string;
  loanAvailable: boolean;
  loanDetails: string;
  scholarshipAvailable: boolean;
  scholarshipPercentage: string;
  scholarshipDetails: string;
  scholarshipEligibility: string;
  hostelFee: string;
  transportFee: string;
  examFee: string;
  uniformFee: string;
  cautionDeposit: string;
  applicationFee: string;
  developmentFee: string;
  libraryFee: string;
  feeStructureImage: string;
  feeStructurePdf: string;
  yearWiseFees: AdminYearRow[];
  source: FeeSourceForm;
  [key: string]: unknown;
}

const makeEmptyYearRow = (yr: number): AdminYearRow => ({
  label: getYearLabel(yr),
  amount: '',
  tuitionFee: '',
  admissionFee: '',
  otherCharges: '',
  customComponents: [],
});

const syncYearRows = (existing: YearFeeItem[] | AdminYearRow[], targetYears: number): AdminYearRow[] => {
  const count = Math.max(0, Math.min(12, targetYears));
  const next: AdminYearRow[] = [];
  for (let i = 0; i < count; i++) {
    const prev = existing?.[i];
    if (prev) {
      const hasStructured =
        prev.tuitionFee !== undefined ||
        prev.admissionFee !== undefined ||
        prev.otherCharges !== undefined ||
        (Array.isArray(prev.customComponents) && prev.customComponents.length > 0);
      next.push({
        label: prev.label || getYearLabel(i + 1),
        amount: prev.amount ?? '',
        tuitionFee: hasStructured ? String(prev.tuitionFee ?? '') : String(prev.amount ?? ''),
        admissionFee: String(prev.admissionFee ?? ''),
        otherCharges: String(prev.otherCharges ?? ''),
        customComponents: Array.isArray(prev.customComponents)
          ? prev.customComponents.map(c => ({
              name: c.name || '',
              amount: String(c.amount ?? ''),
              visible: c.visible !== false,
            }))
          : [],
      });
    } else {
      next.push(makeEmptyYearRow(i + 1));
    }
  }
  return next;
};

const empty: AdminFeeForm = {
  collegeId: '',
  collegeName: '',
  courseId: '',
  courseName: '',
  campusId: '',
  campusName: '',
  admissionCategoryName: '',
  categoryShortCode: '',
  academicYear: '',
  durationYears: 0,
  bookingApplicable: false,
  bookingAmount: '',
  bookingType: 'included',
  bookingNotes: '',
  totalFee: '',
  isTotalOverridden: false,
  manualTotalOverride: '',
  eligibility: '',
  extraInfo: '',
  loanAvailable: false,
  loanDetails: '',
  scholarshipAvailable: false,
  scholarshipPercentage: '',
  scholarshipDetails: '',
  scholarshipEligibility: '',
  hostelFee: '',
  transportFee: '',
  examFee: '',
  uniformFee: '',
  cautionDeposit: '',
  applicationFee: '',
  developmentFee: '',
  libraryFee: '',
  feeStructureImage: '',
  feeStructurePdf: '',
  yearWiseFees: [],
  source: { sourceType: 'admin', sourceUrl: '', uploadedBy: '', verified: false },
};

export default function FeesPage() {
  const [feesList, setFeesList] = useState<AdminFeeRecord[]>([]);
  const [colleges, setColleges] = useState<CollegeData[]>([]);
  const [courses, setCourses] = useState<CourseData[]>([]);
  const [campuses, setCampuses] = useState<AdminCampus[]>([]);
  const [categories, setCategories] = useState<AdminCategory[]>([]);
  const [filteredCourses, setFilteredCourses] = useState<CourseData[]>([]);
  const [filteredCampuses, setFilteredCampuses] = useState<AdminCampus[]>([]);
  const [modal, setModal] = useState(false);
  const [form, setForm] = useState<AdminFeeForm>(empty);
  const [editId, setEditId] = useState('');
  const [deleteId, setDeleteId] = useState('');
  const [showExtra, setShowExtra] = useState(false);
  const [customDurationMode, setCustomDurationMode] = useState(false);
  const [saving, setSaving] = useState(false);
  const token = typeof window !== 'undefined' ? localStorage.getItem('token') : '';
  const headers = { Authorization: `Bearer ${token}` };

  const fetchAll = async () => {
    const [f, cl, co, camp, cat] = await Promise.all([
      axios.get('/api/fees'),
      axios.get('/api/colleges'),
      axios.get('/api/courses'),
      axios.get('/api/campuses').then(r => r.data.data || []).catch(() => []),
      axios.get('/api/categories').then(r => r.data.data || r.data || []).catch(() => []),
    ]);
    setFeesList(f.data);
    setColleges(cl.data);
    setCourses(co.data);
    setCampuses(camp);
    setCategories(cat);
  };

  useEffect(() => {
    fetchAll();
  }, []);

  const selectedCourse = useMemo(
    () => courses.find(c => c._id === form.courseId) || null,
    [courses, form.courseId]
  );

  // Real-time Admin Fee Preview powered by shared calculateCourseFeeSummary
  const liveSummary = useMemo(
    () => calculateCourseFeeSummary(form as unknown as Partial<FeeData>, selectedCourse),
    [form, selectedCourse]
  );
  const liveDurationLabel =
    liveSummary.durationYears > 0
      ? ` (${liveSummary.durationYears} ${liveSummary.durationYears === 1 ? 'Year' : 'Years'})`
      : '';

  const handleCollegeChange = (collegeId: string) => {
    const col = colleges.find(c => c._id === collegeId);
    const fc = courses.filter(c => c.collegeId === collegeId);
    const fcamp = campuses.filter(
      c => c.collegeId === collegeId || (typeof c.collegeId === 'object' && c.collegeId?._id === collegeId)
    );
    setFilteredCourses(fc);
    setFilteredCampuses(fcamp);
    setForm({
      ...form,
      collegeId,
      collegeName: col?.name || '',
      courseId: '',
      courseName: '',
      campusId: '',
      campusName: '',
    });
  };

  const handleCourseChange = (courseId: string) => {
    const co = courses.find(c => c._id === courseId);
    const years = parseDurationYears(co?.duration, null, null);
    setCustomDurationMode(years > 6);
    setForm({
      ...form,
      courseId,
      courseName: co?.name || '',
      durationYears: years,
      yearWiseFees: syncYearRows(form.yearWiseFees, years),
    });
  };

  const handleDurationChange = (years: number) => {
    const clamped = years > 0 ? Math.max(1, Math.min(12, Math.floor(years))) : 0;
    setForm({
      ...form,
      durationYears: clamped,
      yearWiseFees: syncYearRows(form.yearWiseFees, clamped),
    });
  };

  const updateYearField = (
    idx: number,
    field: 'tuitionFee' | 'admissionFee' | 'otherCharges',
    value: string
  ) => {
    const rows = [...form.yearWiseFees];
    rows[idx] = { ...rows[idx], [field]: value };
    setForm({ ...form, yearWiseFees: rows });
  };

  const addCustomComponent = (yrIdx: number) => {
    const rows = [...form.yearWiseFees];
    const existing = Array.isArray(rows[yrIdx]?.customComponents)
      ? rows[yrIdx].customComponents
      : [];
    rows[yrIdx] = {
      ...rows[yrIdx],
      customComponents: [...existing, { name: '', amount: '', visible: true }],
    };
    setForm({ ...form, yearWiseFees: rows });
  };

  const updateCustomComponent = (
    yrIdx: number,
    compIdx: number,
    key: 'name' | 'amount' | 'visible',
    val: string | boolean
  ) => {
    const rows = [...form.yearWiseFees];
    const comps = [...(rows[yrIdx]?.customComponents || [])];
    comps[compIdx] = { ...comps[compIdx], [key]: val };
    rows[yrIdx] = { ...rows[yrIdx], customComponents: comps };
    setForm({ ...form, yearWiseFees: rows });
  };

  const removeCustomComponent = (yrIdx: number, compIdx: number) => {
    const rows = [...form.yearWiseFees];
    const comps = (rows[yrIdx]?.customComponents || []).filter(
      (_, idx) => idx !== compIdx
    );
    rows[yrIdx] = { ...rows[yrIdx], customComponents: comps };
    setForm({ ...form, yearWiseFees: rows });
  };

  const handleRestoreAutomatic = () => {
    setForm({
      ...form,
      isTotalOverridden: false,
      manualTotalOverride: '',
    });
  };

  const handleSave = async () => {
    if (!form.courseId) return alert('Please select a course');
    setSaving(true);
    try {
      const payload = {
        ...form,
        calculatedTotalFee: liveSummary.calculatedTotalFee,
        totalFee: liveSummary.finalCourseFee > 0 ? String(liveSummary.finalCourseFee) : '',
      };
      if (editId) await axios.put(`/api/fees/${editId}`, payload, { headers });
      else await axios.post('/api/fees', payload, { headers });
      setModal(false);
      setForm(empty);
      setEditId('');
      fetchAll();
    } catch (err: unknown) {
      const axiosErr = err as { response?: { data?: { error?: string } } };
      alert(axiosErr.response?.data?.error || 'Error saving fees');
    } finally {
      setSaving(false);
    }
  };

  const handleEdit = (f: AdminFeeRecord) => {
    const fc = courses.filter(c => c.collegeId === f.collegeId);
    const fcamp = campuses.filter(
      c => c.collegeId === f.collegeId || (typeof c.collegeId === 'object' && c.collegeId?._id === f.collegeId)
    );
    setFilteredCourses(fc);
    setFilteredCampuses(fcamp);
    const co = courses.find(c => c._id === f.courseId);
    const durYears = parseDurationYears(co?.duration, f.yearWiseFees, f.durationYears);
    setCustomDurationMode(durYears > 6);
    setForm({
      ...empty,
      ...f,
      scholarshipPercentage: f.scholarshipPercentage !== undefined ? String(f.scholarshipPercentage) : '',
      durationYears: durYears,
      bookingApplicable: Boolean(f.bookingApplicable),
      bookingType: f.bookingType === 'additional' ? 'additional' : 'included',
      bookingNotes: f.bookingNotes || '',
      isTotalOverridden: Boolean(f.isTotalOverridden),
      manualTotalOverride:
        f.manualTotalOverride !== undefined && f.manualTotalOverride !== null
          ? String(f.manualTotalOverride)
          : '',
      yearWiseFees: syncYearRows(f.yearWiseFees || [], durYears),
      source: f.source || empty.source,
    });
    setEditId(f._id);
    setModal(true);
  };

  const handleDelete = async () => {
    await axios.delete(`/api/fees/${deleteId}`, { headers });
    setDeleteId('');
    fetchAll();
  };

  const inp =
    'w-full border border-gray-300 rounded-xl px-3.5 py-2 text-sm text-gray-800 bg-white focus:outline-none focus:ring-2 focus:ring-green-400';

  return (
    <AdminLayout title="Fees Management">
      <div className="flex justify-between items-center mb-6">
        <p className="text-gray-500 text-sm">{feesList.length} fee structures</p>
        <button
          onClick={() => {
            setForm(empty);
            setEditId('');
            setFilteredCourses([]);
            setFilteredCampuses([]);
            setShowExtra(false);
            setCustomDurationMode(false);
            setModal(true);
          }}
          className="flex items-center gap-2 bg-green-600 text-white px-4 py-2 rounded-xl text-sm font-medium hover:bg-green-700 transition cursor-pointer"
        >
          <Plus size={16} /> Add Fees
        </button>
      </div>

      <div className="bg-white rounded-2xl shadow overflow-x-auto border border-gray-100">
        <table className="w-full text-sm">
          <thead className="bg-gray-50 text-gray-600 uppercase text-xs">
            <tr>
              {['College', 'Course', 'Category', 'Booking', 'Total Fee', 'Scholarship', 'Actions'].map(
                h => (
                  <th key={h} className="px-4 py-3 text-left font-semibold">
                    {h}
                  </th>
                )
              )}
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {feesList.map(f => (
              <tr key={f._id} className="hover:bg-gray-50">
                <td className="px-4 py-3 font-medium text-gray-800">{f.collegeName || '—'}</td>
                <td className="px-4 py-3 text-gray-600">{f.courseName || '—'}</td>
                <td className="px-4 py-3">
                  {f.source?.verified ? (
                    <span className="text-xs bg-green-100 text-green-700 px-2 py-1 rounded-full font-bold flex items-center gap-1 w-max">
                      Verified
                    </span>
                  ) : (
                    <span className="text-xs bg-red-100 text-red-700 px-2 py-1 rounded-full font-bold w-max">
                      Unverified
                    </span>
                  )}
                </td>
                <td className="px-4 py-3 text-green-600 font-semibold">
                  {f.bookingApplicable && f.bookingAmount ? (
                    <span>
                      {f.bookingAmount}{' '}
                      <span className="text-[10px] text-gray-500">
                        ({f.bookingType === 'additional' ? 'Add' : 'Incl'})
                      </span>
                    </span>
                  ) : (
                    f.bookingAmount || '—'
                  )}
                </td>
                <td className="px-4 py-3 text-green-600 font-semibold">
                  {f.totalFee ? formatINR(Number(String(f.totalFee).replace(/[^0-9.]/g, '')) || 0) : '—'}
                </td>
                <td className="px-4 py-3">
                  {f.scholarshipAvailable ? (
                    <span className="text-xs bg-amber-100 text-amber-700 px-2 py-1 rounded-full font-bold">
                      {f.scholarshipPercentage ? `${f.scholarshipPercentage}%` : 'Yes'}
                    </span>
                  ) : (
                    '—'
                  )}
                </td>
                <td className="px-4 py-3 flex gap-2">
                  <button
                    onClick={() => handleEdit(f)}
                    className="p-1 hover:bg-gray-100 rounded-lg text-gray-600 cursor-pointer"
                  >
                    <Pencil size={15} />
                  </button>
                  <button
                    onClick={() => setDeleteId(f._id)}
                    className="p-1 hover:bg-red-50 rounded-lg text-red-500 cursor-pointer"
                  >
                    <Trash2 size={15} />
                  </button>
                </td>
              </tr>
            ))}
            {feesList.length === 0 && (
              <tr>
                <td colSpan={7} className="text-center py-12 text-gray-400">
                  No fee structures added yet
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      <Modal isOpen={modal} onClose={() => setModal(false)} title={editId ? 'Edit Fees' : 'Add Fees'}>
        <div className="space-y-4 max-h-[75vh] overflow-y-auto pr-1">
          {/* College & Course Selection */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-1">College *</label>
              <select
                value={form.collegeId}
                onChange={e => handleCollegeChange(e.target.value)}
                className={inp}
              >
                <option value="">Select College</option>
                {colleges.map(c => (
                  <option key={c._id} value={c._id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-1">Course *</label>
              <select
                value={form.courseId}
                onChange={e => handleCourseChange(e.target.value)}
                className={inp}
                disabled={!form.collegeId}
              >
                <option value="">Select Course</option>
                {filteredCourses.map(c => (
                  <option key={c._id} value={c._id}>
                    {c.name}
                    {c.courseType ? ` (${c.courseType})` : ''}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-1">Campus</label>
              <select
                value={form.campusId || ''}
                onChange={e => {
                  const camp = filteredCampuses.find(c => c._id === e.target.value);
                  setForm({
                    ...form,
                    campusId: e.target.value,
                    campusName: camp?.name || '',
                  });
                }}
                disabled={!form.collegeId}
                className={inp}
              >
                <option value="">All Campuses</option>
                {filteredCampuses.map(c => (
                  <option key={c._id} value={c._id}>
                    {c.name} — {c.city}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-1">
                Admission Category
              </label>
              <input
                placeholder="e.g. Karnataka, NRI, Management Quota"
                value={form.admissionCategoryName || ''}
                onChange={e => setForm({ ...form, admissionCategoryName: e.target.value })}
                className={inp}
                list="cat-list"
              />
              <datalist id="cat-list">
                {[
                  'Karnataka',
                  'Non-Karnataka',
                  'Management Quota',
                  'Merit',
                  'NRI',
                  'International',
                  'Government Seat',
                  'Private Seat',
                ].map(c => (
                  <option key={c} value={c} />
                ))}
                {categories.map(c => (
                  <option key={c._id} value={c.name} />
                ))}
              </datalist>
            </div>
          </div>

          {/* Duration & Academic Year */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 p-3 rounded-xl bg-slate-50 border border-slate-200">
            <div>
              <label className="block text-xs font-bold text-gray-700 mb-1">
                Course Duration (Years)
              </label>
              <div className="flex items-center gap-2">
                <select
                  value={customDurationMode ? 'custom' : String(form.durationYears || '')}
                  onChange={e => {
                    if (e.target.value === 'custom') {
                      setCustomDurationMode(true);
                    } else {
                      setCustomDurationMode(false);
                      handleDurationChange(Number(e.target.value));
                    }
                  }}
                  className={inp}
                >
                  <option value="">Select duration</option>
                  {[1, 2, 3, 4, 5, 6].map(yr => (
                    <option key={yr} value={yr}>
                      {yr} {yr === 1 ? 'Year' : 'Years'}
                    </option>
                  ))}
                  <option value="custom">Custom Duration</option>
                </select>
                {customDurationMode && (
                  <input
                    type="number"
                    min={1}
                    max={12}
                    value={form.durationYears || ''}
                    onChange={e => handleDurationChange(Number(e.target.value))}
                    className="w-24 border border-gray-300 rounded-xl px-3 py-2 text-sm text-gray-800 bg-white"
                  />
                )}
              </div>
            </div>
            <div>
              <label className="block text-xs font-bold text-gray-700 mb-1">Academic Year</label>
              <input
                placeholder="e.g. 2026 - 27"
                value={form.academicYear || ''}
                onChange={e => setForm({ ...form, academicYear: e.target.value })}
                className={inp}
              />
            </div>
          </div>

          {/* Year-wise Structured Fee Blocks */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <label className="text-sm font-bold text-gray-800">
                Year-Wise Fee Breakdown ({form.yearWiseFees?.length || 0} Years)
              </label>
            </div>

            {form.yearWiseFees?.map((row, i) => {
              const yrSummary = liveSummary.years[i];
              return (
                <div
                  key={i}
                  className="rounded-xl border border-gray-200 p-3 bg-white space-y-2.5 shadow-2xs"
                >
                  <div className="flex items-center justify-between border-b border-gray-100 pb-2">
                    <span className="text-xs font-black text-[#0D2348]">
                      {row.label || getYearLabel(i + 1)}
                    </span>
                    <span className="text-xs font-black text-green-700">
                      Year Total: {formatINR(yrSummary?.yearTotal || 0)}
                    </span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                    <div>
                      <label className="block text-[11px] font-semibold text-gray-500 mb-0.5">
                        Tuition Fee (₹)
                      </label>
                      <input
                        type="number"
                        min={0}
                        placeholder="0"
                        value={row.tuitionFee ?? ''}
                        onChange={e => updateYearField(i, 'tuitionFee', e.target.value)}
                        className={inp}
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-semibold text-gray-500 mb-0.5">
                        Admission Fee (₹)
                      </label>
                      <input
                        type="number"
                        min={0}
                        placeholder="0"
                        value={row.admissionFee ?? ''}
                        onChange={e => updateYearField(i, 'admissionFee', e.target.value)}
                        className={inp}
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-semibold text-gray-500 mb-0.5">
                        Other Charges (₹)
                      </label>
                      <input
                        type="number"
                        min={0}
                        placeholder="0"
                        value={row.otherCharges ?? ''}
                        onChange={e => updateYearField(i, 'otherCharges', e.target.value)}
                        className={inp}
                      />
                    </div>
                  </div>

                  {/* Custom Fee Components */}
                  <div className="space-y-1.5 pt-1">
                    <div className="flex items-center justify-between">
                      <span className="text-[11px] font-semibold text-gray-500">
                        Custom Components
                      </span>
                      <button
                        type="button"
                        onClick={() => addCustomComponent(i)}
                        className="text-[11px] font-bold text-green-600 hover:underline cursor-pointer"
                      >
                        + Add Component
                      </button>
                    </div>
                    {(row.customComponents || []).map((comp, cIdx) => (
                      <div key={cIdx} className="flex items-center gap-2">
                        <input
                          placeholder="Component name (e.g. Lab Fee)"
                          value={comp.name}
                          onChange={e =>
                            updateCustomComponent(i, cIdx, 'name', e.target.value)
                          }
                          className="flex-1 border border-gray-300 rounded-lg px-2.5 py-1.5 text-xs text-gray-800"
                        />
                        <input
                          type="number"
                          min={0}
                          placeholder="Amount"
                          value={comp.amount}
                          onChange={e =>
                            updateCustomComponent(i, cIdx, 'amount', e.target.value)
                          }
                          className="w-28 border border-gray-300 rounded-lg px-2.5 py-1.5 text-xs text-gray-800"
                        />
                        <button
                          type="button"
                          onClick={() =>
                            updateCustomComponent(i, cIdx, 'visible', !comp.visible)
                          }
                          title={comp.visible !== false ? 'Visible' : 'Hidden'}
                          className="p-1.5 rounded-lg border border-gray-200 text-gray-600 hover:bg-gray-100 cursor-pointer"
                        >
                          {comp.visible !== false ? <Eye size={13} /> : <EyeOff size={13} />}
                        </button>
                        <button
                          type="button"
                          onClick={() => removeCustomComponent(i, cIdx)}
                          className="text-red-500 hover:text-red-700 text-sm px-1 cursor-pointer"
                        >
                          ×
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Booking Policy Controls */}
          <div className="border border-emerald-200 rounded-xl p-3.5 bg-emerald-50/40 space-y-3">
            <label className="flex items-center gap-2 text-sm font-bold text-emerald-900 cursor-pointer">
              <input
                type="checkbox"
                checked={Boolean(form.bookingApplicable)}
                onChange={e =>
                  setForm({ ...form, bookingApplicable: e.target.checked })
                }
                className="w-4 h-4 accent-emerald-600"
              />
              Booking Amount Applicable
            </label>

            {form.bookingApplicable && (
              <div className="space-y-2.5">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  <div>
                    <label className="block text-xs font-semibold text-gray-700 mb-1">
                      Booking Amount (₹)
                    </label>
                    <input
                      type="number"
                      min={0}
                      placeholder="e.g. 25000"
                      value={form.bookingAmount || ''}
                      onChange={e =>
                        setForm({ ...form, bookingAmount: e.target.value })
                      }
                      className={inp}
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-gray-700 mb-1">
                      Booking Policy Type
                    </label>
                    <select
                      value={form.bookingType || 'included'}
                      onChange={e =>
                        setForm({
                          ...form,
                          bookingType: e.target.value as 'included' | 'additional',
                        })
                      }
                      className={inp}
                    >
                      <option value="included">
                        Type A: Included in Course Fee
                      </option>
                      <option value="additional">
                        Type B: Additional Booking Charge
                      </option>
                    </select>
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">
                    Payment Notes (Optional)
                  </label>
                  <input
                    placeholder="e.g. Adjustable against 1st year tuition fee"
                    value={form.bookingNotes || ''}
                    onChange={e =>
                      setForm({ ...form, bookingNotes: e.target.value })
                    }
                    className={inp}
                  />
                </div>
              </div>
            )}
          </div>

          {/* Manual Total Override Controls */}
          <div className="border border-amber-200 rounded-xl p-3.5 bg-amber-50/40 space-y-2.5">
            <div className="flex items-center justify-between flex-wrap gap-2">
              <label className="flex items-center gap-2 text-sm font-bold text-amber-900 cursor-pointer">
                <input
                  type="checkbox"
                  checked={Boolean(form.isTotalOverridden)}
                  onChange={e =>
                    setForm({ ...form, isTotalOverridden: e.target.checked })
                  }
                  className="w-4 h-4 accent-amber-600"
                />
                Override Total Course Fee Manually
              </label>
              {form.isTotalOverridden && (
                <button
                  type="button"
                  onClick={handleRestoreAutomatic}
                  className="inline-flex items-center gap-1 text-xs font-bold text-[#0D2348] hover:underline cursor-pointer"
                >
                  <RotateCcw size={12} />
                  <span>Restore Automatic Calculation</span>
                </button>
              )}
            </div>

            {form.isTotalOverridden && (
              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">
                  Manual Total Course Fee (₹)
                </label>
                <input
                  type="number"
                  min={0}
                  placeholder="Enter final course fee"
                  value={form.manualTotalOverride ?? ''}
                  onChange={e =>
                    setForm({ ...form, manualTotalOverride: e.target.value })
                  }
                  className={inp}
                />
              </div>
            )}
          </div>

          {/* Real-Time Admin Fee Preview Panel */}
          <div className="rounded-xl border-2 border-[#0D2348]/20 bg-slate-50 p-4 space-y-2.5">
            <div className="flex items-center gap-2 text-xs font-black uppercase tracking-wider text-[#0D2348]">
              <Calculator size={14} />
              <span>Live Fee Preview{liveDurationLabel}</span>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 text-xs">
              {liveSummary.years.map(yr => (
                <div
                  key={yr.year}
                  className="bg-white rounded-lg p-2 border border-slate-200 flex justify-between"
                >
                  <span className="text-slate-500 font-semibold">{yr.label}</span>
                  <span className="font-black text-[#0D2348]">
                    {formatINR(yr.yearTotal)}
                  </span>
                </div>
              ))}
            </div>

            <div className="border-t border-slate-200 pt-2 space-y-1 text-xs">
              <div className="flex justify-between">
                <span className="text-slate-600">Calculated Total Fee:</span>
                <span className="font-bold text-slate-900">
                  {liveSummary.calculatedTotalFee > 0
                    ? formatINR(liveSummary.calculatedTotalFee)
                    : 'Not provided'}
                </span>
              </div>
              {liveSummary.isTotalOverridden && (
                <div className="flex justify-between text-amber-800">
                  <span className="font-semibold">Manual Overridden Fee:</span>
                  <span className="font-black">
                    {formatINR(liveSummary.finalCourseFee)}
                  </span>
                </div>
              )}
              {liveSummary.bookingApplicable && (
                <>
                  <div className="flex justify-between text-emerald-700">
                    <span>
                      Booking Amount (
                      {liveSummary.bookingType === 'included' ? 'Included' : 'Additional'}):
                    </span>
                    <span className="font-bold">
                      {formatINR(liveSummary.bookingAmount)}
                    </span>
                  </div>
                  <div className="flex justify-between text-slate-700">
                    <span>Remaining Balance:</span>
                    <span className="font-bold">
                      {formatINR(liveSummary.remainingBalance)}
                    </span>
                  </div>
                </>
              )}
              <div className="flex justify-between text-sm font-black text-[#0D2348] pt-1 border-t border-slate-200">
                <span>Final Payable Amount:</span>
                <span>
                  {liveSummary.finalCourseFee > 0
                    ? formatINR(liveSummary.totalPayable)
                    : 'Course total not provided'}
                </span>
              </div>
            </div>
          </div>

          {/* Eligibility */}
          <div>
            <label className="block text-xs font-semibold text-gray-700 mb-1">Eligibility</label>
            <input
              placeholder="NEET required, 50% PCB"
              value={form.eligibility || ''}
              onChange={e => setForm({ ...form, eligibility: e.target.value })}
              className={inp}
            />
          </div>

          {/* Scholarship Section */}
          <div className="border border-amber-200 rounded-xl p-3 bg-amber-50/50">
            <label className="flex items-center gap-2 text-sm font-medium text-amber-800 mb-2 cursor-pointer">
              <input
                type="checkbox"
                checked={form.scholarshipAvailable}
                onChange={e =>
                  setForm({ ...form, scholarshipAvailable: e.target.checked })
                }
                className="w-4 h-4 accent-amber-600"
              />
              Scholarship Available
            </label>
            {form.scholarshipAvailable && (
              <div className="space-y-2 mt-2">
                <input
                  placeholder="Scholarship % (e.g. 25)"
                  type="number"
                  value={form.scholarshipPercentage || ''}
                  onChange={e =>
                    setForm({ ...form, scholarshipPercentage: e.target.value })
                  }
                  className={inp}
                />
                <input
                  placeholder="Scholarship details"
                  value={form.scholarshipDetails || ''}
                  onChange={e =>
                    setForm({ ...form, scholarshipDetails: e.target.value })
                  }
                  className={inp}
                />
                <input
                  placeholder="Eligibility for scholarship"
                  value={form.scholarshipEligibility || ''}
                  onChange={e =>
                    setForm({ ...form, scholarshipEligibility: e.target.value })
                  }
                  className={inp}
                />
              </div>
            )}
          </div>

          {/* Extra fees toggle */}
          <button
            type="button"
            onClick={() => setShowExtra(!showExtra)}
            className="text-sm text-blue-600 font-medium hover:underline cursor-pointer"
          >
            {showExtra ? '▲ Hide' : '▼ Show'} Additional One-Time / Optional Fees
          </button>
          {showExtra && (
            <div className="grid grid-cols-2 gap-2">
              {[
                { key: 'applicationFee', label: 'Application Fee (One Time)' },
                { key: 'cautionDeposit', label: 'Caution Deposit (Refundable)' },
                { key: 'hostelFee', label: 'Hostel Fee' },
                { key: 'transportFee', label: 'Transport Fee' },
                { key: 'examFee', label: 'Exam Fee' },
                { key: 'uniformFee', label: 'Uniform Fee' },
              ].map(f => (
                <div key={f.key}>
                  <label className="block text-xs text-gray-500 mb-0.5">{f.label}</label>
                  <input
                    type="number"
                    min={0}
                    placeholder="0"
                    value={String(form[f.key] ?? '')}
                    onChange={e => setForm({ ...form, [f.key]: e.target.value })}
                    className="w-full border border-gray-300 rounded-lg px-3 py-1.5 text-sm text-gray-800 bg-white focus:outline-none focus:ring-2 focus:ring-green-400"
                  />
                </div>
              ))}
            </div>
          )}

          {/* Fee uploads */}
          <div className="grid grid-cols-2 gap-3">
            <FileUploader
              label="Fee Poster Image"
              accept="image/*"
              folder="studyaxis/fees"
              collegeId={form.collegeId}
              permission="fees"
              currentUrl={form.feeStructureImage}
              onUploadComplete={r => setForm({ ...form, feeStructureImage: r.url })}
            />
            <FileUploader
              label="Fee Structure PDF"
              accept=".pdf"
              folder="studyaxis/fees"
              collegeId={form.collegeId}
              permission="fees"
              currentUrl={form.feeStructurePdf}
              onUploadComplete={r => setForm({ ...form, feeStructurePdf: r.url })}
            />
          </div>

          {/* Source */}
          <div className="border border-gray-200 rounded-xl p-3 bg-gray-50/50">
            <label className="block text-xs font-bold text-gray-500 uppercase mb-2">
              Source of Fees
            </label>
            <select
              value={form.source?.sourceType || 'admin'}
              onChange={e =>
                setForm({
                  ...form,
                  source: {
                    ...form.source,
                    sourceType: e.target.value as FeeSourceForm['sourceType'],
                  },
                })
              }
              className="w-full border border-gray-300 rounded-lg px-3 py-1.5 text-sm text-gray-800 bg-white mb-2"
            >
              <option value="official">Official College Source</option>
              <option value="admin">Admin Uploaded</option>
              <option value="student">Student Uploaded</option>
              <option value="third-party">Third Party</option>
            </select>
            <input
              placeholder="Source URL (optional)"
              value={form.source?.sourceUrl || ''}
              onChange={e =>
                setForm({
                  ...form,
                  source: { ...form.source, sourceUrl: e.target.value },
                })
              }
              className="w-full border border-gray-300 rounded-lg px-3 py-1.5 text-sm text-gray-800 bg-white mb-3"
            />
            <label className="flex items-center gap-2 text-sm text-gray-700 cursor-pointer font-bold">
              <input
                type="checkbox"
                checked={form.source?.verified || false}
                onChange={e =>
                  setForm({
                    ...form,
                    source: { ...form.source, verified: e.target.checked },
                  })
                }
                className="w-4 h-4 accent-green-600"
              />{' '}
              Mark Source as Verified &amp; Authentic
            </label>
          </div>

          <div className="flex flex-wrap gap-4">
            <label className="flex items-center gap-2 text-sm text-gray-700 cursor-pointer">
              <input
                type="checkbox"
                checked={form.loanAvailable}
                onChange={e => setForm({ ...form, loanAvailable: e.target.checked })}
                className="w-4 h-4 accent-green-600"
              />{' '}
              Loan Available
            </label>
          </div>

          <div>
            <label className="block text-xs font-semibold text-gray-700 mb-1">Extra Info</label>
            <textarea
              rows={2}
              placeholder="Loan details, hostel included, etc."
              value={form.extraInfo || ''}
              onChange={e => setForm({ ...form, extraInfo: e.target.value })}
              className={inp}
            />
          </div>

          <button
            onClick={handleSave}
            disabled={saving}
            className="w-full bg-green-600 text-white py-3 rounded-xl font-bold hover:bg-green-700 transition cursor-pointer disabled:opacity-50"
          >
            {saving ? 'Saving...' : editId ? 'Update Fees' : 'Add Fees'}
          </button>
        </div>
      </Modal>

      <ConfirmDialog
        isOpen={!!deleteId}
        message="Delete this fee structure?"
        onConfirm={handleDelete}
        onCancel={() => setDeleteId('')}
      />
    </AdminLayout>
  );
}
