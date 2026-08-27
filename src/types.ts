export interface ReagentItem {
  reagent_id: string;
  reagent_name: string;
  cas_no: string;
  hazard_class: string;
  storage_temp: string;
  location: string;
  init_qty: number;
  remain_qty: number | null;
  qty_unit: string;
  receipt_date: string;
  expiry_date: string | null;
  emp_name: string;
  remark?: string;
}

export interface ComputedReagent extends ReagentItem {
  d_day: number | null;
  expiry_state: '만료' | '임박' | '정상' | '유효기간 미기재';
  qty_rate: number | null;
  qty_state: '데이터 오류' | '부족' | '정상' | '잔량 미기재';
  is_duplicate_candidate: boolean;
  warn_rank: number; // 0: 만료, 1: 데이터 오류, 2: 부족, 3: 임박, 4: 중복후보, 5: 정상
  warnings: string[];
}

export interface DuplicateGroup {
  cas_no: string;
  names: string[];
  nameCounts: { [name: string]: { count: number; totalRemain: number; unit: string } };
  items: ComputedReagent[];
}

export type FilterState = {
  search: string;
  statusFilter: 'ALL' | 'EXPIRED' | 'IMMINENT' | 'SHORTAGE' | 'ERROR' | 'DUPLICATE' | 'MISSING' | 'NORMAL';
  hazardFilter: string;
  storageFilter: string;
  labFilter: string;
  sortBy: 'default' | 'expiry' | 'qtyRate' | 'name' | 'id';
};
