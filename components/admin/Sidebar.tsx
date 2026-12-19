'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useState, useEffect } from 'react';
import {
  LayoutDashboard,
  LineChart,
  ShieldAlert,
  Users,
  MessageSquareText,
  ClipboardList,
  ListTodo,
  CalendarClock,
  CheckSquare,
  GraduationCap,
  FolderArchive,
  School,
  Building2,
  BookOpen,
  DollarSign,
  Award,
  MapPin,
  Tags,
  FileText,
  Home,
  Newspaper,
  Bell,
  HelpCircle,
  Star,
  Plus,
  MessageCircle,
  Sparkles,
  Send,
  LifeBuoy,
  Bot,
  Image,
  UploadCloud,
  ScanText,
  CreditCard,
  UserCog,
  Settings,
  Palette,
  CalendarDays,
  PhoneCall,
  Wallet,
  FolderArchive as ArchiveIcon,
  OctagonAlert,
  HeartPulse,
  ShieldCheck,
  ChevronLeft,
  ChevronRight,
  ChevronDown,
  LogOut,
  X,
} from 'lucide-react';
import axios from 'axios';

interface AdminPayload {
  role?: string;
  detailedPermissions?: Record<string, boolean>;
  assignedCollegeId?: string;
}

export interface NavLink {
  href: string;
  label: string;
  icon: any;
  permission?: string | null;
  superadminOnly?: boolean;
}

export interface NavWorkspace {
  id: string;
  label: string;
  links: NavLink[];
}

