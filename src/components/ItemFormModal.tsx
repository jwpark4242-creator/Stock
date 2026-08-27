import React, { useState } from 'react';
import { ReagentItem } from '../types';
import { X, Check } from 'lucide-react';

interface ItemFormModalProps {
  initialItem?: ReagentItem | null;
  onClose: () => void;
  onSave: (item: ReagentItem) => void;
  nextId: string;
}

export const ItemFormModal: React.FC<ItemFormModalProps> = ({
  initialItem,
  onClose,
  onSave,
  nextId
}) => {
  const [formData, setFormData] = useState<ReagentItem>(
    initialItem || {
      reagent_id: nextId,
      reagent_name: '',
      cas_no: '',
      hazard_class: '해당없음',
      storage_temp: 'RT',
      location: 'LAB-1 A-01',
      init_qty: 100,
      remain_qty: 100,
      qty_unit: 'g',
      receipt_date: '2026-08-27',
      expiry_date: '2028-12-31',
      emp_name: '',
      remark: ''
    }
  );

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.reagent_name || !formData.cas_no) {
      alert('시약명과 CAS 번호는 필수 입력 항목입니다.');
      return;
    }
    onSave(formData);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-xs">
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-xl overflow-hidden border border-slate-200 animate-in fade-in zoom-in-95 duration-150">
        {/* Header */}
        <div className="px-6 py-4 bg-slate-50 border-b border-slate-200 flex items-center justify-between">
          <h2 className="text-lg font-bold text-slate-900">
            {initialItem ? '시약 정보 수정' : '신규 시약 등록'}
          </h2>
          <button
            onClick={onClose}
            className="p-1 rounded-lg text-slate-700 hover:text-slate-900 hover:bg-slate-200/60 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="p-6 space-y-4 max-h-[75vh] overflow-y-auto">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">시약 ID</label>
              <input
                type="text"
                value={formData.reagent_id}
                disabled
                className="w-full bg-slate-100 border border-slate-200 rounded-xl px-3 py-2 text-sm text-slate-700 font-mono cursor-not-allowed"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">시약명 *</label>
              <input
                type="text"
                required
                value={formData.reagent_name}
                onChange={e => setFormData({ ...formData, reagent_name: e.target.value })}
                placeholder="예: MMA-X"
                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">CAS 번호 *</label>
              <input
                type="text"
                required
                value={formData.cas_no}
                onChange={e => setFormData({ ...formData, cas_no: e.target.value })}
                placeholder="예: 900-01-1"
                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-sm text-slate-900 font-mono focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">보관 위치</label>
              <input
                type="text"
                value={formData.location}
                onChange={e => setFormData({ ...formData, location: e.target.value })}
                placeholder="예: LAB-2 A-01"
                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">위험물 등급</label>
              <select
                value={formData.hazard_class}
                onChange={e => setFormData({ ...formData, hazard_class: e.target.value })}
                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              >
                <option value="인화성">인화성</option>
                <option value="독성">독성</option>
                <option value="부식성">부식성</option>
                <option value="산화성">산화성</option>
                <option value="해당없음">해당없음</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">보관 온도</label>
              <select
                value={formData.storage_temp}
                onChange={e => setFormData({ ...formData, storage_temp: e.target.value })}
                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              >
                <option value="RT">RT (상온)</option>
                <option value="4℃">4℃ (냉장)</option>
                <option value="-20℃">-20℃ (냉동)</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">초기 입고량</label>
              <input
                type="number"
                step="any"
                value={formData.init_qty}
                onChange={e => setFormData({ ...formData, init_qty: Number(e.target.value) })}
                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">현재 잔량 (공란 가능)</label>
              <input
                type="number"
                step="any"
                value={formData.remain_qty !== null ? formData.remain_qty : ''}
                onChange={e => setFormData({ ...formData, remain_qty: e.target.value === '' ? null : Number(e.target.value) })}
                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">단위</label>
              <select
                value={formData.qty_unit}
                onChange={e => setFormData({ ...formData, qty_unit: e.target.value })}
                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              >
                <option value="g">g</option>
                <option value="mL">mL</option>
                <option value="kg">kg</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">입고일</label>
              <input
                type="date"
                value={formData.receipt_date}
                onChange={e => setFormData({ ...formData, receipt_date: e.target.value })}
                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">유효기간 (공란 가능)</label>
              <input
                type="date"
                value={formData.expiry_date || ''}
                onChange={e => setFormData({ ...formData, expiry_date: e.target.value || null })}
                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">담당 연구원</label>
              <input
                type="text"
                value={formData.emp_name}
                onChange={e => setFormData({ ...formData, emp_name: e.target.value })}
                placeholder="예: 홍길동"
                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">비고</label>
              <input
                type="text"
                value={formData.remark || ''}
                onChange={e => setFormData({ ...formData, remark: e.target.value })}
                placeholder="예: 개봉 사용중"
                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>
          </div>

          <div className="pt-4 flex justify-end space-x-3">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl text-xs font-medium bg-white border border-slate-300 text-slate-700 hover:bg-slate-100 transition-colors"
            >
              취소
            </button>
            <button
              type="submit"
              className="inline-flex items-center px-4 py-2 rounded-xl text-xs font-semibold bg-indigo-600 text-white hover:bg-indigo-700 transition-colors shadow-sm"
            >
              <Check className="w-4 h-4 mr-1.5" />
              저장
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
