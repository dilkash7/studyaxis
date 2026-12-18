'use client';

import React, { useState, useEffect, useRef, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import {
  Search,
  X,
  GraduationCap,
  School,
  BookOpen,
  Users,
  ClipboardList,
  UserCog,
  ArrowRight,
  Loader2,
  CornerDownLeft,
} from 'lucide-react';
import axios from 'axios';

export interface SearchResultItem {
  type: 'student' | 'college' | 'course' | 'lead' | 'application' | 'admin' | string;
  id: string;
  title: string;
  subtitle: string;
  url: string;
}

interface GlobalSearchModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function GlobalSearchModal({ isOpen, onClose }: GlobalSearchModalProps) {
  const router = useRouter();
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<SearchResultItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [selectedIndex, setSelectedIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const [, startTransition] = useTransition();

  // Focus input when modal opens
  useEffect(() => {
    if (isOpen) {
      setQuery('');
      setResults([]);
      setSelectedIndex(0);
      setTimeout(() => {
        inputRef.current?.focus();
      }, 50);
    }
  }, [isOpen]);

  // Global Cmd+K / Ctrl+K listener and ESC
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        if (isOpen) onClose();
      } else if (e.key === 'Escape' && isOpen) {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  // Debounced search query
  useEffect(() => {
    if (!query.trim()) {
      setResults([]);
      setLoading(false);
      return;
    }

    setLoading(true);
    const handler = setTimeout(async () => {
      try {
        const token = typeof window !== 'undefined' ? localStorage.getItem('token') : null;
        const res = await axios.post('/api/search/advanced', {
          query: query.trim(),
          types: ['students', 'colleges', 'courses', 'leads', 'applications', 'admins'],
        }, {
          headers: token ? { Authorization: `Bearer ${token}` } : {},
        });
        const items: SearchResultItem[] = res.data?.data || res.data?.results || [];
        setResults(items);
        setSelectedIndex(0);
      } catch (err) {
        console.error('Search error:', err);
        setResults([]);
      } finally {
        setLoading(false);
      }
    }, 300);

    return () => clearTimeout(handler);
  }, [query]);

  // Keyboard navigation through results
  const handleInputKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setSelectedIndex((prev) => (results.length > 0 ? (prev + 1) % results.length : 0));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setSelectedIndex((prev) => (results.length > 0 ? (prev - 1 + results.length) % results.length : 0));
    } else if (e.key === 'Enter') {
      e.preventDefault();
      if (results[selectedIndex]) {
        navigateTo(results[selectedIndex].url);
      }
    }
  };

  const navigateTo = (url: string) => {
    onClose();
    startTransition(() => {
      router.push(url);
    });
  };

  const getTypeIcon = (type: string) => {
    switch (type.toLowerCase()) {
      case 'student':
        return <GraduationCap size={16} className="text-blue-500" />;
      case 'college':
        return <School size={16} className="text-emerald-500" />;
      case 'course':
        return <BookOpen size={16} className="text-purple-500" />;
      case 'lead':
        return <Users size={16} className="text-amber-500" />;
      case 'application':
        return <ClipboardList size={16} className="text-indigo-500" />;
      case 'admin':
        return <UserCog size={16} className="text-[#D9A12E]" />;
      default:
        return <Search size={16} className="text-slate-400" />;
    }
  };

  const getTypeBadge = (type: string) => {
    switch (type.toLowerCase()) {
      case 'student':
        return 'bg-blue-50 text-blue-700 dark:bg-blue-950/50 dark:text-blue-300 border-blue-200 dark:border-blue-800';
      case 'college':
        return 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800';
      case 'course':
        return 'bg-purple-50 text-purple-700 dark:bg-purple-950/50 dark:text-purple-300 border-purple-200 dark:border-purple-800';
      case 'lead':
        return 'bg-amber-50 text-amber-700 dark:bg-amber-950/50 dark:text-amber-300 border-amber-200 dark:border-amber-800';
      case 'application':
        return 'bg-indigo-50 text-indigo-700 dark:bg-indigo-950/50 dark:text-indigo-300 border-indigo-200 dark:border-indigo-800';
      case 'admin':
        return 'bg-amber-100 text-[#0B2348] dark:bg-[#D9A12E]/20 dark:text-[#D9A12E] border-amber-300 dark:border-[#D9A12E]/40';
      default:
        return 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300 border-slate-200 dark:border-slate-700';
    }
  };

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center pt-16 sm:pt-24 px-4 bg-slate-950/60 backdrop-blur-sm animate-in fade-in-0 duration-200"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
    >
      <div
        className="relative w-full max-w-2xl bg-white dark:bg-[#071832] rounded-2xl shadow-2xl border border-slate-200 dark:border-slate-800 overflow-hidden text-slate-900 dark:text-slate-100 animate-in zoom-in-95 duration-200"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Search Input Bar */}
        <div className="flex items-center px-4 py-3.5 border-b border-slate-200 dark:border-slate-800 gap-3">
          <Search size={20} className="text-[#D9A12E] shrink-0" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={handleInputKeyDown}
            placeholder="Search students, colleges, courses, leads, applications, admins..."
            className="flex-1 bg-transparent text-sm sm:text-base outline-none text-slate-900 dark:text-slate-100 placeholder-slate-400 dark:placeholder-slate-500"
          />
          {loading && <Loader2 size={18} className="animate-spin text-[#D9A12E] shrink-0" />}
          {query && (
            <button
              onClick={() => setQuery('')}
              className="p-1 rounded-md text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition"
              aria-label="Clear query"
            >
              <X size={16} />
            </button>
          )}
          <kbd className="hidden sm:inline-flex items-center px-2 py-0.5 text-[10px] font-semibold text-slate-500 bg-slate-100 dark:bg-slate-800 rounded border border-slate-200 dark:border-slate-700">
            ESC
          </kbd>
        </div>

        {/* Results Container */}
        <div className="max-h-[60vh] overflow-y-auto p-2 divide-y divide-slate-100 dark:divide-slate-800/60">
          {query.trim() === '' ? (
            <div className="py-12 text-center text-slate-400 dark:text-slate-500 text-xs sm:text-sm">
              <p>Type to search across all StudyAxis records</p>
              <div className="flex items-center justify-center gap-2 mt-3 flex-wrap text-[11px] text-slate-400">
                <span className="px-2 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800">Students</span>
                <span className="px-2 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800">Colleges</span>
                <span className="px-2 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800">Courses</span>
                <span className="px-2 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800">Leads</span>
                <span className="px-2 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800">Applications</span>
                <span className="px-2 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800">Admins</span>
              </div>
            </div>
          ) : results.length === 0 && !loading ? (
            <div className="py-12 text-center text-slate-400 dark:text-slate-500 text-sm">
              No matching records found for <span className="font-semibold text-slate-700 dark:text-slate-300">"{query}"</span>
            </div>
          ) : (
            <div className="space-y-1">
              {results.map((item, index) => {
                const isSelected = index === selectedIndex;
                return (
                  <div
                    key={`${item.type}-${item.id}-${index}`}
                    onClick={() => navigateTo(item.url)}
                    onMouseEnter={() => setSelectedIndex(index)}
                    className={`flex items-center justify-between px-3.5 py-2.5 rounded-xl transition cursor-pointer text-sm ${
                      isSelected
                        ? 'bg-[#0B2348]/10 dark:bg-[#D9A12E]/15 text-[#0B2348] dark:text-[#D9A12E]'
                        : 'hover:bg-slate-100 dark:hover:bg-slate-800/70 text-slate-700 dark:text-slate-200'
                    }`}
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="w-8 h-8 rounded-lg bg-slate-100 dark:bg-slate-800 flex items-center justify-center shrink-0">
                        {getTypeIcon(item.type)}
                      </div>
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <span className="font-semibold truncate text-slate-900 dark:text-slate-100 text-sm">
                            {item.title}
                          </span>
                          <span
                            className={`text-[10px] px-2 py-0.2 rounded-full border font-bold uppercase tracking-wider ${getTypeBadge(
                              item.type
                            )}`}
                          >
                            {item.type}
                          </span>
                        </div>
                        {item.subtitle && (
                          <p className="text-xs text-slate-500 dark:text-slate-400 truncate">
                            {item.subtitle}
                          </p>
                        )}
                      </div>
                    </div>
                    <div className="flex items-center gap-2 pl-2 shrink-0">
                      {isSelected ? (
                        <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#0B2348] dark:text-[#D9A12E]">
                          <span>Open</span>
                          <CornerDownLeft size={12} />
                        </span>
                      ) : (
                        <ArrowRight size={14} className="text-slate-400 opacity-60" />
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Footer shortcuts */}
        <div className="px-4 py-2 bg-slate-50 dark:bg-[#0B2348]/40 border-t border-slate-200 dark:border-slate-800 flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-400">
          <div className="flex items-center gap-3">
            <span>
              <kbd className="px-1.5 py-0.5 rounded bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-[10px]">
                ↑↓
              </kbd>{' '}
              Navigate
            </span>
            <span>
              <kbd className="px-1.5 py-0.5 rounded bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-[10px]">
                ↵
              </kbd>{' '}
              Select
            </span>
          </div>
          <span>StudyAxis Global Search</span>
        </div>
      </div>
    </div>
  );
}
