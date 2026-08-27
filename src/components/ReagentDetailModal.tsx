import React, { useState } from 'react';
import { ComputedReagent } from '../types';
import { formatDday, BASE_DATE_STR } from '../utils/reagentUtils';
import { X, Edit3, Trash2, ShieldAlert, Calendar, Package, MapPin, User, FileText, Check } from 'lucide-react';

interface ReagentDetailModalProps {
  item: ComputedReagent;
  onClose: () => void;
  onEdit: (item: ComputedReagent) => void;
  onDelete: (reagent_id: string) => void;
}

export const ReagentDetailModal: React.FC<ReagentDetailModalProps> = ({
  item,
  onClose,
  onEdit,
  onDelete
}) => {
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-xs">
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-2xl overflow-hidden border border-slate-200 animate-in fade-in zoom-in-95 duration-150">
        {/* Modal Header */}
        <div className="px-6 py-4 bg-slate-50 border-b border-slate-200 flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <span className="font-mono text-sm font-bold bg-indigo-100 text-indigo-700 px-2.5 py-1 rounded-lg border border-indigo-200">
              {item.reagent_id}
            </span>
            <h2 className="text-lg font-bold text-slate-900">{item.reagent_name}</h2>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded-lg text-slate-700 hover:text-slate-900 hover:bg-slate-200/60 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-6 max-h-[75vh] overflow-y-auto space-y-6">
          {/* Status Alert badges */}
          <div className="flex flex-wrap gap-2">
            <span className={`px-3 py-1 rounded-full text-xs font-bold ${
              item.expiry_state === '만료' ? 'bg-rose-100 text-rose-800 border border-rose-200' :
              item.expiry_state === '임박' ? 'bg-amber-100 text-amber-800 border border-amber-200' :
              'bg-emerald-100 text-emerald-800 border border-emerald-200'
            }`}>
              유효기간: {item.expiry_state} ({formatDday(item.d_day)})
            </span>
            <span className={`px-3 py-1 rounded-full text-xs font-bold ${
              item.qty_state === '부족' ? 'bg-orange-100 text-orange-800 border border-orange-200' :
              item.qty_state === '데이터 오류' ? 'bg-purple-100 text-purple-800 border border-purple-200' :
              'bg-emerald-100 text-emerald-800 border border-emerald-200'
            }`}>
              잔량 상태: {item.qty_state} {item.qty_rate !== null ? `(${item.qty_rate}%)` : ''}
            </span>
            {item.is_duplicate_candidate && (
              <span className="px-3 py-1 rounded-full text-xs font-bold bg-blue-100 text-blue-800 border border-blue-200">
                중복 등록 후보 (동일 CAS 상이 명칭)
              </span>
            )}
          </div>

          {/* Details Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 bg-slate-50 p-4 rounded-xl border border-slate-200">
            <div>
              <span className="text-xs font-medium text-slate-700 block mb-1">CAS 번호</span>
              <span className="font-mono text-sm font-semibold text-slate-900">{item.cas_no}</span>
            </div>
            <div>
              <span className="text-xs font-medium text-slate-700 block mb-1">보관 위치</span>
              <span className="text-sm font-semibold text-slate-900 flex items-center">
                <MapPin className="w-4 h-4 mr-1 text-slate-700" />
                {item.location}
              </span>
            </div>
            <div>
              <span className="text-xs font-medium text-slate-700 block mb-1">위험물 등급</span>
              <span className="text-sm font-semibold text-slate-900">{item.hazard_class}</span>
            </div>
            <div>
              <span className="text-xs font-medium text-slate-700 block mb-1">보관 온도</span>
              <span className="text-sm font-semibold text-slate-900">{item.storage_temp}</span>
            </div>
            <div>
              <span className="text-xs font-medium text-slate-700 block mb-1">초기 입고량 / 잔량</span>
              <span className="text-sm font-semibold text-slate-900 flex items-center">
                <Package className="w-4 h-4 mr-1 text-slate-700" />
                {item.remain_qty !== null ? item.remain_qty : '공란'} / {item.init_qty} {item.qty_unit}
              </span>
            </div>
            <div>
              <span className="text-xs font-medium text-slate-700 block mb-1">담당 연구원</span>
              <span className="text-sm font-semibold text-slate-900 flex items-center">
                <User className="w-4 h-4 mr-1 text-slate-700" />
                {item.emp_name}
              </span>
            </div>
            <div>
              <span className="text-xs font-medium text-slate-700 block mb-1">입고일 / 유효기간</span>
              <span className="text-sm font-semibold text-slate-900 flex items-center">
                <Calendar className="w-4 h-4 mr-1 text-slate-700" />
                {item.receipt_date} ~ {item.expiry_date || '미기재'}
              </span>
            </div>
            <div>
              <span className="text-xs font-medium text-slate-700 block mb-1">비고</span>
              <span className="text-sm text-slate-700">{item.remark || '없음'}</span>
            </div>
          </div>

          {/* Calculation verification box */}
          <div className="border border-indigo-100 bg-indigo-50/50 p-4 rounded-xl">
            <h4 className="text-xs font-bold text-indigo-900 mb-2 uppercase tracking-wide">판정 근거 산식 확인</h4>
            <ul className="text-xs text-indigo-950 space-y-1">
              <li>• 기준일: <strong className="font-semibold">{BASE_DATE_STR}</strong></li>
              <li>• D-day 계산: expiry_date({item.expiry_date || 'N/A'}) - base_date = <strong className="font-semibold">{item.d_day !== null ? `${item.d_day}일 (${formatDday(item.d_day)})` : '산출 불가 (미기재)'}</strong></li>
              <li>• 잔량률 계산: remain_qty({item.remain_qty ?? 'N/A'}) ÷ init_qty({item.init_qty}) × 100 = <strong className="font-semibold">{item.qty_rate !== null ? `${item.qty_rate}%` : '산출 불가'}</strong></li>
            </ul>
          </div>

          {showDeleteConfirm && (
            <div className="bg-rose-50 border border-rose-200 p-4 rounded-xl flex items-center justify-between">
              <div className="flex items-center space-x-2 text-rose-800 text-sm font-medium">
                <ShieldAlert className="w-5 h-5 text-rose-600 flex-shrink-0" />
                <span>정말 이 시약 항목을 삭제하시겠습니까?</span>
              </div>
              <div className="flex space-x-2">
                <button
                  onClick={() => setShowDeleteConfirm(false)}
                  className="px-3 py-1.5 rounded-lg text-xs font-medium bg-white border border-rose-300 text-rose-700 hover:bg-rose-100"
                >
                  취소
                </button>
                <button
                  onClick={() => onDelete(item.reagent_id)}
                  className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-rose-600 text-white hover:bg-rose-700"
                >
                  삭제 확인
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Modal Footer */}
        <div className="px-6 py-4 bg-slate-50 border-t border-slate-200 flex items-center justify-between">
          {!showDeleteConfirm ? (
            <button
              onClick={() => setShowDeleteConfirm(true)}
              className="inline-flex items-center px-3 py-2 rounded-lg text-xs font-medium bg-white text-rose-600 border border-rose-200 hover:bg-rose-50 transition-colors"
            >
              <Trash2 className="w-4 h-4 mr-1.5" />
              삭제
            </button>
          ) : <div />}

          <div className="flex space-x-3">
            <button
              onClick={onClose}
              className="px-4 py-2 rounded-xl text-xs font-medium bg-white border border-slate-300 text-slate-700 hover:bg-slate-100 transition-colors"
            >
              닫기
            </button>
            <button
              onClick={() => {
                onClose();
                onEdit(item);
              }}
              className="inline-flex items-center px-4 py-2 rounded-xl text-xs font-semibold bg-indigo-600 text-white hover:bg-indigo-700 transition-colors shadow-sm"
            >
              <Edit3 className="w-4 h-4 mr-1.5" />
              수정
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
