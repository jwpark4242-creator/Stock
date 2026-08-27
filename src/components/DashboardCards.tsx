import React from 'react';
import { AlertCircle, Clock, AlertTriangle, XCircle, Copy, HelpCircle } from 'lucide-react';

interface DashboardCardsProps {
  counts: {
    expired: number;
    imminent: number;
    shortage: number;
    error: number;
    duplicate: number;
    missing: number;
    total: number;
  };
  currentFilter: string;
  onSelectFilter: (filter: string) => void;
}

export const DashboardCards: React.FC<DashboardCardsProps> = ({
  counts,
  currentFilter,
  onSelectFilter
}) => {
  const cards = [
    {
      id: 'EXPIRED',
      label: '유효기간 만료',
      count: counts.expired,
      color: 'bg-rose-50 border-rose-200 text-rose-900',
      badgeColor: 'bg-rose-600 text-white',
      icon: <AlertCircle className="w-4 h-4 text-rose-600" />
    },
    {
      id: 'IMMINENT',
      label: '유효기간 임박 (30일 이내)',
      count: counts.imminent,
      color: 'bg-amber-50 border-amber-200 text-amber-900',
      badgeColor: 'bg-amber-600 text-white',
      icon: <Clock className="w-4 h-4 text-amber-600" />
    },
    {
      id: 'SHORTAGE',
      label: '잔량 부족 (20% 이하)',
      count: counts.shortage,
      color: 'bg-orange-50 border-orange-200 text-orange-900',
      badgeColor: 'bg-orange-600 text-white',
      icon: <AlertTriangle className="w-4 h-4 text-orange-600" />
    },
    {
      id: 'ERROR',
      label: '데이터 오류 (>100% 등)',
      count: counts.error,
      color: 'bg-purple-50 border-purple-200 text-purple-900',
      badgeColor: 'bg-purple-600 text-white',
      icon: <XCircle className="w-4 h-4 text-purple-600" />
    },
    {
      id: 'DUPLICATE',
      label: '중복 등록 후보 (CAS 동일)',
      count: counts.duplicate,
      color: 'bg-blue-50 border-blue-200 text-blue-900',
      badgeColor: 'bg-blue-600 text-white',
      icon: <Copy className="w-4 h-4 text-blue-600" />
    },
    {
      id: 'MISSING',
      label: '결측 데이터 (일자/잔량 공란)',
      count: counts.missing,
      color: 'bg-slate-50 border-slate-200 text-slate-800',
      badgeColor: 'bg-slate-600 text-white',
      icon: <HelpCircle className="w-4 h-4 text-slate-700" />
    },
  ];

  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 mb-6">
      {cards.map(card => {
        const isActive = currentFilter === card.id;
        return (
          <div
            key={card.id}
            onClick={() => onSelectFilter(isActive ? 'ALL' : card.id)}
            className={`cursor-pointer rounded-xl p-3 border transition-all duration-200 flex flex-col justify-between shadow-2xs hover:shadow-md ${card.color} ${
              isActive ? 'ring-2 ring-indigo-600 ring-offset-1 font-semibold' : 'opacity-90 hover:opacity-100'
            }`}
          >
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-medium tracking-tight line-clamp-1">{card.label}</span>
              {card.icon}
            </div>
            <div className="flex items-baseline justify-between">
              <span className="text-2xl font-extrabold tracking-tight">{card.count}</span>
              <span className={`text-[10px] px-1.5 py-0.5 rounded-full font-semibold ${card.badgeColor}`}>
                {isActive ? '필터링 중' : '조회'}
              </span>
            </div>
          </div>
        );
      })}
    </div>
  );
};
