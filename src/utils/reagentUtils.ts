import { ReagentItem, ComputedReagent, DuplicateGroup } from '../types';

export const BASE_DATE_STR = '2026-08-27';

// Date difference in days (expiry - base)
export function calculateDday(expiryDateStr: string | null, baseDateStr: string = BASE_DATE_STR): number | null {
  if (!expiryDateStr || expiryDateStr.trim() === '') return null;
  const exp = new Date(expiryDateStr.trim());
  const base = new Date(baseDateStr);
  if (isNaN(exp.getTime()) || isNaN(base.getTime())) return null;

  // Zero out time part for accurate day difference
  const expTime = Date.UTC(exp.getFullYear(), exp.getMonth(), exp.getDate());
  const baseTime = Date.UTC(base.getFullYear(), base.getMonth(), base.getDate());
  const diffDays = Math.round((expTime - baseTime) / (1000 * 60 * 60 * 24));
  return diffDays;
}

export function processReagents(items: ReagentItem[]): { computed: ComputedReagent[]; duplicateGroups: DuplicateGroup[] } {
  // First pass: detect duplicate candidate groups (same cas_no, different raw reagent_name)
  const casMap = new Map<string, Set<string>>();
  items.forEach(item => {
    const cas = item.cas_no?.trim() || '';
    const name = item.reagent_name?.trim() || '';
    if (!cas) return;
    if (!casMap.has(cas)) {
      casMap.set(cas, new Set());
    }
    casMap.get(cas)!.add(name);
  });

  const duplicateCasSet = new Set<string>();
  casMap.forEach((names, cas) => {
    if (names.size >= 2) {
      duplicateCasSet.add(cas);
    }
  });

  // Second pass: compute properties for each item
  const computed: ComputedReagent[] = items.map(item => {
    const d_day = calculateDday(item.expiry_date);
    
    // Expiry state
    let expiry_state: ComputedReagent['expiry_state'] = '정상';
    if (d_day === null) {
      expiry_state = '유효기간 미기재';
    } else if (d_day <= 0) {
      expiry_state = '만료';
    } else if (d_day <= 30) {
      expiry_state = '임박';
    } else {
      expiry_state = '정상';
    }

    // Quantity rate & state
    let qty_rate: number | null = null;
    let qty_state: ComputedReagent['qty_state'] = '정상';

    const init = Number(item.init_qty);
    const remain = item.remain_qty !== null && item.remain_qty !== undefined && String(item.remain_qty).trim() !== '' 
      ? Number(item.remain_qty) 
      : null;

    if (remain === null) {
      qty_state = '잔량 미기재';
    } else if (isNaN(init) || init <= 0 || isNaN(remain)) {
      qty_state = '데이터 오류';
    } else {
      const rawRate = (remain / init) * 100;
      qty_rate = Math.round(rawRate * 10) / 10;
      if (rawRate > 100) {
        qty_state = '데이터 오류';
      } else if (rawRate <= 20) {
        qty_state = '부족';
      } else {
        qty_state = '정상';
      }
    }

    const is_duplicate_candidate = duplicateCasSet.has(item.cas_no?.trim() || '');

    // Warn rank: 만료(0), 데이터 오류(1), 부족(2), 임박(3), 중복후보(4), 정상(5)
    let warn_rank = 5;
    const warnings: string[] = [];

    if (expiry_state === '만료') {
      warn_rank = Math.min(warn_rank, 0);
      warnings.push('만료');
    }
    if (qty_state === '데이터 오류') {
      warn_rank = Math.min(warn_rank, 1);
      warnings.push('데이터 오류');
    }
    if (qty_state === '부족') {
      warn_rank = Math.min(warn_rank, 2);
      warnings.push('부족');
    }
    if (expiry_state === '임박') {
      warn_rank = Math.min(warn_rank, 3);
      warnings.push('임박');
    }
    if (is_duplicate_candidate) {
      warn_rank = Math.min(warn_rank, 4);
      warnings.push('중복 후보');
    }
    // Check missing fields warning if needed
    if (!item.expiry_date || item.remain_qty === null || item.remain_qty === undefined) {
      warnings.push('결측');
    }

    return {
      ...item,
      d_day,
      expiry_state,
      qty_rate,
      qty_state,
      is_duplicate_candidate,
      warn_rank,
      warnings
    };
  });

  // Build duplicate groups detail
  const duplicateGroups: DuplicateGroup[] = [];
  duplicateCasSet.forEach(cas => {
    const groupItems = computed.filter(i => i.cas_no?.trim() === cas);
    const namesSet = casMap.get(cas)!;
    const names = Array.from(namesSet);
    const nameCounts: DuplicateGroup['nameCounts'] = {};

    names.forEach(name => {
      const matching = groupItems.filter(i => i.reagent_name?.trim() === name);
      const totalRemain = matching.reduce((sum, i) => sum + (i.remain_qty || 0), 0);
      nameCounts[name] = {
        count: matching.length,
        totalRemain: Math.round(totalRemain * 10) / 10,
        unit: matching[0]?.qty_unit || 'g'
      };
    });

    duplicateGroups.push({
      cas_no: cas,
      names,
      nameCounts,
      items: groupItems
    });
  });

  return { computed, duplicateGroups };
}