export const WORKSPACES: NavWorkspace[] = [
  {
    id: 'overview',
    label: 'Overview',
    links: [
      { href: '/admin/dashboard', label: 'Dashboard', icon: LayoutDashboard, permission: 'dashboard' },
      { href: '/admin/analytics', label: 'Analytics', icon: LineChart, permission: 'analytics' },
      { href: '/admin/audit-logs', label: 'Audit Logs', icon: ShieldAlert, permission: null, superadminOnly: true },
      { href: '/admin/calendar', label: 'Calendar', icon: CalendarDays, permission: 'calendar' },
    ],
  },
  {
    id: 'admissions',
    label: 'Admissions & CRM',
    links: [
      { href: '/admin/leads', label: 'Leads', icon: Users, permission: 'leads' },
      { href: '/admin/inquiries', label: 'Enquiries', icon: MessageSquareText, permission: null },
      { href: '/admin/follow-ups', label: 'Follow-ups', icon: ListTodo, permission: null },
      { href: '/admin/counselling', label: 'Counselling', icon: CalendarClock, permission: null },
      { href: '/admin/tasks', label: 'Tasks', icon: CheckSquare, permission: null },
      { href: '/admin/applications', label: 'Applications', icon: ClipboardList, permission: null },
      { href: '/admin/counsellors', label: 'Counsellors', icon: PhoneCall, permission: 'counsellors' },
      { href: '/admin/students', label: 'Student Directory', icon: GraduationCap, permission: 'students' },
      { href: '/admin/student-records', label: 'Enrolled Records', icon: FolderArchive, permission: 'studentRecords', superadminOnly: true },
    ],
  },
  {
    id: 'colleges',
    label: 'College Workspace',
    links: [
      { href: '/admin/colleges', label: 'Colleges', icon: School, permission: 'colleges' },
      { href: '/admin/featured-colleges', label: 'Featured Colleges', icon: Star, permission: null },
      { href: '/admin/campuses', label: 'Campuses', icon: Building2, permission: 'campuses' },
      { href: '/admin/courses', label: 'Courses', icon: BookOpen, permission: 'courses' },
      { href: '/admin/fees', label: 'Fees', icon: DollarSign, permission: 'fees' },
      { href: '/admin/fees/templates', label: 'Fee Templates', icon: Palette, permission: 'fees' },
      { href: '/admin/scholarships', label: 'Scholarships', icon: Award, permission: null },
      { href: '/admin/locations', label: 'Locations', icon: MapPin, permission: 'locations' },
      { href: '/admin/categories', label: 'Categories', icon: Tags, permission: 'categories' },
      { href: '/admin/brochures', label: 'Brochures', icon: FileText, permission: 'brochures' },
    ],
  },
  {
    id: 'cms',
    label: 'Website CMS',
    links: [
      { href: '/admin/homepage', label: 'Homepage', icon: Home, permission: null },
      { href: '/admin/blog', label: 'Blogs', icon: Newspaper, permission: null },
      { href: '/admin/notices', label: 'Notices', icon: Bell, permission: null },
      { href: '/admin/faqs', label: 'FAQs', icon: HelpCircle, permission: null },
      { href: '/admin/testimonials', label: 'Testimonials', icon: Star, permission: null },
      { href: '/admin/reviews', label: 'Reviews', icon: MessageCircle, permission: null },
      { href: '/admin/services', label: 'Services', icon: Sparkles, permission: null },
    ],
  },
  {
    id: 'communications',
    label: 'Communications',
    links: [
      { href: '/admin/communications', label: 'Communications Center', icon: Send, permission: null },
      { href: '/admin/notifications', label: 'Notifications', icon: Bell, permission: 'notifications' },
      { href: '/admin/tickets', label: 'Support Tickets', icon: LifeBuoy, permission: null },
      { href: '/admin/chatbot', label: 'Chatbot AI', icon: Bot, permission: 'chatbot' },
    ],
  },
  {
    id: 'tools',
    label: 'Tools & Administration',
    links: [
      { href: '/admin/media', label: 'Media Library', icon: Image, permission: 'media' },
      { href: '/admin/bulk-import', label: 'Bulk Import', icon: UploadCloud, permission: null },
      { href: '/admin/ocr', label: 'OCR & Doc AI', icon: ScanText, permission: null },
      { href: '/admin/payments', label: 'Payments', icon: CreditCard, permission: null },
      { href: '/admin/finance', label: 'Finance', icon: Wallet, permission: 'payments' },
      { href: '/admin/admins', label: 'Team Admins', icon: UserCog, permission: 'admins', superadminOnly: true },
      { href: '/admin/roles', label: 'Roles & Permissions', icon: ShieldCheck, permission: 'roles', superadminOnly: true },
      { href: '/admin/users', label: 'User Accounts', icon: Users, permission: 'students' },
      { href: '/admin/archive', label: 'Archive & Recovery', icon: ArchiveIcon, permission: 'archive' },
      { href: '/admin/failed-operations', label: 'Failed Operations', icon: OctagonAlert, permission: 'failedOperations' },
      { href: '/admin/system-health', label: 'System Health', icon: HeartPulse, permission: 'systemHealth' },
      { href: '/admin/quickadd', label: 'Quick Add', icon: Plus, permission: null },
      { href: '/admin/settings', label: 'Settings', icon: Settings, permission: 'settings' },
    ],
  },
];

interface SidebarProps {
  isMobile?: boolean;
  onClose?: () => void;
}

