'use client';
import { useState, useEffect, useRef } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import AdminLayout from '@/components/admin/AdminLayout';
import {
  GraduationCap,
  ArrowLeft,
  KeyRound,
  ShieldCheck,
  CheckCircle2,
  XCircle,
  Clock,
  Lock,
  Unlock,
  AlertTriangle,
  Building2,
  BookOpen,
  FileText,
  User,
  Calendar,
  Eye,
  EyeOff,
  Check,
  Copy,
  FolderLock,
  History,
  Phone,
  Mail,
  MapPin,
  Award,
  ShieldAlert,
  RotateCw,
} from 'lucide-react';
import axios from 'axios';

export default function AdminStudentDetailPage() {
  const params = useParams();
  const id = params?.id as string;
  const router = useRouter();

  const [student, setStudent] = useState<any>(null);
  const [user, setUser] = useState<any>(null);
  const [savedColleges, setSavedColleges] = useState<any[]>([]);
  const [savedCourses, setSavedCourses] = useState<any[]>([]);
  const [enquiries, setEnquiries] = useState<any[]>([]);
  const [applications, setApplications] = useState<any[]>([]);
  const [documents, setDocuments] = useState<any[]>([]);
  const [auditLogs, setAuditLogs] = useState<any[]>([]);

  const [activeTab, setActiveTab] = useState<'profile' | 'saved' | 'enquiries' | 'applications' | 'documents' | 'audit'>('profile');
  const [loading, setLoading] = useState(true);

  // ─────────────────────────────────────────────────────────────
  // ADMIN SECURITY PIN & PASSWORD REVEAL STATES
  // ─────────────────────────────────────────────────────────────
  const [showPinModal, setShowPinModal] = useState(false);
  const [showPinSetupModal, setShowPinSetupModal] = useState(false);
  const [adminPin, setAdminPin] = useState('');
  const [pinLoading, setPinLoading] = useState(false);
  const [pinError, setPinError] = useState('');
  const [pinRemainingAttempts, setPinRemainingAttempts] = useState<number | null>(null);

  // PIN Setup States
  const [adminCurrentPassword, setAdminCurrentPassword] = useState('');
  const [newPin, setNewPin] = useState('');
  const [confirmPin, setConfirmPin] = useState('');
  const [pinSetupError, setPinSetupError] = useState('');
  const [pinSetupSuccess, setPinSetupSuccess] = useState('');

  // Password Visibility States (WIPED on close or 30s timer)
  const [revealedPassword, setRevealedPassword] = useState<string | null>(null);
  const [showRevealedPassword, setShowRevealedPassword] = useState(true);
  const [revealUnavailable, setRevealUnavailable] = useState(false);
  const [countdown, setCountdown] = useState(30);
  const [revealedCopied, setRevealedCopied] = useState(false);
  const timerRef = useRef<NodeJS.Timeout | null>(null);

  // Reset Password Modal States
  const [resetModal, setResetModal] = useState(false);
  const [resetPasswordType, setResetPasswordType] = useState<'temporary' | 'permanent'>('temporary');
  const [customPasswordInput, setCustomPasswordInput] = useState('');
  const [autoGenResetPassword, setAutoGenResetPassword] = useState(true);
  const [showResetInput, setShowResetInput] = useState(false);
  const [resetModalLoading, setResetModalLoading] = useState(false);
  const [resetResultCredentials, setResetResultCredentials] = useState<any>(null);
  const [resetCopied, setResetCopied] = useState(false);

  const [passActionLoading, setPassActionLoading] = useState(false);

  const fetchStudentDetails = async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem('token');
      const res = await axios.get(`/api/admin/students/${id}`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      setStudent(res.data.student);
      setUser(res.data.user);
      setSavedColleges(res.data.savedColleges || []);
      setSavedCourses(res.data.savedCourses || []);
      setEnquiries(res.data.enquiries || []);
      setApplications(res.data.applications || []);
      setDocuments(res.data.documents || []);
      setAuditLogs(res.data.auditLogs || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (id) fetchStudentDetails();
  }, [id]);

  // Clean up auto-hide timer on unmount
  useEffect(() => {
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, []);

  // Countdown timer for password reveal
  useEffect(() => {
    if (revealedPassword) {
      setCountdown(30);
      if (timerRef.current) clearInterval(timerRef.current);
      timerRef.current = setInterval(() => {
        setCountdown((prev) => {
          if (prev <= 1) {
            // WIPE DECRYPTED PASSWORD MEMORY
            setRevealedPassword(null);
            setShowPinModal(false);
            if (timerRef.current) clearInterval(timerRef.current);
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    } else {
      if (timerRef.current) clearInterval(timerRef.current);
    }
  }, [revealedPassword]);

  // Click "Show Password"
  const handleInitiatePasswordReveal = async () => {
    setPinError('');
    setAdminPin('');
    setRevealedPassword(null);
    setRevealUnavailable(false);

    try {
      const token = localStorage.getItem('token');
      // Check if admin has configured their 4-digit PIN
      const res = await axios.get('/api/admin/security-pin/status', {
        headers: { Authorization: `Bearer ${token}` },
      });

      if (!res.data.pinConfigured) {
        setShowPinSetupModal(true);
      } else {
        setShowPinModal(true);
      }
    } catch (err: any) {
      setShowPinModal(true);
    }
  };

  // Submit PIN to verify and reveal password
  const handleVerifyPinAndReveal = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!adminPin || adminPin.length !== 4) {
      setPinError('Please enter a 4-digit PIN.');
      return;
    }

    setPinLoading(true);
    setPinError('');

    try {
      const token = localStorage.getItem('token');
      const headers = { Authorization: `Bearer ${token}` };

      // Step 1: verify the admin's 4-digit PIN (single source for lockout rules)
      const pinRes = await axios.post(
        '/api/admin/security-pin/verify',
        { pin: adminPin },
        { headers }
      );

      const clearanceToken = pinRes.data?.clearanceToken;
      if (!clearanceToken) {
        setPinError('PIN verification failed.');
        return;
      }

      // Step 2: exchange the short-lived clearance token for the password
      const res = await axios.post(
        `/api/admin/students/${id}/password/reveal`,
        { clearanceToken },
        { headers }
      );

      if (res.data.unavailable) {
        setRevealUnavailable(true);
        setRevealedPassword(null);
      } else if (res.data.success && res.data.password) {
        setRevealedPassword(res.data.password);
        setRevealUnavailable(false);
      }
    } catch (err: any) {
      setPinError(err.response?.data?.error || 'PIN verification failed.');
      if (err.response?.data?.attemptsRemaining !== undefined) {
        setPinRemainingAttempts(err.response.data.attemptsRemaining);
      }
    } finally {
      setPinLoading(false);
    }
  };

  // Setup Admin PIN
  const handleSetupPin = async (e: React.FormEvent) => {
    e.preventDefault();
    setPinSetupError('');
    setPinSetupSuccess('');

    if (newPin !== confirmPin) {
      setPinSetupError('New PIN and Confirm PIN do not match.');
      return;
    }
    if (!/^[0-9]{4}$/.test(newPin)) {
      setPinSetupError('PIN must be exactly 4 digits.');
      return;
    }

    setPinLoading(true);
    try {
      const token = localStorage.getItem('token');
      await axios.post(
        '/api/admin/security-pin/setup',
        { currentPassword: adminCurrentPassword, newPin },
        { headers: { Authorization: `Bearer ${token}` } }
      );

      setPinSetupSuccess('Security PIN set successfully!');
      setTimeout(() => {
        setShowPinSetupModal(false);
        setShowPinModal(true);
        setAdminCurrentPassword('');
        setNewPin('');
        setConfirmPin('');
        setPinSetupSuccess('');
      }, 1000);
    } catch (err: any) {
      setPinSetupError(err.response?.data?.error || 'Failed to configure Security PIN.');
    } finally {
      setPinLoading(false);
    }
  };

  // Close reveal modal safely & wipe memory
  const handleCloseRevealModal = () => {
    setRevealedPassword(null);
    setAdminPin('');
    setPinError('');
    setShowPinModal(false);
    if (timerRef.current) clearInterval(timerRef.current);
  };

  // Reset Student Password (Temporary or Permanent)
  const handleResetPasswordSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setResetModalLoading(true);

    try {
      const token = localStorage.getItem('token');
      const res = await axios.post(
        `/api/admin/students/${id}/password`,
        {
          action: 'reset_password',
          passwordType: resetPasswordType,
          customPassword: autoGenResetPassword ? undefined : customPasswordInput,
        },
        { headers: { Authorization: `Bearer ${token}` } }
      );

      setResetResultCredentials({
        password: res.data.password,
        type: resetPasswordType,
        isTemporary: res.data.isTemporary,
      });
      fetchStudentDetails();
    } catch (err: any) {
      alert(err.response?.data?.error || 'Failed to reset password.');
    } finally {
      setResetModalLoading(false);
    }
  };

  // Force Password Change At Next Login
  const handleForcePasswordChange = async () => {
    if (!confirm('Force this student to change their password upon their next login?')) return;
    setPassActionLoading(true);
    try {
      const token = localStorage.getItem('token');
      await axios.post(
        `/api/admin/students/${id}/password`,
        { action: 'force_password_change' },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      alert('Password change flag set. Student will be redirected to Change Password upon next login.');
      fetchStudentDetails();
    } catch {
      alert('Failed to force password reset.');
    } finally {
      setPassActionLoading(false);
    }
  };

  // Unlock student account
  const handleUnlockAccount = async () => {
    try {
      const token = localStorage.getItem('token');
      await axios.post(
        `/api/admin/students/${id}/password`,
        { action: 'unlock' },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      alert('Student account unlocked.');
      fetchStudentDetails();
    } catch {
      alert('Failed to unlock account.');
    }
  };

  // Account Status Modification
  const handleUpdateAccountStatus = async (status: string) => {
    if (!confirm(`Are you sure you want to change this student's account status to ${status}?`)) return;

    try {
      const token = localStorage.getItem('token');
      await axios.put(
        `/api/admin/students/${id}`,
        { accountStatus: status },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      fetchStudentDetails();
    } catch {
      alert('Failed to update status.');
    }
  };

  if (loading) {
    return (
      <AdminLayout title="Student 360° View">
        <div className="py-20 flex justify-center">
          <div className="w-10 h-10 border-4 border-blue-600 border-t-transparent rounded-full animate-spin" />
        </div>
      </AdminLayout>
    );
  }

  if (!student) {
    return (
      <AdminLayout title="Student Not Found">
        <div className="p-8 bg-white rounded-2xl text-center">
          <p className="text-gray-500 mb-4">Student profile not found or removed.</p>
          <Link href="/admin/students" className="px-4 py-2 bg-blue-600 text-white rounded-xl text-xs font-bold">
            Back to Directory
          </Link>
        </div>
      </AdminLayout>
    );
  }

  return (
    <AdminLayout title={`Student: ${student.fullName}`}>
      <div className="space-y-6">
        {/* Top Back Link */}
        <Link
          href="/admin/students"
          className="inline-flex items-center gap-1.5 text-xs font-bold text-gray-500 hover:text-gray-900 transition"
        >
          <ArrowLeft size={16} /> Back to Directory
        </Link>

        {/* ─────────────────────────────────────────────────────────────
            HEADER CARD: Student identity, verification, and status
        ───────────────────────────────────────────────────────────── */}
        <div className="bg-white rounded-3xl p-6 sm:p-7 border border-gray-100 shadow-sm flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 rounded-2xl bg-blue-100 text-blue-700 font-black text-2xl flex items-center justify-center shrink-0 shadow-inner">
              {student.fullName?.[0]?.toUpperCase() || 'S'}
            </div>
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <h2 className="text-xl font-black text-gray-900">{student.fullName}</h2>
                <span
                  className={`px-2.5 py-0.5 rounded-full text-[10px] font-black ${
                    student.accountStatus === 'Active'
                      ? 'bg-emerald-100 text-emerald-800'
                      : student.accountStatus === 'Locked'
                      ? 'bg-red-100 text-red-800'
                      : 'bg-orange-100 text-orange-800'
                  }`}
                >
                  ● {student.accountStatus}
                </span>
              </div>
              <p className="text-xs text-gray-500 mt-1 flex items-center gap-3 flex-wrap">
                <span>{student.email}</span>
                <span>•</span>
                <span>+91 {student.phone}</span>
                <span>•</span>
                <span>Registered: {new Date(student.createdAt).toLocaleDateString()}</span>
              </p>
            </div>
          </div>

          {/* Quick Account Status Actions */}
          <div className="flex items-center gap-2 flex-wrap">
            {student.accountStatus === 'Active' ? (
              <button
                type="button"
                onClick={() => handleUpdateAccountStatus('Suspended')}
                className="px-3 py-1.5 rounded-xl border border-orange-200 text-orange-600 hover:bg-orange-50 text-xs font-bold transition"
              >
                Suspend Account
              </button>
            ) : (
              <button
                type="button"
                onClick={() => handleUpdateAccountStatus('Active')}
                className="px-3 py-1.5 rounded-xl bg-emerald-600 text-white hover:bg-emerald-700 text-xs font-bold transition"
              >
                Activate Account
              </button>
            )}

            {student.accountStatus === 'Locked' && (
              <button
                type="button"
                onClick={handleUnlockAccount}
                className="px-3 py-1.5 rounded-xl bg-blue-600 text-white hover:bg-blue-700 text-xs font-bold transition flex items-center gap-1"
              >
                <Unlock size={14} /> Unlock Account
              </button>
            )}
          </div>
        </div>

        {/* ─────────────────────────────────────────────────────────────
            DEDICATED ACCOUNT & SECURITY CARD (ADMIN PASSWORD VISIBILITY)
        ───────────────────────────────────────────────────────────── */}
        <div className="bg-white rounded-3xl p-6 sm:p-7 border border-gray-100 shadow-sm space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-gray-100 pb-4">
            <div>
              <h3 className="text-sm font-black text-gray-900 flex items-center gap-2">
                <ShieldCheck size={18} className="text-blue-600" /> Account Security & Password Management
              </h3>
              <p className="text-xs text-gray-400 mt-0.5">
                Authorized administrators can view or reset student passwords via a 4-digit Security PIN.
              </p>
            </div>
            <span className="text-[11px] text-gray-400 font-mono">
              Last Password Update: {student.lastPasswordChange ? new Date(student.lastPasswordChange).toLocaleString() : 'Initial'}
            </span>
          </div>

          {/* Key Metrics */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
            <div className="p-3.5 rounded-2xl bg-gray-50 border border-gray-100">
              <p className="text-[10px] font-bold text-gray-400 uppercase">Account Status</p>
              <p className="font-extrabold text-gray-800 mt-1">{student.accountStatus || 'Active'}</p>
            </div>

            <div className="p-3.5 rounded-2xl bg-gray-50 border border-gray-100">
              <p className="text-[10px] font-bold text-gray-400 uppercase">Password Status</p>
              <p className="font-extrabold text-gray-800 mt-1">
                {student.isTemporaryPassword ? 'Temporary Password' : 'Permanent Password'}
              </p>
            </div>

            <div className="p-3.5 rounded-2xl bg-gray-50 border border-gray-100">
              <p className="text-[10px] font-bold text-gray-400 uppercase">First Login Policy</p>
              <p className="font-extrabold text-gray-800 mt-1">
                {student.passwordMustChange ? 'Change Required' : 'Completed / Normal'}
              </p>
            </div>

            <div className="p-3.5 rounded-2xl bg-gray-50 border border-gray-100">
              <p className="text-[10px] font-bold text-gray-400 uppercase">Failed Logins</p>
              <p className="font-extrabold text-gray-800 mt-1">
                {student.failedLoginAttempts || 0} / 5 attempts
              </p>
            </div>
          </div>

          {/* Primary Action Buttons: Show Password & Reset Password */}
          <div className="pt-1 flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={handleInitiatePasswordReveal}
              className="px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs transition shadow-sm flex items-center gap-2"
            >
              <Eye size={15} /> Show Password
            </button>

            <button
              type="button"
              onClick={() => {
                setResetResultCredentials(null);
                setResetModal(true);
              }}
              className="px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs transition shadow-sm flex items-center gap-2"
            >
              <RotateCw size={14} /> Generate New Password
            </button>

            <button
              type="button"
              disabled={passActionLoading}
              onClick={handleForcePasswordChange}
              className="px-4 py-2.5 rounded-xl border border-gray-200 hover:bg-gray-50 text-gray-700 font-bold text-xs transition"
            >
              Force Password Change At Next Login
            </button>
          </div>

          <div className="p-3 rounded-xl bg-blue-50/60 border border-blue-100 text-[11px] text-blue-900 flex items-start gap-2">
            <ShieldAlert size={15} className="text-blue-600 shrink-0 mt-0.5" />
            <span>
              <strong>How it works:</strong> Passwords are verified with one-way bcrypt hashes. A separate AES-256-GCM encrypted copy can be viewed only by admins who verify their individual 4-digit Security PIN; every reveal is audit-logged and auto-hides after 30 seconds. Copies are created when a password is set or on the student&apos;s next login.
            </span>
          </div>
        </div>

        {/* ─────────────────────────────────────────────────────────────
            MODAL 1: 4-DIGIT SECURITY PIN VERIFICATION & PASSWORD REVEAL
        ───────────────────────────────────────────────────────────── */}
        {showPinModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
            <div className="w-full max-w-md bg-white rounded-3xl shadow-2xl p-6 sm:p-7 border border-gray-100">
              <div className="flex items-center justify-between border-b border-gray-100 pb-3 mb-4">
                <h3 className="text-base font-black text-gray-900 flex items-center gap-2">
                  <KeyRound size={18} className="text-blue-600" /> Admin Security Verification
                </h3>
                <button
                  type="button"
                  onClick={handleCloseRevealModal}
                  className="text-gray-400 hover:text-gray-600 text-lg font-bold"
                >
                  ✕
                </button>
              </div>

              {!revealedPassword && !revealUnavailable ? (
                <form onSubmit={handleVerifyPinAndReveal} className="space-y-4">
                  <p className="text-xs text-gray-500">
                    Enter your confidential <strong>4-digit Admin Security PIN</strong> to decrypt and view this student&apos;s current password.
                  </p>

                  {pinError && (
                    <div className="p-3 rounded-xl bg-red-50 text-red-600 text-xs font-semibold border border-red-200">
                      {pinError}
                    </div>
                  )}

                  <div>
                    <label className="block text-xs font-bold text-gray-700 mb-1.5">
                      4-Digit Security PIN
                    </label>
                    <input
                      type="password"
                      maxLength={4}
                      autoFocus
                      required
                      placeholder="••••"
                      value={adminPin}
                      onChange={(e) => setAdminPin(e.target.value.replace(/\D/g, ''))}
                      className="w-full text-center tracking-[12px] text-2xl font-mono py-3 rounded-xl border border-gray-200 bg-gray-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>

                  <div className="flex justify-end gap-2 pt-2">
                    <button
                      type="button"
                      onClick={handleCloseRevealModal}
                      className="px-4 py-2 rounded-xl border border-gray-200 text-xs font-bold text-gray-600 hover:bg-gray-50"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      disabled={pinLoading || adminPin.length !== 4}
                      className="px-5 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold transition disabled:opacity-50"
                    >
                      {pinLoading ? 'Verifying...' : 'Verify & Reveal'}
                    </button>
                  </div>
                </form>
              ) : revealUnavailable ? (
                <div className="space-y-4 text-xs">
                  <div className="p-4 rounded-2xl bg-amber-50 border border-amber-200 text-amber-900 space-y-2">
                    <p className="font-bold flex items-center gap-1.5 text-amber-800">
                      <AlertTriangle size={15} /> Password Visibility Unavailable
                    </p>
                    <p>
                      Password visibility is unavailable for this account because it was created prior to the dual-storage encryption architecture.
                    </p>
                    <p className="font-semibold text-amber-800">
                      Reset the password to enable secure password visibility for this student.
                    </p>
                  </div>

                  <div className="flex justify-end gap-2 pt-2">
                    <button
                      type="button"
                      onClick={handleCloseRevealModal}
                      className="px-4 py-2 rounded-xl border border-gray-200 text-xs font-bold text-gray-600"
                    >
                      Close
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        handleCloseRevealModal();
                        setResetResultCredentials(null);
                        setResetModal(true);
                      }}
                      className="px-4 py-2 rounded-xl bg-blue-600 text-white text-xs font-bold hover:bg-blue-700"
                    >
                      Reset Password Now
                    </button>
                  </div>
                </div>
              ) : (
                /* REVEALED PASSWORD VIEW (WITH 30s COUNTDOWN) */
                <div className="space-y-4">
                  <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-950 space-y-3">
                    <div className="flex items-center justify-between text-xs font-bold text-emerald-800">
                      <span>Decrypted Student Password</span>
                      <span className="flex items-center gap-1 font-mono text-red-600 bg-white px-2 py-0.5 rounded-full border border-red-200">
                        <Clock size={12} /> Auto-hiding in {countdown}s
                      </span>
                    </div>

                    {/* Password Display Box */}
                    <div className="flex items-center justify-between bg-white px-3.5 py-3 rounded-xl border border-emerald-300 font-mono text-sm">
                      <span className="font-extrabold text-gray-900 tracking-wider">
                        {showRevealedPassword ? revealedPassword : '••••••••••••'}
                      </span>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => setShowRevealedPassword(!showRevealedPassword)}
                          className="text-gray-400 hover:text-gray-700 transition"
                          title={showRevealedPassword ? 'Mask password' : 'Show password'}
                        >
                          {showRevealedPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            navigator.clipboard.writeText(revealedPassword || '');
                            setRevealedCopied(true);
                            setTimeout(() => setRevealedCopied(false), 2000);
                          }}
                          className="text-emerald-700 hover:text-emerald-900 transition flex items-center gap-1 text-xs font-bold"
                          title="Copy password"
                        >
                          {revealedCopied ? <Check size={16} /> : <Copy size={16} />}
                          {revealedCopied ? 'Copied' : 'Copy'}
                        </button>
                      </div>
                    </div>

                    <div className="w-full bg-emerald-200 h-1 rounded-full overflow-hidden">
                      <div
                        className="bg-emerald-600 h-full transition-all duration-1000"
                        style={{ width: `${(countdown / 30) * 100}%` }}
                      />
                    </div>
                  </div>

                  <div className="flex justify-end pt-1">
                    <button
                      type="button"
                      onClick={handleCloseRevealModal}
                      className="px-5 py-2 rounded-xl bg-gray-900 text-white text-xs font-bold hover:bg-black"
                    >
                      Hide & Close
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        {/* ─────────────────────────────────────────────────────────────
            MODAL 2: SETUP 4-DIGIT ADMIN SECURITY PIN
        ───────────────────────────────────────────────────────────── */}
        {showPinSetupModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
            <div className="w-full max-w-md bg-white rounded-3xl shadow-2xl p-6 sm:p-7 border border-gray-100">
              <h3 className="text-base font-black text-gray-900 flex items-center gap-2 mb-1">
                <ShieldAlert size={18} className="text-blue-600" /> Set Up 4-Digit Security PIN
              </h3>
              <p className="text-xs text-gray-500 mb-4">
                You must configure an individual 4-digit Security PIN before you can view student passwords.
              </p>

              {pinSetupError && (
                <div className="mb-4 p-3 rounded-xl bg-red-50 text-red-600 text-xs font-medium border border-red-200">
                  {pinSetupError}
                </div>
              )}
              {pinSetupSuccess && (
                <div className="mb-4 p-3 rounded-xl bg-emerald-50 text-emerald-700 text-xs font-bold border border-emerald-200">
                  {pinSetupSuccess}
                </div>
              )}

              <form onSubmit={handleSetupPin} className="space-y-3.5 text-xs">
                <div>
                  <label className="block font-bold text-gray-700 mb-1">Current Admin Login Password *</label>
                  <input
                    type="password"
                    required
                    placeholder="Enter current password (default: 9623)"
                    value={adminCurrentPassword}
                    onChange={(e) => setAdminCurrentPassword(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-gray-200 bg-gray-50 text-xs"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block font-bold text-gray-700 mb-1">New 4-Digit PIN *</label>
                    <input
                      type="password"
                      maxLength={4}
                      required
                      placeholder="••••"
                      value={newPin}
                      onChange={(e) => setNewPin(e.target.value.replace(/\D/g, ''))}
                      className="w-full text-center tracking-widest font-mono text-base py-2 rounded-xl border border-gray-200 bg-gray-50"
                    />
                  </div>

                  <div>
                    <label className="block font-bold text-gray-700 mb-1">Confirm 4-Digit PIN *</label>
                    <input
                      type="password"
                      maxLength={4}
                      required
                      placeholder="••••"
                      value={confirmPin}
                      onChange={(e) => setConfirmPin(e.target.value.replace(/\D/g, ''))}
                      className="w-full text-center tracking-widest font-mono text-base py-2 rounded-xl border border-gray-200 bg-gray-50"
                    />
                  </div>
                </div>

                <div className="flex justify-end gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => setShowPinSetupModal(false)}
                    className="px-4 py-2 rounded-xl border border-gray-200 text-xs font-bold text-gray-600"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={pinLoading || newPin.length !== 4}
                    className="px-5 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold transition disabled:opacity-50"
                  >
                    {pinLoading ? 'Saving PIN...' : 'Save Security PIN'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* ─────────────────────────────────────────────────────────────
            MODAL 3: RESET PASSWORD MODAL (TEMPORARY OR PERMANENT)
        ───────────────────────────────────────────────────────────── */}
        {resetModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
            <div className="w-full max-w-lg bg-white rounded-3xl shadow-2xl p-6 sm:p-7 border border-gray-100 max-h-[90vh] overflow-y-auto">
              <h3 className="text-base font-black text-gray-900 flex items-center gap-2 mb-1">
                <RotateCw size={18} className="text-blue-600" /> Reset Student Password
              </h3>
              <p className="text-xs text-gray-500 mb-4">
                Assign a newly generated or custom password to <strong>{student.fullName}</strong>.
              </p>

              {resetResultCredentials ? (
                <div className="space-y-4">
                  <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-950 text-xs space-y-2">
                    <p className="font-extrabold text-emerald-800 text-sm">Password Reset Successful!</p>
                    <p>New credentials have been securely hashed and encrypted:</p>
                    <div className="p-3 rounded-xl bg-white border border-emerald-200 font-mono text-xs space-y-1">
                      <p><strong>Email:</strong> {student.email}</p>
                      <p><strong>Phone:</strong> {student.phone}</p>
                      <p>
                        <strong>New Password:</strong>{' '}
                        <span className="bg-amber-100 px-1.5 py-0.5 rounded text-amber-900 font-bold">
                          {resetResultCredentials.password}
                        </span>
                      </p>
                      <p>
                        <strong>Password Type:</strong>{' '}
                        <span className="capitalize">{resetResultCredentials.type}</span>
                        {resetResultCredentials.isTemporary && ' (Student must change at next login)'}
                      </p>
                    </div>
                  </div>

                  <div className="flex justify-end gap-2 pt-2">
                    <button
                      type="button"
                      onClick={() => {
                        const text = `StudyAxis Password Reset\nAccount: ${student.email}\nNew Password: ${resetResultCredentials.password}\nType: ${resetResultCredentials.type}`;
                        navigator.clipboard.writeText(text);
                        setResetCopied(true);
                        setTimeout(() => setResetCopied(false), 2500);
                      }}
                      className="px-4 py-2 rounded-xl border border-gray-200 text-xs font-bold text-gray-700 hover:bg-gray-50 flex items-center gap-1.5"
                    >
                      {resetCopied ? <Check size={14} className="text-emerald-600" /> : <Copy size={14} />}
                      {resetCopied ? 'Copied' : 'Copy Credentials'}
                    </button>
                    <button
                      type="button"
                      onClick={() => setResetModal(false)}
                      className="px-5 py-2 rounded-xl bg-blue-600 text-white text-xs font-bold hover:bg-blue-700"
                    >
                      Done
                    </button>
                  </div>
                </div>
              ) : (
                <form onSubmit={handleResetPasswordSubmit} className="space-y-4 text-xs">
                  {/* Select Password Type */}
                  <div>
                    <label className="block font-bold text-gray-700 mb-2">Select Password Type *</label>
                    <div className="grid grid-cols-2 gap-3">
                      <label
                        className={`p-3 rounded-xl border cursor-pointer flex flex-col gap-1 transition ${
                          resetPasswordType === 'temporary'
                            ? 'border-blue-600 bg-blue-50/50 text-blue-900'
                            : 'border-gray-200 hover:bg-gray-50'
                        }`}
                      >
                        <div className="flex items-center justify-between">
                          <span className="font-extrabold">Option A: Temporary</span>
                          <input
                            type="radio"
                            name="resetType"
                            checked={resetPasswordType === 'temporary'}
                            onChange={() => setResetPasswordType('temporary')}
                            className="text-blue-600"
                          />
                        </div>
                        <span className="text-[10px] text-gray-500">
                          Student must change password during their first login.
                        </span>
                      </label>

                      <label
                        className={`p-3 rounded-xl border cursor-pointer flex flex-col gap-1 transition ${
                          resetPasswordType === 'permanent'
                            ? 'border-blue-600 bg-blue-50/50 text-blue-900'
                            : 'border-gray-200 hover:bg-gray-50'
                        }`}
                      >
                        <div className="flex items-center justify-between">
                          <span className="font-extrabold">Option B: Permanent</span>
                          <input
                            type="radio"
                            name="resetType"
                            checked={resetPasswordType === 'permanent'}
                            onChange={() => setResetPasswordType('permanent')}
                            className="text-blue-600"
                          />
                        </div>
                        <span className="text-[10px] text-gray-500">
                          Password remains active without forced replacement.
                        </span>
                      </label>
                    </div>
                  </div>

                  {/* Password Entry Method */}
                  <div className="p-3 rounded-2xl bg-gray-50 border border-gray-100 space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-gray-700">Password Generation</span>
                      <button
                        type="button"
                        onClick={() => {
                          const next = !autoGenResetPassword;
                          setAutoGenResetPassword(next);
                          if (!next) {
                            setCustomPasswordInput(`SA@${Math.floor(100000 + Math.random() * 900000)}`);
                          }
                        }}
                        className="text-blue-600 font-bold text-[11px] hover:underline"
                      >
                        {autoGenResetPassword ? 'Custom Password' : 'Auto-Generate Password'}
                      </button>
                    </div>

                    {autoGenResetPassword ? (
                      <p className="text-[11px] text-gray-500">
                        A secure, cryptographically random password (e.g. <code>SA@849201</code>) will be generated automatically and shown upon confirmation.
                      </p>
                    ) : (
                      <div className="relative">
                        <input
                          type={showResetInput ? 'text' : 'password'}
                          required
                          placeholder="Enter new password (min 6 characters)"
                          value={customPasswordInput}
                          onChange={(e) => setCustomPasswordInput(e.target.value)}
                          className="w-full px-3 py-2 pr-10 rounded-xl border border-gray-200 bg-white"
                        />
                        <button
                          type="button"
                          onClick={() => setShowResetInput(!showResetInput)}
                          className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-700"
                        >
                          {showResetInput ? <EyeOff size={14} /> : <Eye size={14} />}
                        </button>
                      </div>
                    )}
                  </div>

                  <div className="flex justify-end gap-2 pt-2">
                    <button
                      type="button"
                      onClick={() => setResetModal(false)}
                      className="px-4 py-2 rounded-xl border border-gray-200 text-xs font-bold text-gray-600"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      disabled={resetModalLoading}
                      className="px-5 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold transition disabled:opacity-50"
                    >
                      {resetModalLoading ? 'Resetting...' : 'Confirm Reset Password'}
                    </button>
                  </div>
                </form>
              )}
            </div>
          </div>
        )}

        {/* ─────────────────────────────────────────────────────────────
            360° SUBSECTIONS TABS
        ───────────────────────────────────────────────────────────── */}
        <div className="flex gap-2 overflow-x-auto pb-1 border-b border-gray-200 text-xs font-bold text-gray-500">
          {[
            { key: 'profile', label: 'Full Profile' },
            { key: 'saved', label: `Saved Items (${savedColleges.length + savedCourses.length})` },
            { key: 'enquiries', label: `Enquiries (${enquiries.length})` },
            { key: 'applications', label: `Applications (${applications.length})` },
            { key: 'documents', label: `Documents (${documents.length})` },
            { key: 'audit', label: `Audit Log (${auditLogs.length})` },
          ].map((tab) => (
            <button
              key={tab.key}
              type="button"
              onClick={() => setActiveTab(tab.key as any)}
              className={`px-4 py-2.5 rounded-t-xl transition whitespace-nowrap ${
                activeTab === tab.key
                  ? 'border-b-2 border-blue-600 text-blue-600 font-black'
                  : 'hover:text-gray-900'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Tab 1: Profile */}
        {activeTab === 'profile' && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5 text-xs">
            {/* Personal Details */}
            <div className="bg-white p-6 rounded-3xl border border-gray-100 shadow-sm space-y-3">
              <h4 className="font-black text-gray-900 border-b border-gray-100 pb-2">Personal Information</h4>
              <div className="grid grid-cols-2 gap-2 text-gray-600">
                <p><strong>DOB:</strong> {student.personalProfile?.dateOfBirth || 'Not specified'}</p>
                <p><strong>Gender:</strong> {student.personalProfile?.gender || 'Not specified'}</p>
                <p><strong>Nationality:</strong> {student.personalProfile?.nationality || 'Indian'}</p>
                <p><strong>Category:</strong> {student.personalProfile?.category || 'General'}</p>
                <p className="col-span-2"><strong>City / Address:</strong> {student.address?.city || ''} {student.address?.street || ''} {student.address?.pincode || ''}</p>
              </div>
            </div>

            {/* Academic Details */}
            <div className="bg-white p-6 rounded-3xl border border-gray-100 shadow-sm space-y-3">
              <h4 className="font-black text-gray-900 border-b border-gray-100 pb-2">Academic Qualifications</h4>
              <div className="space-y-2 text-gray-600">
                <p><strong>10th Board:</strong> {student.academicProfile?.tenthBoard || 'N/A'} ({student.academicProfile?.tenthMarks || 'N/A'})</p>
                <p><strong>12th Board:</strong> {student.academicProfile?.twelfthBoard || 'N/A'} - {student.academicProfile?.twelfthStream || 'N/A'} ({student.academicProfile?.twelfthMarks || 'N/A'})</p>
                <p><strong>Entrance Exam:</strong> {student.academicProfile?.entranceExamName || 'N/A'} - {student.academicProfile?.entranceExamScore || 'N/A'}</p>
                <p><strong>Course Preferences:</strong> {student.preferences?.preferredCourse || 'Not set'}</p>
              </div>
            </div>
          </div>
        )}

        {/* Tab 2: Saved Items */}
        {activeTab === 'saved' && (
          <div className="space-y-4">
            <h4 className="text-sm font-bold text-gray-800">Shortlisted Colleges ({savedColleges.length})</h4>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {savedColleges.map((c: any) => (
                <div key={c._id} className="p-3 bg-white rounded-2xl border border-gray-200">
                  <p className="font-bold text-gray-900">{c.name}</p>
                  <p className="text-[11px] text-gray-500">{c.city}</p>
                </div>
              ))}
            </div>

            <h4 className="text-sm font-bold text-gray-800 pt-2">Shortlisted Courses ({savedCourses.length})</h4>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {savedCourses.map((crs: any) => (
                <div key={crs._id} className="p-3 bg-white rounded-2xl border border-gray-200">
                  <p className="font-bold text-gray-900">{crs.name}</p>
                  <p className="text-[11px] text-gray-500">{crs.degreeType || 'Degree'}</p>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Tab 3: Enquiries */}
        {activeTab === 'enquiries' && (
          <div className="bg-white rounded-2xl border border-gray-100 overflow-hidden shadow-sm">
            <table className="w-full text-xs text-left">
              <thead className="bg-gray-50 font-bold text-gray-500 border-b border-gray-100">
                <tr>
                  <th className="p-3">Course / Subject</th>
                  <th className="p-3">Location / College</th>
                  <th className="p-3">Status</th>
                  <th className="p-3">Date</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {enquiries.length === 0 ? (
                  <tr><td colSpan={4} className="p-6 text-center text-gray-400">No enquiries submitted yet.</td></tr>
                ) : enquiries.map((enq) => (
                  <tr key={enq._id} className="hover:bg-gray-50">
                    <td className="p-3 font-bold text-gray-800">{enq.course || 'General Enquiry'}</td>
                    <td className="p-3 text-gray-500">{enq.college || enq.location || 'India'}</td>
                    <td className="p-3">
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-blue-100 text-blue-800">
                        {enq.status}
                      </span>
                    </td>
                    <td className="p-3 text-gray-400">{new Date(enq.createdAt).toLocaleDateString()}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Tab 4: Applications */}
        {activeTab === 'applications' && (
          <div className="bg-white rounded-2xl border border-gray-100 overflow-hidden shadow-sm">
            <table className="w-full text-xs text-left">
              <thead className="bg-gray-50 font-bold text-gray-500 border-b border-gray-100">
                <tr>
                  <th className="p-3">Application #</th>
                  <th className="p-3">College</th>
                  <th className="p-3">Course</th>
                  <th className="p-3">Status</th>
                  <th className="p-3">Submission Date</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {applications.length === 0 ? (
                  <tr><td colSpan={5} className="p-6 text-center text-gray-400">No official applications recorded.</td></tr>
                ) : applications.map((app) => (
                  <tr key={app._id} className="hover:bg-gray-50">
                    <td className="p-3 font-mono font-bold text-blue-600">{app.applicationNumber}</td>
                    <td className="p-3 font-bold text-gray-800">{app.college?.name || app.collegeName || 'N/A'}</td>
                    <td className="p-3 text-gray-600">{app.course || 'N/A'}</td>
                    <td className="p-3">
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-800">
                        {app.status}
                      </span>
                    </td>
                    <td className="p-3 text-gray-400">{new Date(app.createdAt).toLocaleDateString()}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Tab 5: Documents */}
        {activeTab === 'documents' && (
          <div className="bg-white rounded-2xl border border-gray-100 overflow-hidden shadow-sm">
            <table className="w-full text-xs text-left">
              <thead className="bg-gray-50 font-bold text-gray-500 border-b border-gray-100">
                <tr>
                  <th className="p-3">Document Category</th>
                  <th className="p-3">Status</th>
                  <th className="p-3">Upload Date</th>
                  <th className="p-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {documents.length === 0 ? (
                  <tr><td colSpan={4} className="p-6 text-center text-gray-400">No private documents uploaded yet.</td></tr>
                ) : documents.map((doc) => (
                  <tr key={doc._id} className="hover:bg-gray-50">
                    <td className="p-3 font-bold text-gray-800">{doc.category}</td>
                    <td className="p-3">
                      <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                        doc.verificationStatus === 'Verified' ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'
                      }`}>
                        {doc.verificationStatus}
                      </span>
                    </td>
                    <td className="p-3 text-gray-400">{new Date(doc.createdAt).toLocaleDateString()}</td>
                    <td className="p-3 text-right">
                      <a href={doc.fileUrl} target="_blank" rel="noreferrer" className="text-blue-600 font-bold hover:underline">
                        View Document
                      </a>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Tab 6: Audit Log */}
        {activeTab === 'audit' && (
          <div className="bg-white rounded-2xl border border-gray-100 overflow-hidden shadow-sm">
            <table className="w-full text-xs text-left">
              <thead className="bg-gray-50 font-bold text-gray-500 border-b border-gray-100">
                <tr>
                  <th className="p-3">Event Type</th>
                  <th className="p-3">Initiated By</th>
                  <th className="p-3">Actor / Admin</th>
                  <th className="p-3">Date & Time</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 font-mono">
                {auditLogs.length === 0 ? (
                  <tr><td colSpan={4} className="p-6 text-center text-gray-400 font-sans">No audit events logged yet.</td></tr>
                ) : auditLogs.map((log) => (
                  <tr key={log._id} className="hover:bg-gray-50">
                    <td className="p-3 font-bold text-gray-800">{log.eventType}</td>
                    <td className="p-3 capitalize">{log.initiatedBy}</td>
                    <td className="p-3 text-gray-500">{log.adminName || 'Self / System'}</td>
                    <td className="p-3 text-gray-400">{new Date(log.createdAt).toLocaleString()}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </AdminLayout>
  );
}
