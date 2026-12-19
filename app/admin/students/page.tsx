'use client';
import { useState, useEffect } from 'react';
import Link from 'next/link';
import AdminLayout from '@/components/admin/AdminLayout';
import {
  GraduationCap,
  Search,
  Plus,
  ShieldCheck,
  CheckCircle2,
  XCircle,
  Clock,
  Eye,
  KeyRound,
  Filter,
  Copy,
  Check,
  AlertTriangle,
  Mail,
  Phone,
  User,
} from 'lucide-react';
import axios from 'axios';

export default function AdminStudentsDirectory() {
  const [students, setStudents] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  // Create Student Modal state
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [city, setCity] = useState('');
  const [courseInterest, setCourseInterest] = useState('');
  const [admissionYear, setAdmissionYear] = useState(new Date().getFullYear().toString());
  const [accountStatus, setAccountStatus] = useState('Active');
  const [autoGeneratePassword, setAutoGeneratePassword] = useState(true);
  const [initialPassword, setInitialPassword] = useState('');
  const [requirePasswordChange, setRequirePasswordChange] = useState(true);

  const [creating, setCreating] = useState(false);
  const [createError, setCreateError] = useState('');
  const [createdCredentials, setCreatedCredentials] = useState<any>(null);
  const [copied, setCopied] = useState(false);

  const fetchStudents = async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem('token');
      const res = await axios.get('/api/admin/students', {
        params: { search, status: statusFilter, page, limit: 15 },
        headers: { Authorization: `Bearer ${token}` },
      });
      setStudents(res.data.students || []);
      setTotalPages(res.data.pagination?.totalPages || 1);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStudents();
  }, [search, statusFilter, page]);

  const handleCreateStudent = async (e: React.FormEvent) => {
    e.preventDefault();
    setCreating(true);
    setCreateError('');

    try {
      const token = localStorage.getItem('token');
      const res = await axios.post(
        '/api/admin/students',
        {
          fullName,
          email,
          phone,
          city,
          courseInterest,
          admissionYear,
          accountStatus,
          autoGeneratePassword,
          initialPassword: autoGeneratePassword ? undefined : initialPassword,
          requirePasswordChange,
        },
        { headers: { Authorization: `Bearer ${token}` } }
      );

      setCreatedCredentials({
        name: fullName,
        email,
        phone,
        password: res.data.temporaryPassword,
      });

      // Reset form
      setFullName('');
      setEmail('');
      setPhone('');
      setCity('');
      setCourseInterest('');
      setInitialPassword('');
      fetchStudents();
    } catch (err: any) {
      setCreateError(err.response?.data?.error || 'Failed to create student account.');
    } finally {
      setCreating(false);
    }
  };

  const copyCredentials = () => {
    if (!createdCredentials) return;
    const text = `StudyAxis Student Account Created\nName: ${createdCredentials.name}\nEmail: ${createdCredentials.email}\nPhone: ${createdCredentials.phone}\nTemporary Password: ${createdCredentials.password}\nPlease log in and update your password.`;
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 3000);
  };

  return (
    <AdminLayout title="Student Accounts Directory">
      <div className="space-y-6">
        {/* Top Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h2 className="text-xl font-bold text-gray-800">Student Directory & Account Hub</h2>
            <p className="text-xs text-gray-500 mt-0.5">
              Comprehensive control over registered students, authentication, verification, and credentials.
            </p>
          </div>

          <button
            type="button"
            onClick={() => {
              setCreatedCredentials(null);
              setShowCreateModal(true);
            }}
            className="inline-flex items-center gap-2 py-2.5 px-4 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs shadow-md transition"
          >
            <Plus size={16} /> Create Student Account
          </button>
        </div>

        {/* Filter and Search Bar */}
        <div className="bg-white p-4 rounded-2xl border border-gray-100 shadow-sm flex flex-col sm:flex-row items-center gap-3">
          <div className="relative flex-1 w-full">
            <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400">
              <Search size={16} />
            </span>
            <input
              type="text"
              placeholder="Search student name, email, or phone..."
              value={search}
              onChange={(e) => { setSearch(e.target.value); setPage(1); }}
              className="w-full pl-10 pr-4 py-2 rounded-xl border border-gray-200 text-xs text-gray-800 bg-gray-50 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <div className="flex items-center gap-2 w-full sm:w-auto">
            <select
              value={statusFilter}
              onChange={(e) => { setStatusFilter(e.target.value); setPage(1); }}
              className="w-full sm:w-44 px-3 py-2 rounded-xl border border-gray-200 text-xs font-bold text-gray-700 bg-gray-50"
            >
              <option value="All">All Statuses</option>
              <option value="Active">Active</option>
              <option value="Pending Verification">Pending Verification</option>
              <option value="Locked">Locked</option>
              <option value="Suspended">Suspended</option>
              <option value="Deactivated">Deactivated</option>
            </select>
          </div>
        </div>

        {/* Students Table */}
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left">
              <thead className="bg-gray-50 text-gray-500 uppercase tracking-wider font-bold border-b border-gray-100">
                <tr>
                  <th className="px-5 py-3.5">Student</th>
                  <th className="px-5 py-3.5">Contact Details</th>
                  <th className="px-5 py-3.5">Verification</th>
                  <th className="px-5 py-3.5">Account Status</th>
                  <th className="px-5 py-3.5">Password Policy</th>
                  <th className="px-5 py-3.5">Registered</th>
                  <th className="px-5 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 text-gray-700">
                {loading ? (
                  <tr>
                    <td colSpan={7} className="text-center py-12 text-gray-400">
                      Loading students directory...
                    </td>
                  </tr>
                ) : students.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="text-center py-12 text-gray-400">
                      No student records found.
                    </td>
                  </tr>
                ) : (
                  students.map((s) => (
                    <tr key={s._id} className="hover:bg-gray-50/80 transition">
                      <td className="px-5 py-3.5">
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 rounded-full bg-blue-100 text-blue-700 flex items-center justify-center font-black shrink-0">
                            {s.fullName?.[0]?.toUpperCase() || 'S'}
                          </div>
                          <div>
                            <p className="font-bold text-gray-900">{s.fullName}</p>
                            <span className="font-mono text-[10px] text-gray-400">ID: {s._id.slice(-6)}</span>
                          </div>
                        </div>
                      </td>

                      <td className="px-5 py-3.5">
                        <p className="font-medium text-gray-800">{s.email}</p>
                        <p className="text-gray-400">+91 {s.phone}</p>
                      </td>

                      <td className="px-5 py-3.5">
                        <div className="flex items-center gap-1.5 flex-wrap">
                          <span
                            className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                              s.emailVerified
                                ? 'bg-emerald-100 text-emerald-800'
                                : 'bg-gray-100 text-gray-500'
                            }`}
                          >
                            Email: {s.emailVerified ? '✓' : '✗'}
                          </span>
                          <span
                            className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                              s.phoneVerified
                                ? 'bg-emerald-100 text-emerald-800'
                                : 'bg-gray-100 text-gray-500'
                            }`}
                          >
                            Phone: {s.phoneVerified ? '✓' : '✗'}
                          </span>
                        </div>
                      </td>

                      <td className="px-5 py-3.5">
                        <span
                          className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-bold ${
                            s.accountStatus === 'Active'
                              ? 'bg-emerald-100 text-emerald-800'
                              : s.accountStatus === 'Locked'
                              ? 'bg-red-100 text-red-800'
                              : s.accountStatus === 'Suspended'
                              ? 'bg-orange-100 text-orange-800'
                              : 'bg-gray-100 text-gray-600'
                          }`}
                        >
                          {s.accountStatus || 'Active'}
                        </span>
                      </td>

                      <td className="px-5 py-3.5">
                        {s.passwordMustChange ? (
                          <span className="px-2 py-0.5 rounded bg-amber-100 text-amber-800 text-[10px] font-bold">
                            Reset Required
                          </span>
                        ) : (
                          <span className="px-2 py-0.5 rounded bg-emerald-50 text-emerald-700 text-[10px] font-bold">
                            Active
                          </span>
                        )}
                      </td>

                      <td className="px-5 py-3.5 text-gray-500">
                        {new Date(s.createdAt).toLocaleDateString()}
                      </td>

                      <td className="px-5 py-3.5 text-right">
                        <Link
                          href={`/admin/students/${s._id}`}
                          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-gray-100 hover:bg-blue-50 hover:text-blue-600 text-gray-700 text-xs font-bold transition"
                        >
                          <Eye size={13} /> Manage 360°
                        </Link>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="p-4 border-t border-gray-100 flex items-center justify-between text-xs text-gray-500">
              <span>Page {page} of {totalPages}</span>
              <div className="flex gap-2">
                <button
                  type="button"
                  disabled={page <= 1}
                  onClick={() => setPage(p => p - 1)}
                  className="px-3 py-1.5 rounded-lg border border-gray-200 disabled:opacity-50"
                >
                  Previous
                </button>
                <button
                  type="button"
                  disabled={page >= totalPages}
                  onClick={() => setPage(p => p + 1)}
                  className="px-3 py-1.5 rounded-lg border border-gray-200 disabled:opacity-50"
                >
                  Next
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Modal: Create Student Account */}
        {showCreateModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
            <div className="w-full max-w-lg bg-white rounded-3xl shadow-2xl p-6 sm:p-7 border border-gray-100 max-h-[90vh] overflow-y-auto">
              <h3 className="text-lg font-black text-gray-900">Create Student Account</h3>
              <p className="text-xs text-gray-500 mt-0.5 mb-4">
                Administratively provision a verified student account with secure initial credentials.
              </p>

              {createError && (
                <div className="mb-4 p-3 rounded-xl bg-red-50 text-red-600 text-xs font-medium border border-red-200">
                  {createError}
                </div>
              )}

              {createdCredentials ? (
                <div className="space-y-4">
                  <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-900 text-xs space-y-2">
                    <p className="font-extrabold text-emerald-800 text-sm">Account Created Successfully!</p>
                    <p>Share these initial credentials securely with the student:</p>
                    <div className="p-3 rounded-xl bg-white border border-emerald-200 font-mono text-xs space-y-1">
                      <p><strong>Name:</strong> {createdCredentials.name}</p>
                      <p><strong>Email:</strong> {createdCredentials.email}</p>
                      <p><strong>Phone:</strong> {createdCredentials.phone}</p>
                      <p><strong>Temporary Password:</strong> <span className="bg-amber-100 px-1 py-0.5 rounded text-amber-900 font-bold">{createdCredentials.password}</span></p>
                    </div>
                    <p className="text-[11px] text-emerald-700">
                      * The student will be prompted to set their own permanent password upon their first login.
                    </p>
                  </div>

                  <div className="flex justify-end gap-3 pt-2">
                    <button
                      type="button"
                      onClick={copyCredentials}
                      className="py-2.5 px-4 rounded-xl border border-gray-200 text-xs font-bold text-gray-700 hover:bg-gray-50 flex items-center gap-1.5"
                    >
                      {copied ? <Check size={14} className="text-emerald-600" /> : <Copy size={14} />}
                      {copied ? 'Copied to Clipboard' : 'Copy Credentials'}
                    </button>
                    <button
                      type="button"
                      onClick={() => setShowCreateModal(false)}
                      className="py-2.5 px-5 rounded-xl bg-blue-600 text-white text-xs font-bold hover:bg-blue-700"
                    >
                      Done
                    </button>
                  </div>
                </div>
              ) : (
                <form onSubmit={handleCreateStudent} className="space-y-4 text-xs">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div className="sm:col-span-2">
                      <label className="block font-bold text-gray-700 mb-1">Full Name *</label>
                      <input
                        type="text"
                        required
                        placeholder="e.g. Rahul Verma"
                        value={fullName}
                        onChange={(e) => setFullName(e.target.value)}
                        className="w-full px-3 py-2 rounded-xl border border-gray-200 bg-gray-50"
                      />
                    </div>

                    <div>
                      <label className="block font-bold text-gray-700 mb-1">Email Address *</label>
                      <input
                        type="email"
                        required
                        placeholder="rahul@example.com"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        className="w-full px-3 py-2 rounded-xl border border-gray-200 bg-gray-50"
                      />
                    </div>

                    <div>
                      <label className="block font-bold text-gray-700 mb-1">Mobile Number *</label>
                      <input
                        type="tel"
                        required
                        placeholder="9876543210"
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        className="w-full px-3 py-2 rounded-xl border border-gray-200 bg-gray-50"
                      />
                    </div>

                    <div>
                      <label className="block font-bold text-gray-700 mb-1">City</label>
                      <input
                        type="text"
                        placeholder="e.g. Mangalore"
                        value={city}
                        onChange={(e) => setCity(e.target.value)}
                        className="w-full px-3 py-2 rounded-xl border border-gray-200 bg-gray-50"
                      />
                    </div>

                    <div>
                      <label className="block font-bold text-gray-700 mb-1">Course Interest</label>
                      <input
                        type="text"
                        placeholder="e.g. MBBS / B.Tech"
                        value={courseInterest}
                        onChange={(e) => setCourseInterest(e.target.value)}
                        className="w-full px-3 py-2 rounded-xl border border-gray-200 bg-gray-50"
                      />
                    </div>

                    <div>
                      <label className="block font-bold text-gray-700 mb-1">Admission Year</label>
                      <input
                        type="text"
                        value={admissionYear}
                        onChange={(e) => setAdmissionYear(e.target.value)}
                        className="w-full px-3 py-2 rounded-xl border border-gray-200 bg-gray-50"
                      />
                    </div>

                    <div>
                      <label className="block font-bold text-gray-700 mb-1">Account Status</label>
                      <select
                        value={accountStatus}
                        onChange={(e) => setAccountStatus(e.target.value)}
                        className="w-full px-3 py-2 rounded-xl border border-gray-200 bg-gray-50"
                      >
                        <option value="Active">Active</option>
                        <option value="Pending Activation">Pending Activation</option>
                        <option value="Suspended">Suspended</option>
                      </select>
                    </div>
                  </div>

                  {/* Select Password Type: Option A (Temporary) vs Option B (Permanent) */}
                  <div className="pt-3 border-t border-gray-100 space-y-3">
                    <label className="block font-bold text-gray-800">Initial Password Type *</label>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      <label
                        className={`p-3 rounded-xl border cursor-pointer flex flex-col gap-1 transition ${
                          requirePasswordChange
                            ? 'border-blue-600 bg-blue-50/50 text-blue-900'
                            : 'border-gray-200 hover:bg-gray-50'
                        }`}
                      >
                        <div className="flex items-center justify-between">
                          <span className="font-extrabold">Option A: Temporary</span>
                          <input
                            type="radio"
                            name="initialPasswordPolicy"
                            checked={requirePasswordChange}
                            onChange={() => setRequirePasswordChange(true)}
                            className="text-blue-600"
                          />
                        </div>
                        <span className="text-[10px] text-gray-500">
                          Student must change password during their first login.
                        </span>
                      </label>

                      <label
                        className={`p-3 rounded-xl border cursor-pointer flex flex-col gap-1 transition ${
                          !requirePasswordChange
                            ? 'border-blue-600 bg-blue-50/50 text-blue-900'
                            : 'border-gray-200 hover:bg-gray-50'
                        }`}
                      >
                        <div className="flex items-center justify-between">
                          <span className="font-extrabold">Option B: Permanent</span>
                          <input
                            type="radio"
                            name="initialPasswordPolicy"
                            checked={!requirePasswordChange}
                            onChange={() => setRequirePasswordChange(false)}
                            className="text-blue-600"
                          />
                        </div>
                        <span className="text-[10px] text-gray-500">
                          Password remains active without forced replacement.
                        </span>
                      </label>
                    </div>

                    <div className="p-3 rounded-2xl bg-gray-50 border border-gray-100 space-y-2.5">
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-gray-700">Password Setup Method</span>
                        <button
                          type="button"
                          onClick={() => {
                            const next = !autoGeneratePassword;
                            setAutoGeneratePassword(next);
                            if (!next && !initialPassword) {
                              setInitialPassword(`SA@${Math.floor(100000 + Math.random() * 900000)}`);
                            }
                          }}
                          className="text-blue-600 font-bold text-[11px] hover:underline"
                        >
                          {autoGeneratePassword ? 'Enter Custom Password' : 'Auto-Generate Random Password'}
                        </button>
                      </div>

                      {autoGeneratePassword ? (
                        <p className="text-[11px] text-gray-500">
                          A secure temporary password (e.g. <code>SA@849201</code>) will be generated automatically and shown upon confirmation.
                        </p>
                      ) : (
                        <div>
                          <label className="block font-bold text-gray-700 mb-1">Enter Initial Password *</label>
                          <input
                            type="text"
                            required
                            placeholder="Enter initial password (min 6 chars)"
                            value={initialPassword}
                            onChange={(e) => setInitialPassword(e.target.value)}
                            className="w-full px-3 py-2 rounded-xl border border-gray-200 bg-white"
                          />
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="flex justify-end gap-3 pt-3 border-t border-gray-100">
                    <button
                      type="button"
                      onClick={() => setShowCreateModal(false)}
                      className="py-2.5 px-4 rounded-xl border border-gray-200 text-gray-600 font-bold hover:bg-gray-50"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      disabled={creating}
                      className="py-2.5 px-5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold transition shadow-md"
                    >
                      {creating ? 'Creating...' : 'Create Account'}
                    </button>
                  </div>
                </form>
              )}
            </div>
          </div>
        )}
      </div>
    </AdminLayout>
  );
}