export default function Sidebar({ isMobile = false, onClose }: SidebarProps) {
  const pathname = usePathname();
  const router = useRouter();
  const [mounted, setMounted] = useState(false);
  const [collapsed, setCollapsed] = useState(false);
  const [adminPayload, setAdminPayload] = useState<AdminPayload>({});
  const [openGroups, setOpenGroups] = useState<Record<string, boolean>>({
    overview: true,
    admissions: true,
    colleges: true,
    cms: true,
    communications: true,
    tools: true,
  });

  useEffect(() => {
    setMounted(true);

    if (!isMobile) {
      const savedCollapsed = localStorage.getItem('sidebarCollapsed');
      if (savedCollapsed !== null) {
        setCollapsed(savedCollapsed === 'true');
      } else if (typeof window !== 'undefined' && window.innerWidth >= 768 && window.innerWidth < 1024) {
        setCollapsed(true);
      }
    }

    const savedAccordions = localStorage.getItem('studyaxis_admin_sidebar_accordions');
    if (savedAccordions) {
      try {
        setOpenGroups(JSON.parse(savedAccordions));
      } catch {}
    }

    const token = localStorage.getItem('token');
    if (token) {
      axios.get('/api/auth/me', { headers: { Authorization: `Bearer ${token}` } })
        .then((response) => setAdminPayload(response.data))
        .catch(() => setAdminPayload({}));
    }
  }, [isMobile]);

  // Ensure active workspace accordion is open
  useEffect(() => {
    const activeWorkspace = WORKSPACES.find((w) =>
      w.links.some((l) => pathname === l.href || pathname?.startsWith(l.href + '/'))
    );
    if (activeWorkspace && !openGroups[activeWorkspace.id]) {
      setOpenGroups((prev) => {
        const next = { ...prev, [activeWorkspace.id]: true };
        localStorage.setItem('studyaxis_admin_sidebar_accordions', JSON.stringify(next));
        return next;
      });
    }
  }, [pathname]);

  if (!mounted) {
    return <aside className={`${isMobile ? 'w-72' : 'w-64'} h-full bg-[#0B2348]`} />;
  }

  const toggleCollapse = () => {
    const next = !collapsed;
    setCollapsed(next);
    localStorage.setItem('sidebarCollapsed', String(next));
  };

  const toggleGroup = (id: string) => {
    setOpenGroups((prev) => {
      const next = { ...prev, [id]: !prev[id] };
      localStorage.setItem('studyaxis_admin_sidebar_accordions', JSON.stringify(next));
      return next;
    });
  };

  const handleLogout = async () => {
    try {
      await axios.delete('/api/auth');
    } catch {}
    localStorage.removeItem('token');
    router.push('/admin/login');
  };

  const isSuperAdmin = adminPayload.role === 'superadmin';

  const filterLink = (link: NavLink) => {
    if (isSuperAdmin) return true;
    if (link.superadminOnly) return false;
    if (!link.permission) return true;
    return adminPayload.detailedPermissions?.[link.permission] !== false;
  };

  const isSidebarCollapsed = !isMobile && collapsed;

  return (
    <aside
      className={`${
        isMobile ? 'w-72' : isSidebarCollapsed ? 'w-[72px]' : 'w-64'
      } h-full bg-[#0B2348] dark:bg-[#071832] text-white flex flex-col transition-all duration-300 shrink-0 relative select-none border-r border-[#0B2348]/60 dark:border-slate-800 shadow-xl`}
    >
      {/* Brand Header */}
      <div
        className={`${
          isSidebarCollapsed ? 'px-3' : 'px-5'
        } py-4 border-b border-slate-700/60 flex items-center justify-between gap-3`}
      >
        {!isSidebarCollapsed && (
          <div className="flex-1 min-w-0">
            <h1 className="text-xl font-extrabold text-[#D9A12E] tracking-tight flex items-center gap-2">
              StudyAxis
            </h1>
            <p className="text-[10px] text-slate-400 font-medium uppercase tracking-widest">
              Admin Workspace
            </p>
          </div>
        )}
        {isMobile ? (
          <button
            onClick={onClose}
            aria-label="Close navigation"
            className="w-8 h-8 rounded-lg bg-white/10 hover:bg-white/20 text-slate-300 hover:text-white flex items-center justify-center transition shrink-0 cursor-pointer"
          >
            <X size={18} />
          </button>
        ) : (
          <button
            onClick={toggleCollapse}
            aria-label={isSidebarCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            className="w-8 h-8 rounded-lg bg-white/10 hover:bg-white/20 text-slate-300 hover:text-white flex items-center justify-center transition shrink-0 cursor-pointer"
          >
            {isSidebarCollapsed ? <ChevronRight size={16} /> : <ChevronLeft size={16} />}
          </button>
        )}
      </div>

      {/* Navigation Groups */}
      <nav className="flex-1 py-3 px-2 space-y-4 overflow-y-auto scrollbar-thin">
        {WORKSPACES.map((ws) => {
          const visibleLinks = ws.links.filter(filterLink);
          if (visibleLinks.length === 0) return null;
          const isOpen = openGroups[ws.id] ?? true;

          return (
            <div key={ws.id} className="space-y-1">
              {/* Workspace Accordion Header */}
              {!isSidebarCollapsed ? (
                <button
                  type="button"
                  onClick={() => toggleGroup(ws.id)}
                  className="w-full flex items-center justify-between px-3 py-1.5 text-[11px] font-bold uppercase tracking-wider text-slate-400 hover:text-slate-200 transition-colors cursor-pointer"
                >
                  <span>{ws.label}</span>
                  <ChevronDown
                    size={14}
                    className={`transform transition-transform duration-200 ${
                      isOpen ? 'rotate-0' : '-rotate-90'
                    }`}
                  />
                </button>
              ) : (
                <div className="my-2 border-t border-slate-700/60 mx-2" />
              )}

              {/* Workspace Links */}
              <div
                className={`space-y-0.5 transition-all duration-200 ${
                  !isSidebarCollapsed && !isOpen ? 'hidden' : 'block'
                }`}
              >
                {visibleLinks.map((link) => {
                  const Icon = link.icon;
                  const isActive = pathname === link.href || pathname?.startsWith(link.href + '/');

                  return (
                    <div key={link.href} className="relative group">
                      <Link
                        href={link.href}
                        onClick={() => {
                          if (isMobile && onClose) onClose();
                        }}
                        className={`min-h-[44px] flex items-center gap-3 ${
                          isSidebarCollapsed ? 'justify-center px-2' : 'px-3.5'
                        } py-3 rounded-xl transition-all text-sm font-medium ${
                          isActive
                            ? 'bg-[#D9A12E]/15 text-[#D9A12E] border-l-4 border-[#D9A12E] font-semibold shadow-sm'
                            : 'text-slate-300 hover:bg-white/10 hover:text-white'
                        }`}
                      >
                        <Icon
                          size={18}
                          className={`shrink-0 ${
                            isActive
                              ? 'text-[#D9A12E]'
                              : 'group-hover:scale-110 transition-transform'
                          }`}
                        />
                        {!isSidebarCollapsed && (
                          <span className="truncate flex-1">{link.label}</span>
                        )}
                        {!isSidebarCollapsed && link.superadminOnly && (
                          <span className="text-[9px] bg-red-500/20 text-red-400 px-1.5 py-0.5 rounded font-bold uppercase tracking-wider">
                            SA
                          </span>
                        )}
                      </Link>

                      {/* Collapsed Mode Floating Tooltip */}
                      {isSidebarCollapsed && (
                        <div className="absolute left-[74px] top-1/2 -translate-y-1/2 ml-2 hidden md:group-hover:flex flex-col z-50 bg-[#071832] text-white text-xs px-3 py-2 rounded-lg shadow-2xl border border-slate-700 whitespace-nowrap pointer-events-none min-w-[130px] transition-all duration-150 animate-in fade-in-0 zoom-in-95">
                          <span className="text-[10px] font-bold uppercase tracking-wider text-[#D9A12E]">
                            {ws.label}
                          </span>
                          <span className="font-medium text-slate-100">{link.label}</span>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          );
        })}
      </nav>

      {/* Logout Footer */}
      <div className="p-2 border-t border-slate-700/60">
        <button
          onClick={handleLogout}
          className={`min-h-[44px] flex items-center gap-3 ${
            isSidebarCollapsed ? 'justify-center px-2' : 'px-3.5'
          } py-3 rounded-xl text-slate-400 hover:bg-red-500/20 hover:text-red-400 transition w-full text-sm font-medium cursor-pointer`}
        >
          <LogOut size={18} />
          {!isSidebarCollapsed && <span>Logout</span>}
        </button>
      </div>
    </aside>
  );
}