// Format D-day for badge
export function formatDday(d_day: number | null): string {
  if (d_day === null) return '미기재';
  if (d_day === 0) return 'D-DAY';
  if (d_day < 0) return `D+${Math.abs(d_day)}`;
  return `D-${d_day}`;
}

// CSV Parser helper
export function parseCSV(text: string): ReagentItem[] {
  const lines = text.split(/\r?\n/).filter(line => line.trim() !== '');
  if (lines.length < 2) return [];

  // Parse header
  const headerLine = lines[0];
  const headers = parseCSVLine(headerLine).map(h => h.trim().toLowerCase());

  const results: ReagentItem[] = [];

  for (let i = 1; i < lines.length; i++) {
    const values = parseCSVLine(lines[i]);
    if (values.length === 0) continue;

    const rowObj: any = {};
    headers.forEach((h, idx) => {
      rowObj[h] = values[idx] !== undefined ? values[idx].trim() : '';
    });

    results.push({
      reagent_id: rowObj['reagent_id'] || `RG-${String(i).padStart(3, '0')}`,
      reagent_name: rowObj['reagent_name'] || '',
      cas_no: rowObj['cas_no'] || '',
      hazard_class: rowObj['hazard_class'] || '해당없음',
      storage_temp: rowObj['storage_temp'] || 'RT',
      location: rowObj['location'] || 'LAB-1 A-01',
      init_qty: rowObj['init_qty'] !== '' && !isNaN(Number(rowObj['init_qty'])) ? Number(rowObj['init_qty']) : 100,
      remain_qty: rowObj['remain_qty'] !== '' && rowObj['remain_qty'] !== undefined && !isNaN(Number(rowObj['remain_qty'])) ? Number(rowObj['remain_qty']) : null,
      qty_unit: rowObj['qty_unit'] || 'g',
      receipt_date: rowObj['receipt_date'] || BASE_DATE_STR,
      expiry_date: rowObj['expiry_date'] !== '' && rowObj['expiry_date'] !== undefined ? rowObj['expiry_date'] : null,
      emp_name: rowObj['emp_name'] || '연구원',
      remark: rowObj['remark'] || ''
    });
  }

  return results;
}

function parseCSVLine(line: string): string[] {
  const result: string[] = [];
  let cur = '';
  let inQuotes = false;

  for (let i = 0; i < line.length; i++) {
    const char = line[i];
    if (char === '"') {
      inQuotes = !inQuotes;
    } else if ((char === ',' || char === '\t') && !inQuotes) {
      result.push(cur);
      cur = '';
    } else {
      cur += char;
    }
  }
  result.push(cur);
  return result.map(s => s.replace(/^"|"$/g, '').trim());
}
