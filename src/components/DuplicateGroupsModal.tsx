import React from 'react';
import { DuplicateGroup } from '../types';
import { X, AlertTriangle, Layers } from 'lucide-react';

interface DuplicateGroupsModalProps {
  groups: DuplicateGroup[];
  onClose: () => void;
  onSelectItem: (reagentId: string) => void;
}

export const DuplicateGroupsModal: React.FC<DuplicateGroupsModalProps> = ({
  groups,
  onClose,
  onSelectItem
}) => {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-xs">
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-3xl overflow-hidden border border-slate-200 animate-in fade-in zoom-in-95 duration-150">
        {/* Header */}
        <div className="px-6 py-4 bg-slate-50 border-b border-slate-200 flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <AlertTriangle className="w-5 h-5 text-amber-600 animate-pulse" />
            <h2 className="text-lg font-bold text-slate-900">중복 등록 후보 상세 (F-04)</h2>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded-lg text-slate-700 hover:text-slate-900 hover:bg-slate-200/60 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 max-h-[75vh] overflow-y-auto space-y-6">
          <div className="bg-amber-50 border border-amber-200 p-4 rounded-xl text-xs text-amber-900 leading-relaxed">
            <p className="font-semibold mb-1">동일 CAS 번호이나 표기(시약명)가 상이한 항목 그룹입니다.</p>
            물질별 재고 집계 시 표기 차이로 인해 분리 계상될 수 있으므로 통합 관리가 필요합니다. (총 {groups.length}개 그룹 검출)
          </div>

          {groups.length === 0 ? (
            <div className="text-center py-8 text-slate-700 text-sm">검출된 중복 등록 후보 그룹이 없습니다.</div>
          ) : (
            groups.map((group, idx) => (
              <div key={group.cas_no} className="border border-slate-200 rounded-xl overflow-hidden shadow-2xs">
                <div className="bg-slate-100 px-4 py-3 border-b border-slate-200 flex items-center justify-between">
                  <div className="flex items-center space-x-2">
                    <Layers className="w-4 h-4 text-indigo-600" />
                    <span className="font-bold text-slate-900 text-sm">그룹 #{idx + 1} (CAS: {group.cas_no})</span>
                  </div>
                  <span className="text-xs font-semibold bg-blue-100 text-blue-800 px-2 py-0.5 rounded-md border border-blue-200">
                    상이 표기 {group.names.length}종 / 총 {group.items.length}건
                  </span>
                </div>

                <div className="p-4 bg-white space-y-3">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {group.names.map(name => {
                      const stat = group.nameCounts[name];
                      return (
                        <div key={name} className="bg-slate-50 border border-slate-200 p-3 rounded-lg">
                          <div className="font-semibold text-slate-900 text-sm mb-1">{name}</div>
                          <div className="text-xs text-slate-700 flex justify-between">
                            <span>등록 건수: <strong className="text-slate-900">{stat.count}건</strong></span>
                            <span>잔량 합산: <strong className="text-indigo-600">{stat.totalRemain} {stat.unit}</strong></span>
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  <div className="mt-3 pt-3 border-t border-slate-100">
                    <span className="text-xs font-semibold text-slate-700 block mb-2">해당 시약 목록 (클릭 시 상세 조회)</span>
                    <div className="flex flex-wrap gap-2">
                      {group.items.map(item => (
                        <button
                          key={item.reagent_id}
                          onClick={() => {
                            onClose();
                            onSelectItem(item.reagent_id);
                          }}
                          className="inline-flex items-center space-x-1.5 px-2.5 py-1 rounded-lg text-xs font-medium bg-slate-100 hover:bg-indigo-50 hover:text-indigo-700 hover:border-indigo-300 border border-slate-200 transition-colors"
                        >
                          <span className="font-mono font-bold">{item.reagent_id}</span>
                          <span className="text-slate-700">({item.reagent_name})</span>
                          <span className="text-slate-700">[{item.location}]</span>
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Footer */}
        <div className="px-6 py-4 bg-slate-50 border-t border-slate-200 flex justify-end">
          <button
            onClick={onClose}
            className="px-4 py-2 rounded-xl text-xs font-medium bg-white border border-slate-300 text-slate-700 hover:bg-slate-100 transition-colors"
          >
            닫기
          </button>
        </div>
      </div>
    </div>
  );
};
