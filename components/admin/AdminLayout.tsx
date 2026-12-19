'use client';

import { useEffect, useState } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import { Menu } from 'lucide-react';
import Sidebar from './Sidebar';
import TopBar from './TopBar';
import { ThemeProvider } from './ThemeContext';

export default function AdminLayout({
  children,
  title,
}: {
  children: React.ReactNode;
  title: string;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);

  // Close mobile drawer on route transition
  useEffect(() => {
    setMobileOpen(false);
  }, [pathname]);

  // Handle ESC key to dismiss mobile drawer
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && mobileOpen) setMobileOpen(false);
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [mobileOpen]);

  // Session verification
  useEffect(() => {
    let cancelled = false;
    const checkSession = async () => {
      const token = localStorage.getItem('token');
      if (!token) {
        window.localStorage.removeItem('token');
        router.push('/admin/login');
        return;
      }
      try {
        const res = await fetch('/api/auth/me', {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (!res.ok && !cancelled) {
          localStorage.removeItem('token');
          router.push('/admin/login');
        }
      } catch {
        if (!cancelled) {
          localStorage.removeItem('token');
          router.push('/admin/login');
        }
      }
    };

    checkSession();
    const interval = setInterval(checkSession, 60_000);
    return () => {
      cancelled = true;
      clearInterval(interval);
    };
  }, [router, pathname]);

  return (
    <ThemeProvider>
      <div className="flex h-screen bg-[#F5F7FA] dark:bg-[#071832] text-slate-900 dark:text-slate-100 overflow-hidden">
        {/* Desktop Sidebar (visible on md screens and above: >=768px) */}
        <div className="hidden md:block h-full">
          <Sidebar />
        </div>

        {/* Mobile Slide-Out Drawer Overlay (visible on screens <768px) */}
        {mobileOpen && (
          <div
            className="fixed inset-0 z-50 md:hidden"
            role="dialog"
            aria-modal="true"
            aria-label="Admin Navigation Drawer"
          >
            {/* Backdrop */}
            <div
              className="absolute inset-0 bg-slate-950/70 backdrop-blur-sm transition-opacity"
              onClick={() => setMobileOpen(false)}
            />
            {/* Slide-in drawer container */}
            <div className="relative w-72 max-w-[85vw] h-full animate-in slide-in-from-left duration-300 ease-out z-50">
              <Sidebar isMobile={true} onClose={() => setMobileOpen(false)} />
            </div>
          </div>
        )}

        {/* Main Content Viewport */}
        <div className="flex-1 flex flex-col overflow-hidden min-w-0">
          <div className="h-16 bg-white dark:bg-[#0B2348] border-b border-gray-200 dark:border-slate-800 flex items-center px-4 md:px-6 gap-4 relative z-30 transition-colors">
            {/* Mobile Hamburger Button */}
            <button
              onClick={() => setMobileOpen(true)}
              aria-label="Open navigation menu"
              className="md:hidden p-2 rounded-lg text-gray-700 dark:text-slate-200 hover:bg-gray-100 dark:hover:bg-white/10 transition cursor-pointer"
            >
              <Menu size={22} />
            </button>
            <div className="flex-1">
              <TopBar title={title} />
            </div>
          </div>
          <main className="flex-1 overflow-y-auto p-4 sm:p-6 bg-[#F5F7FA] dark:bg-[#071832] transition-colors">
            {children}
          </main>
        </div>
      </div>
    </ThemeProvider>
  );
}
