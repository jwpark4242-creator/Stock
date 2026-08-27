import React from 'react';
import { FlaskConical, Upload, Plus, AlertTriangle, RefreshCw, Copy, Check, LogOut, Key, User } from 'lucide-react';
import { BASE_DATE_STR } from '../utils/reagentUtils';

interface HeaderProps {
  onOpenImport: () => void;
  onOpenAdd: () => void;
  onOpenDuplicates: () => void;
  onResetData: () => void;
  onCopyOrderList: () => void;
  onOpenConfig: () => void;
  onLogout: () => void;
  userEmail?: string;
  duplicateCount: number;
  copied: boolean;
}

export const Header: React.FC<HeaderProps> = ({
  onOpenImport,
  onOpenAdd,
  onOpenDuplicates,
  onResetData,
  onCopyOrderList,
  onOpenConfig,
  onLogout,
  userEmail,
  duplicateCount,
  copied
}) => {
  return (
    <header className="bg-white border-b border-slate-200 sticky top-0 z-30 shadow-xs">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 rounded-xl bg-indigo-600 flex items-center justify-center text-white shadow-md shadow-indigo-100">
            <FlaskConical className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center space-x-2">
              <h1 className="text-lg font-bold text-slate-900 tracking-tight">시약·시료 재고 관리대장</h1>
              <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-slate-100 text-slate-750 border border-slate-200">
                기준일: {BASE_DATE_STR}
              </span>
            </div>
            <p className="text-xs text-slate-700 hidden sm:block">유효기간·잔량·중복 등록 자동 판정 및 위험물 관리시스템</p>
          </div>
        </div>

        <div className="flex items-center space-x-2 sm:space-x-3">
          {userEmail && (
            <div className="hidden lg:flex items-center space-x-1.5 px-3 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-xs text-slate-700">
              <User className="w-3.5 h-3.5 text-indigo-600" />
              <span className="font-medium max-w-[140px] truncate">{userEmail}</span>
            </div>
          )}

          <button
            onClick={onOpenConfig}
            title="Supabase 설정"
            className="p-1.5 rounded-lg text-slate-700 hover:text-slate-900 hover:bg-slate-100 transition-colors"
          >
            <Key className="w-4 h-4" />
          </button>

          {duplicateCount > 0 && (
            <button
              onClick={onOpenDuplicates}
              className="inline-flex items-center px-3 py-1.5 rounded-lg text-xs font-semibold bg-amber-50 text-amber-800 border border-amber-200 hover:bg-amber-100 transition-colors shadow-2xs"
            >
              <AlertTriangle className="w-3.5 h-3.5 mr-1.5 text-amber-600 animate-pulse" />
              중복 후보 ({duplicateCount})
            </button>
          )}

          <button
            onClick={onCopyOrderList}
            title="만료·임박·부족 항목 발주 후보 복사"
            className="hidden md:inline-flex items-center px-3 py-1.5 rounded-lg text-xs font-medium bg-slate-50 text-slate-700 border border-slate-200 hover:bg-slate-100 transition-colors"
          >
            {copied ? <Check className="w-3.5 h-3.5 mr-1.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5 mr-1.5 text-slate-700" />}
            {copied ? '복사 완료!' : '발주 후보 복사'}
          </button>

          <button
            onClick={onOpenImport}
            className="inline-flex items-center px-3 py-1.5 rounded-lg text-xs font-medium bg-slate-50 text-slate-700 border border-slate-200 hover:bg-slate-100 transition-colors"
          >
            <Upload className="w-3.5 h-3.5 mr-1.5 text-slate-700" />
            대장 반입
          </button>

          <button
            onClick={onOpenAdd}
            className="inline-flex items-center px-3 py-1.5 rounded-lg text-xs font-semibold bg-indigo-600 text-white hover:bg-indigo-700 transition-colors shadow-sm"
          >
            <Plus className="w-4 h-4 mr-1" />
            시약 등록
          </button>

          <button
            onClick={onResetData}
            title="기본 샘플 데이터로 초기화"
            className="p-1.5 rounded-lg text-slate-700 hover:text-slate-900 hover:bg-slate-100 transition-colors"
          >
            <RefreshCw className="w-4 h-4" />
          </button>

          <button
            onClick={onLogout}
            title="로그아웃"
            className="p-1.5 rounded-lg text-rose-600 hover:text-rose-700 hover:bg-rose-50 transition-colors ml-1"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </div>
    </header>
  );
};
