'use client';

import React, { useEffect, useState, useRef } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import {
  Bell,
  Search,
  X,
  CheckCheck,
  Moon,
  Sun,
  Settings,
  LogOut,
  Users,
  ClipboardList,
  LifeBuoy,
  MessageSquare,
  ChevronDown,
  ExternalLink,
} from 'lucide-react';
import axios from 'axios';
import GlobalSearchModal from './GlobalSearchModal';
import QuickAddDropdown from './QuickAddDropdown';
import { useTheme } from './ThemeContext';

interface NotificationItem {
  id: string;
  type: string;
  title: string;
  message: string;
  time: string;
  url?: string;
  read?: boolean;
}

interface AdminData {
  id?: string;
  name: string;
  email: string;
  role: string;
}

export default function TopBar({ title }: { title: string }) {
  const router = useRouter();
  const { theme, toggleTheme } = useTheme();

  const [admin, setAdmin] = useState<AdminData>({
    name: 'Admin',
    email: '',
    role: 'admin',
  });
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [readNotifIds, setReadNotifIds] = useState<string[]>([]);
  const [showNotifs, setShowNotifs] = useState(false);
  const [showProfile, setShowProfile] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);

  const notifRef = useRef<HTMLDivElement>(null);
  const profileRef = useRef<HTMLDivElement>(null);

  // Initialize admin info and read notifications from localStorage
  useEffect(() => {
    const token = localStorage.getItem('token');
    if (token) {
      try {
        const payload = JSON.parse(atob(token.split('.')[1]));
        setAdmin({
          id: payload.id || '',
          name: payload.name || 'Admin',
          email: payload.email || '',
          role: payload.role || 'admin',
        });
      } catch {}
    }

    try {
      const storedRead = localStorage.getItem('studyaxis_read_notifications');
      if (storedRead) {
        setReadNotifIds(JSON.parse(storedRead));
      }
    } catch {}

    fetchNotifications();
    const interval = setInterval(fetchNotifications, 30_000);
    return () => clearInterval(interval);
  }, []);

  // Close dropdowns on outside click
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (notifRef.current && !notifRef.current.contains(e.target as Node)) {
        setShowNotifs(false);
      }
      if (profileRef.current && !profileRef.current.contains(e.target as Node)) {
        setShowProfile(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Fetch notifications
  const fetchNotifications = async () => {
    try {
      const token = localStorage.getItem('token');
      const res = await axios.get('/api/notifications', {
        headers: token ? { Authorization: `Bearer ${token}` } : {},
      });
      if (Array.isArray(res.data)) {
        setNotifications(res.data);
      }
    } catch {}
  };

  const markAllAsRead = () => {
    const allIds = notifications.map((n) => n.id);
    const updated = Array.from(new Set([...readNotifIds, ...allIds]));
    setReadNotifIds(updated);
    try {
      localStorage.setItem('studyaxis_read_notifications', JSON.stringify(updated));
    } catch {}
  };

  const markSingleAsRead = (id: string) => {
    if (!readNotifIds.includes(id)) {
      const updated = [...readNotifIds, id];
      setReadNotifIds(updated);
      try {
        localStorage.setItem('studyaxis_read_notifications', JSON.stringify(updated));
      } catch {}
    }
  };

  const handleLogout = async () => {
    try {
      await axios.delete('/api/auth');
    } catch {}
    localStorage.removeItem('token');
    router.push('/admin/login');
  };

  const unreadCount = notifications.filter((n) => !readNotifIds.includes(n.id)).length;

  const timeAgo = (dateStr: string) => {
    if (!dateStr) return '';
    const diff = Date.now() - new Date(dateStr).getTime();
    const mins = Math.floor(diff / 60000);
    if (mins < 1) return 'just now';
    if (mins < 60) return `${mins}m ago`;
    const hrs = Math.floor(mins / 60);
    if (hrs < 24) return `${hrs}h ago`;
    return `${Math.floor(hrs / 24)}d ago`;
  };

  const getNotifIcon = (type: string) => {
    switch (type) {
      case 'new_lead':
        return <Users size={16} className="text-emerald-500" />;
      case 'new_application':
        return <ClipboardList size={16} className="text-blue-500" />;
      case 'new_ticket':
        return <LifeBuoy size={16} className="text-purple-500" />;
      default:
        return <MessageSquare size={16} className="text-[#D9A12E]" />;
    }
  };

  const getRoleBadgeStyle = (role: string) => {
    switch (role.toLowerCase()) {
      case 'superadmin':
        return 'bg-[#D9A12E]/20 text-[#D9A12E] border-[#D9A12E]/40';
      case 'counsellor':
        return 'bg-emerald-100 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800';
      case 'college-admin':
        return 'bg-purple-100 dark:bg-purple-950/60 text-purple-800 dark:text-purple-300 border-purple-200 dark:border-purple-800';
      default:
        return 'bg-blue-100 dark:bg-blue-950/60 text-blue-800 dark:text-blue-300 border-blue-200 dark:border-blue-800';
    }
  };

  return (
    <div className="flex items-center justify-between w-full gap-2 sm:gap-4">
      {/* Page Title */}
      <div className="min-w-0 flex-1">
        <h2 className="text-lg sm:text-xl font-bold text-slate-800 dark:text-slate-100 truncate">
          {title}
        </h2>
      </div>

      {/* Global Actions */}
      <div className="flex items-center gap-2 sm:gap-3 shrink-0">
        {/* Global Search Trigger */}
        <button
          onClick={() => setSearchOpen(true)}
          className="flex items-center gap-2 px-2.5 sm:px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#071832] text-slate-500 dark:text-slate-400 hover:border-slate-300 dark:hover:border-slate-700 hover:text-slate-700 dark:hover:text-slate-200 transition cursor-pointer text-xs sm:text-sm shadow-2xs"
          title="Search StudyAxis records (⌘K / Ctrl+K)"
        >
          <Search size={16} className="text-[#D9A12E]" />
          <span className="hidden md:inline">Search records...</span>
          <kbd className="hidden sm:inline-flex items-center px-1.5 py-0.5 text-[10px] font-semibold text-slate-500 bg-white dark:bg-slate-800 rounded border border-slate-200 dark:border-slate-700">
            ⌘K
          </kbd>
        </button>

        {/* Global Search Modal */}
        <GlobalSearchModal isOpen={searchOpen} onClose={() => setSearchOpen(false)} />

        {/* Quick Add Dropdown */}
        <QuickAddDropdown />

        {/* Notifications Popover */}
        <div className="relative" ref={notifRef}>
          <button
            suppressHydrationWarning
            onClick={() => setShowNotifs(!showNotifs)}
            aria-label="View notifications"
            className="w-9 h-9 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#071832] hover:bg-slate-50 dark:hover:bg-slate-800/80 text-slate-600 dark:text-slate-300 flex items-center justify-center transition relative cursor-pointer shadow-2xs"
          >
            <Bell size={18} />
            {unreadCount > 0 && (
              <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 bg-red-500 text-white text-[10px] font-bold rounded-full flex items-center justify-center border-2 border-white dark:border-[#0B2348] animate-in zoom-in-50">
                {unreadCount > 9 ? '9+' : unreadCount}
              </span>
            )}
          </button>

          {showNotifs && (
            <div className="absolute right-0 top-12 w-80 sm:w-96 bg-white dark:bg-[#071832] rounded-2xl shadow-2xl border border-slate-200 dark:border-slate-800 overflow-hidden z-50 animate-in fade-in-0 zoom-in-95 duration-150">
              <div className="flex items-center justify-between px-4 py-3 border-b border-slate-100 dark:border-slate-800 bg-slate-50/70 dark:bg-[#0B2348]/40">
                <div className="flex items-center gap-2">
                  <span className="font-bold text-slate-800 dark:text-slate-200 text-sm">
                    Notifications
                  </span>
                  {unreadCount > 0 && (
                    <span className="text-[10px] px-2 py-0.5 rounded-full bg-red-100 dark:bg-red-950/60 text-red-600 dark:text-red-400 font-bold">
                      {unreadCount} unread
                    </span>
                  )}
                </div>
                <div className="flex items-center gap-2">
                  {unreadCount > 0 && (
                    <button
                      onClick={markAllAsRead}
                      className="text-[11px] text-[#0B2348] dark:text-[#D9A12E] hover:underline font-medium flex items-center gap-1 cursor-pointer"
                    >
                      <CheckCheck size={12} />
                      <span>Mark all read</span>
                    </button>
                  )}
                  <button
                    onClick={() => setShowNotifs(false)}
                    className="p-1 rounded-md text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition"
                  >
                    <X size={15} />
                  </button>
                </div>
              </div>

              <div className="max-h-80 overflow-y-auto divide-y divide-slate-100 dark:divide-slate-800/60 scrollbar-thin">
                {notifications.length === 0 ? (
                  <div className="py-10 text-center text-slate-400 dark:text-slate-500 text-xs">
                    No recent notifications
                  </div>
                ) : (
                  notifications.map((n) => {
                    const isRead = readNotifIds.includes(n.id);
                    return (
                      <Link
                        key={n.id}
                        href={n.url || '/admin/leads'}
                        onClick={() => {
                          markSingleAsRead(n.id);
                          setShowNotifs(false);
                        }}
                        className={`flex items-start gap-3 px-4 py-3 hover:bg-slate-50 dark:hover:bg-slate-800/50 transition cursor-pointer ${
                          !isRead ? 'bg-blue-50/30 dark:bg-[#D9A12E]/5' : ''
                        }`}
                      >
                        <div className="w-8 h-8 rounded-lg bg-slate-100 dark:bg-slate-800 flex items-center justify-center shrink-0 mt-0.5">
                          {getNotifIcon(n.type)}
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center justify-between gap-1">
                            <p
                              className={`text-xs sm:text-sm font-semibold truncate ${
                                !isRead
                                  ? 'text-slate-900 dark:text-white font-bold'
                                  : 'text-slate-700 dark:text-slate-300'
                              }`}
                            >
                              {n.title}
                            </p>
                            {!isRead && (
                              <span className="w-2 h-2 rounded-full bg-[#D9A12E] shrink-0" />
                            )}
                          </div>
                          <p className="text-xs text-slate-500 dark:text-slate-400 line-clamp-2 mt-0.5">
                            {n.message}
                          </p>
                          <p className="text-[10px] text-slate-400 dark:text-slate-500 mt-1">
                            {timeAgo(n.time)}
                          </p>
                        </div>
                      </Link>
                    );
                  })
                )}
              </div>

              <div className="px-4 py-2 border-t border-slate-100 dark:border-slate-800 bg-slate-50/70 dark:bg-[#0B2348]/40 flex items-center justify-between">
                <Link
                  href="/admin/leads"
                  onClick={() => setShowNotifs(false)}
                  className="text-xs text-[#0B2348] dark:text-[#D9A12E] font-semibold hover:underline flex items-center gap-1"
                >
                  <span>View All Leads</span>
                  <ExternalLink size={12} />
                </Link>
                <Link
                  href="/admin/applications"
                  onClick={() => setShowNotifs(false)}
                  className="text-xs text-slate-500 dark:text-slate-400 hover:underline"
                >
                  Applications →
                </Link>
              </div>
            </div>
          )}
        </div>

        {/* Admin Profile Dropdown */}
        <div className="relative" ref={profileRef}>
          <button
            onClick={() => setShowProfile(!showProfile)}
            aria-expanded={showProfile}
            aria-haspopup="true"
            className="flex items-center gap-2 p-1 pl-1.5 sm:px-2 py-1 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#071832] hover:bg-slate-50 dark:hover:bg-slate-800/80 transition cursor-pointer shadow-2xs"
          >
            <div className="w-8 h-8 rounded-lg bg-[#0B2348] dark:bg-[#D9A12E] text-white dark:text-[#071832] flex items-center justify-center font-bold text-xs shadow-xs">
              {admin.name[0]?.toUpperCase() || 'A'}
            </div>
            <div className="hidden lg:flex flex-col text-left">
              <span className="text-xs font-bold text-slate-800 dark:text-slate-100 leading-tight">
                {admin.name}
              </span>
              <span className="text-[10px] text-slate-400 capitalize">{admin.role}</span>
            </div>
            <ChevronDown
              size={14}
              className={`text-slate-400 transition-transform duration-200 ${
                showProfile ? 'rotate-180' : ''
              }`}
            />
          </button>

          {showProfile && (
            <div className="absolute right-0 top-12 w-64 bg-white dark:bg-[#071832] rounded-2xl shadow-2xl border border-slate-200 dark:border-slate-800 py-2 z-50 animate-in fade-in-0 zoom-in-95 duration-150">
              {/* Profile Header */}
              <div className="px-4 py-3 border-b border-slate-100 dark:border-slate-800/80">
                <div className="flex items-center gap-2.5">
                  <div className="w-10 h-10 rounded-xl bg-[#0B2348] dark:bg-[#D9A12E] text-white dark:text-[#071832] flex items-center justify-center font-extrabold text-sm shadow-xs">
                    {admin.name[0]?.toUpperCase() || 'A'}
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-xs font-bold text-slate-900 dark:text-slate-100 truncate">
                      {admin.name}
                    </p>
                    <p className="text-[11px] text-slate-400 truncate">{admin.email}</p>
                    <span
                      className={`inline-block mt-1 text-[9px] px-2 py-0.5 rounded-full border font-bold uppercase tracking-wider ${getRoleBadgeStyle(
                        admin.role
                      )}`}
                    >
                      {admin.role}
                    </span>
                  </div>
                </div>
              </div>

              {/* Actions Menu */}
              <div className="p-1.5 space-y-0.5">
                {/* Theme Switcher */}
                <button
                  onClick={toggleTheme}
                  className="w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800/60 transition cursor-pointer"
                >
                  <div className="flex items-center gap-2.5">
                    {theme === 'dark' ? (
                      <Sun size={16} className="text-[#D9A12E]" />
                    ) : (
                      <Moon size={16} className="text-slate-600" />
                    )}
                    <span>{theme === 'dark' ? 'Light Mode' : 'Dark Mode'}</span>
                  </div>
                  <span className="text-[10px] text-slate-400 uppercase tracking-wider">
                    {theme}
                  </span>
                </button>

                {/* Settings Link */}
                <Link
                  href="/admin/settings"
                  onClick={() => setShowProfile(false)}
                  className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800/60 transition"
                >
                  <Settings size={16} className="text-slate-500" />
                  <span>Admin Settings</span>
                </Link>
              </div>

              {/* Logout Button */}
              <div className="p-1.5 border-t border-slate-100 dark:border-slate-800/80">
                <button
                  onClick={handleLogout}
                  className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-medium text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/40 transition cursor-pointer"
                >
                  <LogOut size={16} />
                  <span>Sign Out</span>
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
