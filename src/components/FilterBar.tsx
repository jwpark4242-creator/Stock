import React from 'react';
import { Search, Filter, ArrowUpDown, X } from 'lucide-react';
import { FilterState } from '../types';

interface FilterBarProps {
  filterState: FilterState;
  onChangeFilter: (key: keyof FilterState, value: string) => void;
  onResetFilters: () => void;
  totalCount: number;
  filteredCount: number;
}

export const FilterBar: React.FC<FilterBarProps> = ({
  filterState,
  onChangeFilter,
  onResetFilters,
  totalCount,
  filteredCount
}) => {
  const hasActiveFilters =
    filterState.search !== '' ||
    filterState.statusFilter !== 'ALL' ||
    filterState.hazardFilter !== 'ALL' ||
    filterState.storageFilter !== 'ALL' ||
    filterState.labFilter !== 'ALL' ||
    filterState.sortBy !== 'default';

  return (
    <div className="bg-white rounded-xl border border-slate-200 p-4 mb-6 shadow-xs">
      <div className="flex flex-col md:flex-row gap-3 items-center justify-between">
        {/* Search input */}
        <div className="relative w-full md:w-80">
          <span className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
            <Search className="h-4 w-4 text-slate-700" />
          </span>
          <input
            type="text"
            value={filterState.search}
            onChange={e => onChangeFilter('search', e.target.value)}
            placeholder="시약명, CAS 번호, 위치, 담당자 검색..."
            className="w-full pl-9 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:bg-white"
          />
          {filterState.search && (
            <button
              onClick={() => onChangeFilter('search', '')}
              className="absolute inset-y-0 right-0 pr-3 flex items-center text-slate-700 hover:text-slate-600"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>

        {/* Dropdowns / Filters */}
        <div className="flex flex-wrap items-center gap-2 w-full md:w-auto">
          {/* Status Filter */}
          <select
            value={filterState.statusFilter}
            onChange={e => onChangeFilter('statusFilter', e.target.value)}
            className="bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-xs font-medium text-slate-700 focus:outline-none focus:ring-2 focus:ring-indigo-500"
          >
            <option value="ALL">전체 상태 보기</option>
            <option value="EXPIRED">유효기간 만료</option>
            <option value="IMMINENT">유효기간 임박</option>
            <option value="SHORTAGE">잔량 부족</option>
            <option value="ERROR">데이터 오류</option>
            <option value="DUPLICATE">중복 등록 후보</option>
            <option value="MISSING">결측 데이터</option>
            <option value="NORMAL">정상 항목</option>
          </select>

          {/* Hazard Filter */}
          <select
            value={filterState.hazardFilter}
            onChange={e => onChangeFilter('hazard_filter' as any, e.target.value)}
            className="bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-xs font-medium text-slate-700 focus:outline-none focus:ring-2 focus:ring-indigo-500"
          >
            <option value="ALL">위험물 등급 전체</option>
            <option value="인화성">인화성</option>
            <option value="독성">독성</option>
            <option value="부식성">부식성</option>
            <option value="산화성">산화성</option>
            <option value="해당없음">해당없음</option>
          </select>

          {/* Storage Filter */}
          <select
            value={filterState.storageFilter}
            onChange={e => onChangeFilter('storage_temp' as any, e.target.value)}
            className="bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-xs font-medium text-slate-700 focus:outline-none focus:ring-2 focus:ring-indigo-500"
          >
            <option value="ALL">보관온도 전체</option>
            <option value="RT">RT (상온)</option>
            <option value="4℃">4℃ (냉장)</option>
            <option value="-20℃">-20℃ (냉동)</option>
          </select>

          {/* Lab Filter */}
          <select
            value={filterState.labFilter}
            onChange={e => onChangeFilter('labFilter', e.target.value)}
            className="bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-xs font-medium text-slate-700 focus:outline-none focus:ring-2 focus:ring-indigo-500"
          >
            <option value="ALL">연구실 전체</option>
            <option value="LAB-1">LAB-1</option>
            <option value="LAB-2">LAB-2</option>
            <option value="LAB-3">LAB-3</option>
          </select>

          {/* Sort By */}
          <select
            value={filterState.sortBy}
            onChange={e => onChangeFilter('sortBy', e.target.value as any)}
            className="bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-xs font-medium text-slate-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 flex items-center"
          >
            <option value="default">정렬: 위험도/임박순</option>
            <option value="expiry">유효기간 임박순</option>
            <option value="qtyRate">잔량률 낮은순</option>
            <option value="name">시약명순</option>
            <option value="id">시약 ID순</option>
          </select>

          {hasActiveFilters && (
            <button
              onClick={onResetFilters}
              className="inline-flex items-center px-2.5 py-1.5 rounded-lg text-xs font-medium bg-slate-100 text-slate-600 hover:bg-slate-200 transition-colors"
              title="필터 초기화"
            >
              <X className="w-3.5 h-3.5 mr-1" />
              초기화
            </button>
          )}
        </div>
      </div>

      <div className="mt-3 pt-3 border-t border-slate-100 flex items-center justify-between text-xs text-slate-700">
        <div>
          전체 <span className="font-semibold text-slate-700">{totalCount}</span>건 중{' '}
          <span className="font-semibold text-indigo-600">{filteredCount}</span>건 표시 중
        </div>
        {hasActiveFilters && (
          <div className="text-indigo-600 font-medium">필터 적용됨</div>
        )}
      </div>
    </div>
  );
};
