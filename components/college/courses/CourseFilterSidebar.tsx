'use client';
import React, { useState } from 'react';
import { Filter, X, RotateCcw, ChevronDown, ChevronUp } from 'lucide-react';

export interface FilterItemCount {
  id: string;
  label: string;
  count: number;
}

interface CourseFilterSidebarProps {
  levelCounts: FilterItemCount[];
  categoryCounts: FilterItemCount[];
  durationCounts: FilterItemCount[];
  feeRangeCounts: FilterItemCount[];
  selectedLevel: string;
  selectedCategory: string;
  selectedDuration: string;
  selectedFeeRange: string;
  onSelectLevel: (lvl: string) => void;
  onSelectCategory: (cat: string) => void;
  onSelectDuration: (dur: string) => void;
  onSelectFeeRange: (range: string) => void;
  onReset: () => void;
  isOpenMobile?: boolean;
  onCloseMobile?: () => void;
}

export default function CourseFilterSidebar({
  levelCounts = [],
  categoryCounts = [],
  durationCounts = [],
  feeRangeCounts = [],
  selectedLevel,
  selectedCategory,
  selectedDuration,
  selectedFeeRange,
  onSelectLevel,
  onSelectCategory,
  onSelectDuration,
  onSelectFeeRange,
  onReset,
  isOpenMobile = false,
  onCloseMobile,
}: CourseFilterSidebarProps) {
  const [showAllCategories, setShowAllCategories] = useState(false);

  const hasActiveFilters = Boolean(
    selectedLevel || selectedCategory || selectedDuration || selectedFeeRange
  );

  const visibleCategories = showAllCategories
    ? categoryCounts
    : categoryCounts.slice(0, 6);

  const filterContent = (
    <div className="space-y-6 text-xs">
      {/* Filter Header with Clear All */}
      <div className="flex items-center justify-between border-b border-slate-100 pb-3">
        <div className="flex items-center gap-2">
          <Filter size={16} className="text-[#0D2348]" />
          <h3 className="text-sm font-black text-[#0D2348] uppercase tracking-wide">
            Filters
          </h3>
        </div>

        {hasActiveFilters && (
          <button
            onClick={onReset}
            className="text-xs text-[#EBA51B] hover:text-[#d99516] font-bold cursor-pointer hover:underline"
          >
            Clear All
          </button>
        )}
      </div>

      {/* 1. Programme Level */}
      <div className="space-y-2.5">
        <h4 className="text-[11px] font-black uppercase tracking-wider text-slate-500">
          Programme Level
        </h4>
        <div className="space-y-1">
          {levelCounts.map(lvl => {
            const isSelected = selectedLevel === lvl.id;
            return (
              <label
                key={lvl.id}
                className={`flex items-center justify-between px-3 py-2 rounded-xl text-xs font-semibold cursor-pointer transition ${isSelected
                    ? 'bg-[#0D2348] text-white shadow-2xs'
                    : 'text-slate-700 hover:bg-slate-50'
                  }`}
              >
                <div className="flex items-center gap-2.5">
                  <input
                    type="checkbox"
                    checked={isSelected}
                    onChange={() => onSelectLevel(isSelected ? '' : lvl.id)}
                    className="rounded border-slate-300 text-[#0D2348] focus:ring-0"
                  />
                  <span>{lvl.label}</span>
                </div>
                <span className={`text-[10px] font-bold ${isSelected ? 'text-amber-300' : 'text-slate-400'}`}>
                  ({lvl.count})
                </span>
              </label>
            );
          })}
        </div>
      </div>

      {/* 2. Course Category */}
      {categoryCounts.length > 0 && (
        <div className="space-y-2.5 pt-2 border-t border-slate-100">
          <h4 className="text-[11px] font-black uppercase tracking-wider text-slate-500">
            Course Category
          </h4>
          <div className="space-y-1">
            {visibleCategories.map(cat => {
              const isSelected = selectedCategory.toLowerCase() === cat.id.toLowerCase();
              return (
                <label
                  key={cat.id}
                  className={`flex items-center justify-between px-3 py-2 rounded-xl text-xs font-semibold cursor-pointer transition ${isSelected
                      ? 'bg-[#0D2348] text-white shadow-2xs'
                      : 'text-slate-700 hover:bg-slate-50'
                    }`}
                >
                  <div className="flex items-center gap-2.5 truncate pr-1">
                    <input
                      type="checkbox"
                      checked={isSelected}
                      onChange={() => onSelectCategory(isSelected ? '' : cat.id)}
                      className="rounded border-slate-300 text-[#0D2348] focus:ring-0"
                    />
                    <span className="truncate">{cat.label}</span>
                  </div>
                  <span className={`text-[10px] font-bold shrink-0 ${isSelected ? 'text-amber-300' : 'text-slate-400'}`}>
                    ({cat.count})
                  </span>
                </label>
              );
            })}

            {categoryCounts.length > 6 && (
              <button
                onClick={() => setShowAllCategories(!showAllCategories)}
                className="w-full text-left px-3 py-1.5 text-[11px] font-bold text-[#0D2348] hover:text-[#EBA51B] transition flex items-center gap-1 cursor-pointer"
              >
                <span>{showAllCategories ? 'Show Less' : `Show More (${categoryCounts.length - 6})`}</span>
                {showAllCategories ? <ChevronUp size={12} /> : <ChevronDown size={12} />}
              </button>
            )}
          </div>
        </div>
      )}

      {/* 3. Duration */}
      {durationCounts.length > 0 && (
        <div className="space-y-2.5 pt-2 border-t border-slate-100">
          <h4 className="text-[11px] font-black uppercase tracking-wider text-slate-500">
            Duration
          </h4>
          <div className="space-y-1">
            {durationCounts.map(dur => {
              const isSelected = selectedDuration === dur.id;
              return (
                <label
                  key={dur.id}
                  className={`flex items-center justify-between px-3 py-2 rounded-xl text-xs font-semibold cursor-pointer transition ${isSelected
                      ? 'bg-[#0D2348] text-white shadow-2xs'
                      : 'text-slate-700 hover:bg-slate-50'
                    }`}
                >
                  <div className="flex items-center gap-2.5">
                    <input
                      type="checkbox"
                      checked={isSelected}
                      onChange={() => onSelectDuration(isSelected ? '' : dur.id)}
                      className="rounded border-slate-300 text-[#0D2348] focus:ring-0"
                    />
                    <span>{dur.label}</span>
                  </div>
                  <span className={`text-[10px] font-bold ${isSelected ? 'text-amber-300' : 'text-slate-400'}`}>
                    ({dur.count})
                  </span>
                </label>
              );
            })}
          </div>
        </div>
      )}

      {/* 4. Fee Range (Annual) */}
      {feeRangeCounts.length > 0 && (
        <div className="space-y-2.5 pt-2 border-t border-slate-100">
          <h4 className="text-[11px] font-black uppercase tracking-wider text-slate-500">
            Fee Range (Annual)
          </h4>
          <div className="space-y-1">
            {feeRangeCounts.map(range => {
              const isSelected = selectedFeeRange === range.id;
              return (
                <label
                  key={range.id}
                  className={`flex items-center justify-between px-3 py-2 rounded-xl text-xs font-semibold cursor-pointer transition ${isSelected
                      ? 'bg-[#0D2348] text-white shadow-2xs'
                      : 'text-slate-700 hover:bg-slate-50'
                    }`}
                >
                  <div className="flex items-center gap-2.5">
                    <input
                      type="checkbox"
                      checked={isSelected}
                      onChange={() => onSelectFeeRange(isSelected ? '' : range.id)}
                      className="rounded border-slate-300 text-[#0D2348] focus:ring-0"
                    />
                    <span>{range.label}</span>
                  </div>
                  <span className={`text-[10px] font-bold ${isSelected ? 'text-amber-300' : 'text-slate-400'}`}>
                    ({range.count})
                  </span>
                </label>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );

  return (
    <>
      {/* Desktop Sidebar */}
      <aside className="hidden lg:block w-64 shrink-0 bg-white rounded-3xl border border-slate-200 p-5 shadow-2xs self-start sticky top-24">
        {filterContent}
      </aside>

      {/* Mobile Drawer */}
      {isOpenMobile && (
        <div
          className="lg:hidden fixed inset-0 z-50 flex flex-col justify-end bg-black/60 backdrop-blur-xs animate-in fade-in"
          onClick={onCloseMobile}
        >
          <div
            className="bg-white rounded-t-3xl max-h-[85vh] overflow-y-auto p-6 space-y-4 shadow-2xl border-t border-slate-200 animate-in slide-in-from-bottom"
            onClick={e => e.stopPropagation()}
          >
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <span className="text-base font-black text-[#0D2348]">Filter Courses</span>
              <button
                onClick={onCloseMobile}
                className="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center text-slate-500 hover:text-slate-800"
              >
                <X size={16} />
              </button>
            </div>

            {filterContent}

            <div className="pt-4 border-t border-slate-100">
              <button
                onClick={onCloseMobile}
                className="w-full py-3.5 rounded-xl bg-[#0D2348] text-white font-black text-xs shadow-md"
              >
                Apply Filters
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
