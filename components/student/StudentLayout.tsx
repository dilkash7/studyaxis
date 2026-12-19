'use client';
import { useState, useEffect, ReactNode } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
  GraduationCap,
  LayoutDashboard,
  User,
  BookOpen,
  Bookmark,
  FileText,
  Compass,
  FolderLock,
  Bell,
  Settings,
  LogOut,
  Building2,
  Menu,
  X,
  Search,
  CheckCircle2,
  ChevronRight,
  ShieldCheck,
} from 'lucide-react';
import axios from 'axios';

interface StudentLayoutProps {
  children: ReactNode;
  title?: string;
}

export default function StudentLayout({ children, title }: StudentLayoutProps) {
  const pathname = usePathname();
  const router = useRouter();
  const [student, setStudent] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [mobileDrawerOpen, setMobileDrawerOpen] = useState(false);
  const [showLogoutModal, setShowLogoutModal] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);

  useEffect(() => {
    const token = typeof window !== 'undefined' ? localStorage.getItem('studentToken') : null;
    if (!token) {
      router.push('/student/login');
      return;
    }

    axios
      .get('/api/student/auth/me', { headers: { Authorization: `Bearer ${token}` } })
      .then((res) => {
        setStudent(res.data.student);
        setLoading(false);
      })
      .catch(() => {
        localStorage.removeItem('studentToken');
        router.push('/student/login');
      });
  }, [router]);

  const handleLogout = async () => {
    setLoggingOut(true);
    try {
      const token = localStorage.getItem('studentToken');
      if (token) {
        await axios.post('/api/student/auth/logout', {}, { headers: { Authorization: `Bearer ${token}` } });
      }
    } catch {
      // Ignored
    } finally {
      localStorage.removeItem('studentToken');
      router.push('/student');
    }
  };

  const navItems = [
    { label: 'Overview', href: '/student/dashboard', icon: LayoutDashboard },
    { label: 'My Profile', href: '/student/profile', icon: User },
    { label: 'Colleges', href: '/student/colleges', icon: Building2 },
    { label: 'Courses', href: '/student/courses', icon: BookOpen },
    { label: 'Saved Items', href: '/student/saved', icon: Bookmark },
  ];

  const admissionsItems = [
    { label: 'My Enquiries', href: '/student/enquiries', icon: FileText },
    { label: 'Counselling', href: '/student/counselling', icon: Compass },
    { label: 'My Applications', href: '/student/applications', icon: Bookmark },
    { label: 'Documents', href: '/student/documents', icon: FolderLock },
  ];

  const accountItems = [
    { label: 'Settings', href: '/student/settings', icon: Settings },
  ];

  const bottomNavItems = [
    { label: 'Home', href: '/student/dashboard', icon: LayoutDashboard },
    { label: 'Colleges', href: '/student/colleges', icon: Building2 },
    { label: 'Courses', href: '/student/courses', icon: BookOpen },
    { label: 'Applications', href: '/student/applications', icon: Bookmark },
    { label: 'Profile', href: '/student/profile', icon: User },
  ];

  if (loading) {
    return (
      <div className="min-h-screen bg-[#F5F7FA] flex items-center justify-center">
        <div className="w-10 h-10 border-4 border-[#ECAA22] border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  const initial = student?.fullName ? student.fullName[0].toUpperCase() : 'S';

  return (
    <div className="min-h-screen bg-[#F5F7FA] text-slate-800 flex flex-col md:flex-row">
      {/* ─────────────────────────────────────────────────────────────
          DESKTOP SIDEBAR (Fixed Left, Dark Navy #10264A)
      ───────────────────────────────────────────────────────────── */}
      <aside className="hidden md:flex flex-col w-64 bg-[#10264A] text-white shrink-0 sticky top-0 h-screen overflow-y-auto border-r border-[#1a3865] z-30">
        {/* Brand Header */}
        <div className="p-6 border-b border-[#1d3c6c] flex items-center gap-3">
          <div className="w-9 h-9 rounded-full bg-[#ECAA22] flex items-center justify-center text-[#10264A] font-bold shadow-md">
            <GraduationCap size={20} />
          </div>
          <div>
            <div className="text-lg font-black tracking-tight text-white leading-none">
              STUDY<span className="text-[#ECAA22]">AXIS</span>
            </div>
            <span className="text-[10px] uppercase font-bold tracking-wider text-amber-300/80">
              Student Portal
            </span>
          </div>
        </div>

        {/* Sidebar Nav Items */}
        <div className="flex-1 px-4 py-5 space-y-6">
          {/* Main Navigation */}
          <div>
            <p className="px-3 text-[10px] font-black uppercase tracking-wider text-slate-400 mb-2">
              Main Menu
            </p>
            <div className="space-y-1">
              {navItems.map((item) => {
                const Icon = item.icon;
                const active = pathname === item.href;
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-bold transition ${
                      active
                        ? 'bg-[#ECAA22] text-[#10264A] shadow-md shadow-amber-500/20'
                        : 'text-slate-300 hover:bg-white/10 hover:text-white'
                    }`}
                  >
                    <Icon size={16} />
                    <span>{item.label}</span>
                  </Link>
                );
              })}
            </div>
          </div>

          {/* Admissions Section */}
          <div>
            <p className="px-3 text-[10px] font-black uppercase tracking-wider text-slate-400 mb-2">
              Admissions
            </p>
            <div className="space-y-1">
              {admissionsItems.map((item) => {
                const Icon = item.icon;
                const active = pathname === item.href;
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-bold transition ${
                      active
                        ? 'bg-[#ECAA22] text-[#10264A] shadow-md shadow-amber-500/20'
                        : 'text-slate-300 hover:bg-white/10 hover:text-white'
                    }`}
                  >
                    <Icon size={16} />
                    <span>{item.label}</span>
                  </Link>
                );
              })}
            </div>
          </div>

          {/* Account Section */}
          <div>
            <p className="px-3 text-[10px] font-black uppercase tracking-wider text-slate-400 mb-2">
              Account
            </p>
            <div className="space-y-1">
              {accountItems.map((item) => {
                const Icon = item.icon;
                const active = pathname === item.href;
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-bold transition ${
                      active
                        ? 'bg-[#ECAA22] text-[#10264A] shadow-md shadow-amber-500/20'
                        : 'text-slate-300 hover:bg-white/10 hover:text-white'
                    }`}
                  >
                    <Icon size={16} />
                    <span>{item.label}</span>
                  </Link>
                );
              })}

              <button
                type="button"
                onClick={() => setShowLogoutModal(true)}
                className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-bold text-red-300 hover:bg-red-500/10 hover:text-red-200 transition text-left cursor-pointer"
              >
                <LogOut size={16} />
                <span>Logout</span>
              </button>
            </div>
          </div>
        </div>

        {/* User Mini Bar in Sidebar */}
        <div className="p-4 border-t border-[#1d3c6c] bg-[#0c1e3a]/60 flex items-center gap-3">
          <div className="w-9 h-9 rounded-full bg-[#ECAA22] text-[#10264A] flex items-center justify-center font-black text-sm shrink-0">
            {initial}
          </div>
          <div className="truncate flex-1">
            <p className="text-xs font-bold text-white truncate">{student?.fullName}</p>
            <p className="text-[10px] text-slate-400 truncate">{student?.email}</p>
          </div>
        </div>
      </aside>

      {/* ─────────────────────────────────────────────────────────────
          MAIN CONTENT AREA
      ───────────────────────────────────────────────────────────── */}
      <div className="flex-1 flex flex-col min-w-0 pb-20 md:pb-8">
        {/* Top Header */}
        <header className="bg-white border-b border-slate-200 sticky top-0 z-20 px-4 sm:px-8 py-3.5 flex items-center justify-between shadow-xs">
          {/* Mobile brand & hamburger */}
          <div className="flex items-center gap-3 md:hidden">
            <button
              type="button"
              onClick={() => setMobileDrawerOpen(true)}
              className="p-1.5 rounded-lg text-slate-600 hover:bg-slate-100"
            >
              <Menu size={22} />
            </button>
            <div className="flex items-center gap-1.5">
              <div className="w-7 h-7 rounded-full bg-[#10264A] flex items-center justify-center text-[#ECAA22] font-bold">
                <GraduationCap size={15} />
              </div>
              <span className="text-base font-black text-[#10264A]">
                STUDY<span className="text-[#ECAA22]">AXIS</span>
              </span>
            </div>
          </div>

          {/* Desktop Title / Search */}
          <div className="hidden md:flex items-center gap-4 flex-1 max-w-md">
            <h1 className="text-lg font-black text-[#10264A] tracking-tight whitespace-nowrap">
              {title || 'Student Portal'}
            </h1>
          </div>

          {/* Header Right Actions */}
          <div className="flex items-center gap-3">
            {/* Notification Bell */}
            <Link
              href="/student/settings"
              className="relative p-2 rounded-full text-slate-500 hover:text-[#10264A] hover:bg-slate-100 transition"
              title="Notifications"
            >
              <Bell size={18} />
              <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-red-500" />
            </Link>

            {/* User Pill */}
            <Link
              href="/student/profile"
              className="flex items-center gap-2 pl-2 pr-3 py-1 rounded-full bg-slate-100 hover:bg-slate-200/80 transition"
            >
              <div className="w-7 h-7 rounded-full bg-[#10264A] text-white flex items-center justify-center font-bold text-xs">
                {initial}
              </div>
              <span className="hidden sm:inline text-xs font-bold text-slate-700 max-w-[120px] truncate">
                {student?.fullName?.split(' ')[0]}
              </span>
            </Link>
          </div>
        </header>

        {/* Page Content */}
        <main className="p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto">
          {children}
        </main>
      </div>

      {/* ─────────────────────────────────────────────────────────────
          MOBILE BOTTOM NAVIGATION (5 Items, Sticky Bottom)
      ───────────────────────────────────────────────────────────── */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 bg-white border-t border-slate-200 z-30 flex items-center justify-around py-2 px-1 shadow-lg">
        {bottomNavItems.map((item) => {
          const Icon = item.icon;
          const active = pathname === item.href;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex flex-col items-center gap-1 py-1 px-2 rounded-xl transition ${
                active ? 'text-[#ECAA22] font-black' : 'text-slate-500 hover:text-slate-900 font-semibold'
              }`}
            >
              <Icon size={20} strokeWidth={active ? 2.5 : 2} />
              <span className="text-[10px] leading-none">{item.label}</span>
            </Link>
          );
        })}
      </nav>

      {/* ─────────────────────────────────────────────────────────────
          MOBILE DRAWER (Slide-out Navigation for Extra Pages)
      ───────────────────────────────────────────────────────────── */}
      {mobileDrawerOpen && (
        <div className="fixed inset-0 z-50 md:hidden flex">
          <div
            className="fixed inset-0 bg-black/50 backdrop-blur-xs transition-opacity"
            onClick={() => setMobileDrawerOpen(false)}
          />
          <div className="relative w-4/5 max-w-xs bg-[#10264A] text-white h-full shadow-2xl flex flex-col p-6 z-10 overflow-y-auto">
            <div className="flex items-center justify-between pb-4 border-b border-[#1d3c6c] mb-6">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-full bg-[#ECAA22] text-[#10264A] flex items-center justify-center font-bold">
                  <GraduationCap size={18} />
                </div>
                <span className="text-lg font-black text-white">
                  STUDY<span className="text-[#ECAA22]">AXIS</span>
                </span>
              </div>
              <button
                type="button"
                onClick={() => setMobileDrawerOpen(false)}
                className="text-slate-400 hover:text-white p-1"
              >
                <X size={20} />
              </button>
            </div>

            <div className="space-y-6 flex-1">
              <div>
                <p className="text-[10px] font-black uppercase text-slate-400 mb-2">Menu</p>
                <div className="space-y-1">
                  {[...navItems, ...admissionsItems, ...accountItems].map((item) => {
                    const Icon = item.icon;
                    const active = pathname === item.href;
                    return (
                      <Link
                        key={item.href}
                        href={item.href}
                        onClick={() => setMobileDrawerOpen(false)}
                        className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-bold transition ${
                          active
                            ? 'bg-[#ECAA22] text-[#10264A]'
                            : 'text-slate-200 hover:bg-white/10'
                        }`}
                      >
                        <Icon size={16} />
                        <span>{item.label}</span>
                      </Link>
                    );
                  })}
                </div>
              </div>

              <div>
                <button
                  type="button"
                  onClick={() => {
                    setMobileDrawerOpen(false);
                    setShowLogoutModal(true);
                  }}
                  className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-bold text-red-300 hover:bg-red-500/10 text-left"
                >
                  <LogOut size={16} />
                  <span>Logout</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ─────────────────────────────────────────────────────────────
          LOGOUT CONFIRMATION MODAL
      ───────────────────────────────────────────────────────────── */}
      {showLogoutModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
          <div className="w-full max-w-sm bg-white rounded-3xl shadow-2xl p-6 text-center border border-slate-100">
            <div className="w-14 h-14 rounded-2xl bg-orange-100 text-orange-600 mx-auto mb-4 flex items-center justify-center">
              <LogOut size={26} />
            </div>

            <h3 className="text-lg font-black text-[#10264A]">Logout from Student Portal?</h3>
            <p className="mt-1.5 text-xs text-slate-500">
              Are you sure you want to log out from your account? You will need to log in again to access your dashboard.
            </p>

            <div className="mt-6 grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setShowLogoutModal(false)}
                className="py-2.5 px-4 rounded-xl border border-slate-200 text-xs font-bold text-slate-600 hover:bg-slate-50 transition"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleLogout}
                disabled={loggingOut}
                className="py-2.5 px-4 rounded-xl bg-[#ECAA22] hover:bg-[#d69919] text-[#10264A] text-xs font-extrabold shadow-md transition"
              >
                {loggingOut ? 'Logging out...' : 'Logout'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
