import React from 'react';
import { ComputedReagent } from '../types';
import { formatDday } from '../utils/reagentUtils';
import { AlertTriangle, AlertCircle, Copy, CheckCircle2, ShieldAlert } from 'lucide-react';

interface ReagentTableProps {
  items: ComputedReagent[];
  onSelectItem: (item: ComputedReagent) => void;
}

export const ReagentTable: React.FC<ReagentTableProps> = ({ items, onSelectItem }) => {
  if (items.length === 0) {
    return (
      <div className="bg-white rounded-xl border border-slate-200 p-12 text-center shadow-xs">
        <ShieldAlert className="w-12 h-12 text-slate-700 mx-auto mb-3" />
        <h3 className="text-base font-semibold text-slate-800 mb-1">조건에 해당하는 시약이 없습니다</h3>
        <p className="text-sm text-slate-700">검색어 또는 필터 조건을 변경하거나 초기화해 주세요.</p>
      </div>
    );
  }

  // Helper for hazard class badge color
  const getHazardBadge = (hazard: string) => {
    switch (hazard) {
      case '인화성':
        return 'bg-rose-100 text-rose-800 border-rose-200';
      case '독성':
        return 'bg-purple-100 text-purple-800 border-purple-200';
      case '부식성':
        return 'bg-amber-100 text-amber-800 border-amber-200';
      case '산화성':
        return 'bg-blue-100 text-blue-800 border-blue-200';
      case '해당없음':
        return 'bg-slate-100 text-slate-700 border-slate-200';
      default:
        return 'bg-slate-100 text-slate-600 border-slate-200';
    }
  };

  // Helper for storage temp badge color
  const getStorageBadge = (temp: string) => {
    if (temp === '-20℃') return 'bg-indigo-900 text-white';
    if (temp === '4℃') return 'bg-sky-100 text-sky-800 border-sky-200';
    return 'bg-slate-100 text-slate-700 border-slate-200';
  };

  // Helper for expiry badge color
  const getExpiryBadge = (state: ComputedReagent['expiry_state'], d_day: number | null) => {
    const text = formatDday(d_day);
    switch (state) {
      case '만료':
        return <span className="px-2 py-0.5 rounded-full text-xs font-bold bg-rose-600 text-white shadow-2xs">{text} (만료)</span>;
      case '임박':
        return <span className="px-2 py-0.5 rounded-full text-xs font-semibold bg-amber-500 text-white shadow-2xs">{text} (임박)</span>;
      case '정상':
        return <span className="px-2 py-0.5 rounded-full text-xs font-medium bg-emerald-100 text-emerald-800 border border-emerald-200">{text}</span>;
      case '유효기간 미기재':
        return <span className="px-2 py-0.5 rounded-full text-xs font-medium bg-slate-100 text-slate-700 border border-slate-200">미기재</span>;
    }
  };

  return (
    <div className="bg-white rounded-xl border border-slate-200 overflow-hidden shadow-xs">
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-slate-50 border-b border-slate-200 text-slate-700 text-xs font-semibold uppercase tracking-wider">
              <th className="py-3 px-4">시약 ID / 명칭</th>
              <th className="py-3 px-4">CAS 번호</th>
              <th className="py-3 px-4">위험물 / 보관</th>
              <th className="py-3 px-4">보관 위치</th>
              <th className="py-3 px-4">유효기간</th>
              <th className="py-3 px-4">잔량 및 잔량률</th>
              <th className="py-3 px-4">담당자</th>
              <th className="py-3 px-4 text-right">상태 판정</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 text-sm">
            {items.map((item) => {
              const hasError = item.qty_state === '데이터 오류';
              const isShortage = item.qty_state === '부족';
              const isMissing = item.remain_qty === null || !item.expiry_date;

              return (
                <tr
                  key={item.reagent_id}
                  onClick={() => onSelectItem(item)}
                  className="hover:bg-slate-50/80 transition-colors cursor-pointer group"
                >
                  {/* ID & Name */}
                  <td className="py-3.5 px-4">
                    <div className="flex items-center space-x-2">
                      <span className="font-mono text-xs font-bold text-slate-700">{item.reagent_id}</span>
                      <span className="font-semibold text-slate-900 group-hover:text-indigo-600 transition-colors">
                        {item.reagent_name}
                      </span>
                      {item.is_duplicate_candidate && (
                        <span
                          title="동일 CAS 번호에 다른 명칭 존재 (중복 후보)"
                          className="inline-flex items-center px-1.5 py-0.5 rounded text-[10px] font-bold bg-blue-100 text-blue-800 border border-blue-200"
                        >
                          중복?
                        </span>
                      )}
                    </div>
                    {item.remark && (
                      <p className="text-xs text-slate-700 mt-0.5 italic truncate max-w-xs">{item.remark}</p>
                    )}
                  </td>

                  {/* CAS No */}
                  <td className="py-3.5 px-4 font-mono text-xs text-slate-700">{item.cas_no}</td>

                  {/* Hazard & Storage */}
                  <td className="py-3.5 px-4">
                    <div className="flex items-center space-x-1.5">
                      <span className={`px-2 py-0.5 rounded-md text-[11px] font-medium border ${getHazardBadge(item.hazard_class)}`}>
                        {item.hazard_class}
                      </span>
                      <span className={`px-2 py-0.5 rounded-md text-[11px] font-medium border ${getStorageBadge(item.storage_temp)}`}>
                        {item.storage_temp}
                      </span>
                    </div>
                  </td>

                  {/* Location */}
                  <td className="py-3.5 px-4 text-slate-700 font-medium text-xs">{item.location}</td>

                  {/* Expiry */}
                  <td className="py-3.5 px-4">
                    {getExpiryBadge(item.expiry_state, item.d_day)}
                    <div className="text-[11px] text-slate-700 mt-0.5">{item.expiry_date || '미기재'}</div>
                  </td>

                  {/* Quantity & Rate */}
                  <td className="py-3.5 px-4 w-48">
                    {item.remain_qty === null ? (
                      <span className="text-xs text-slate-700 italic">잔량 미기재</span>
                    ) : hasError ? (
                      <div>
                        <span className="text-xs font-bold text-purple-700">데이터 오류</span>
                        <div className="text-[11px] text-slate-700">
                          {item.remain_qty} / {item.init_qty} {item.qty_unit}
                        </div>
                      </div>
                    ) : (
                      <div>
                        <div className="flex justify-between text-xs mb-1">
                          <span className="font-semibold text-slate-700">
                            {item.remain_qty} / {item.init_qty} {item.qty_unit}
                          </span>
                          <span className={`font-bold ${isShortage ? 'text-orange-600' : 'text-slate-700'}`}>
                            {item.qty_rate}%
                          </span>
                        </div>
                        {/* Progress bar */}
                        <div className="w-full bg-slate-100 rounded-full h-2 overflow-hidden">
                          <div
                            className={`h-2 rounded-full transition-all duration-300 ${
                              isShortage ? 'bg-orange-500' : 'bg-emerald-500'
                            }`}
                            style={{ width: `${Math.min(item.qty_rate || 0, 100)}%` }}
                          />
                        </div>
                      </div>
                    )}
                  </td>

                  {/* Employee */}
                  <td className="py-3.5 px-4 text-xs text-slate-700">{item.emp_name}</td>

                  {/* Warnings / Status badges */}
                  <td className="py-3.5 px-4 text-right">
                    <div className="flex items-center justify-end space-x-1 flex-wrap gap-y-1">
                      {item.expiry_state === '만료' && (
                        <span className="px-1.5 py-0.5 rounded text-[10px] font-bold bg-rose-100 text-rose-800 border border-rose-200">만료</span>
                      )}
                      {item.qty_state === '부족' && (
                        <span className="px-1.5 py-0.5 rounded text-[10px] font-bold bg-orange-100 text-orange-800 border border-orange-200">부족</span>
                      )}
                      {item.qty_state === '데이터 오류' && (
                        <span className="px-1.5 py-0.5 rounded text-[10px] font-bold bg-purple-100 text-purple-800 border border-purple-200">오류</span>
                      )}
                      {item.is_duplicate_candidate && (
                        <span className="px-1.5 py-0.5 rounded text-[10px] font-bold bg-blue-100 text-blue-800 border border-blue-200">중복후보</span>
                      )}
                      {item.warn_rank === 5 && !isMissing && (
                        <span className="inline-flex items-center px-1.5 py-0.5 rounded text-[10px] font-medium bg-emerald-50 text-emerald-700 border border-emerald-200">
                          <CheckCircle2 className="w-3 h-3 mr-0.5 text-emerald-600" />
                          정상
                        </span>
                      )}
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
};
