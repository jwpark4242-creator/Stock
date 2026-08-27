import React, { useState, useEffect, useMemo } from 'react';
import { ReagentItem, ComputedReagent, FilterState } from './types';
import { DEFAULT_REAGENTS } from './data/defaultData';
import { processReagents } from './utils/reagentUtils';
import { Header } from './components/Header';
import { DashboardCards } from './components/DashboardCards';
import { FilterBar } from './components/FilterBar';
import { ReagentTable } from './components/ReagentTable';
import { ReagentDetailModal } from './components/ReagentDetailModal';
import { ImportModal } from './components/ImportModal';
import { ItemFormModal } from './components/ItemFormModal';
import { DuplicateGroupsModal } from './components/DuplicateGroupsModal';

const LOCAL_STORAGE_KEY = 'REAGENT_INVENTORY_DATA_V1';

export default function App() {
  const [reagents, setReagents] = useState<ReagentItem[]>(() => {
    try {
      const saved = localStorage.getItem(LOCAL_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) {
          return parsed;
        }
      }
    } catch (e) {
      console.error('Failed to load from localStorage', e);
    }
    return DEFAULT_REAGENTS;
  });

  // Save to localStorage whenever reagents change
  useEffect(() => {
    try {
      localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(reagents));
    } catch (e) {
      console.error('Failed to save to localStorage', e);
    }
  }, [reagents]);

  const [filterState, setFilterState] = useState<FilterState>({
    search: '',
    statusFilter: 'ALL',
    hazardFilter: 'ALL',
    storageFilter: 'ALL',
    labFilter: 'ALL',
    sortBy: 'default'
  });

  const [selectedItem, setSelectedItem] = useState<ComputedReagent | null>(null);
  const [isImportOpen, setIsImportOpen] = useState(false);
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<ReagentItem | null>(null);
  const [isDuplicatesOpen, setIsDuplicatesOpen] = useState(false);
  const [copied, setCopied] = useState(false);

  // Process computed data & duplicate groups
  const { computed, duplicateGroups } = useMemo(() => {
    return processReagents(reagents);
  }, [reagents]);

  // Dashboard counts
  const counts = useMemo(() => {
    let expired = 0;
    let imminent = 0;
    let shortage = 0;
    let error = 0;
    let missing = 0;

    computed.forEach(item => {
      if (item.expiry_state === '만료') expired++;
      if (item.expiry_state === '임박') imminent++;
      if (item.qty_state === '부족') shortage++;
      if (item.qty_state === '데이터 오류') error++;
      if (!item.expiry_date || item.remain_qty === null || item.remain_qty === undefined) missing++;
    });

    return {
      expired,
      imminent,
      shortage,
      error,
      duplicate: duplicateGroups.length,
      missing,
      total: computed.length
    };
  }, [computed, duplicateGroups]);

  // Filter and sort items
  const filteredItems = useMemo(() => {
    return computed.filter(item => {
      // Search query (name, cas, location, emp)
      if (filterState.search.trim() !== '') {
        const q = filterState.search.toLowerCase();
        const matchName = item.reagent_name?.toLowerCase().includes(q);
        const matchCas = item.cas_no?.toLowerCase().includes(q);
        const matchLoc = item.location?.toLowerCase().includes(q);
        const matchEmp = item.emp_name?.toLowerCase().includes(q);
        if (!matchName && !matchCas && !matchLoc && !matchEmp) return false;
      }

      // Status filter
      if (filterState.statusFilter === 'EXPIRED' && item.expiry_state !== '만료') return false;
      if (filterState.statusFilter === 'IMMINENT' && item.expiry_state !== '임박') return false;
      if (filterState.statusFilter === 'SHORTAGE' && item.qty_state !== '부족') return false;
      if (filterState.statusFilter === 'ERROR' && item.qty_state !== '데이터 오류') return false;
      if (filterState.statusFilter === 'DUPLICATE' && !item.is_duplicate_candidate) return false;
      if (filterState.statusFilter === 'MISSING' && item.expiry_date && item.remain_qty !== null) return false;
      if (filterState.statusFilter === 'NORMAL' && item.warn_rank !== 5) return false;

      // Hazard filter
      if (filterState.hazardFilter !== 'ALL' && item.hazard_class !== filterState.hazardFilter) return false;

      // Storage filter
      if (filterState.storageFilter !== 'ALL' && item.storage_temp !== filterState.storageFilter) return false;

      // Lab filter
      if (filterState.labFilter !== 'ALL' && !item.location?.startsWith(filterState.labFilter)) return false;

      return true;
    }).sort((a, b) => {
      if (filterState.sortBy === 'expiry') {
        if (a.d_day === null) return 1;
        if (b.d_day === null) return -1;
        return a.d_day - b.d_day;
      }
      if (filterState.sortBy === 'qtyRate') {
        if (a.qty_rate === null) return 1;
        if (b.qty_rate === null) return -1;
        return a.qty_rate - b.qty_rate;
      }
      if (filterState.sortBy === 'name') {
        return a.reagent_name.localeCompare(b.reagent_name);
      }
      if (filterState.sortBy === 'id') {
        return a.reagent_id.localeCompare(b.reagent_id);
      }

      // Default sort: warn_rank asc, then d_day asc, then qty_rate asc, then reagent_id asc
      if (a.warn_rank !== b.warn_rank) {
        return a.warn_rank - b.warn_rank;
      }
      if (a.d_day !== null && b.d_day !== null && a.d_day !== b.d_day) {
        return a.d_day - b.d_day;
      }
      if (a.qty_rate !== null && b.qty_rate !== null && a.qty_rate !== b.qty_rate) {
        return a.qty_rate - b.qty_rate;
      }
      return a.reagent_id.localeCompare(b.reagent_id);
    });
  }, [computed, filterState]);

  // Handlers
  const handleResetData = () => {
    if (window.confirm('기본 샘플 데이터(80행)로 초기화하시겠습니까?')) {
      setReagents(DEFAULT_REAGENTS);
      setFilterState({
        search: '',
        statusFilter: 'ALL',
        hazardFilter: 'ALL',
        storageFilter: 'ALL',
        labFilter: 'ALL',
        sortBy: 'default'
      });
    }
  };

  const handleImportItems = (newItems: ReagentItem[]) => {
    setReagents(newItems);
  };

  const handleSaveItem = (savedItem: ReagentItem) => {
    const exists = reagents.some(r => r.reagent_id === savedItem.reagent_id);
    if (exists) {
      setReagents(reagents.map(r => (r.reagent_id === savedItem.reagent_id ? savedItem : r)));
    } else {
      setReagents([savedItem, ...reagents]);
    }
    if (selectedItem && selectedItem.reagent_id === savedItem.reagent_id) {
      // update selected item view
      const updatedComputed = processReagents(reagents.map(r => r.reagent_id === savedItem.reagent_id ? savedItem : r)).computed.find(i => i.reagent_id === savedItem.reagent_id);
      if (updatedComputed) setSelectedItem(updatedComputed);
    }
  };

  const handleDeleteItem = (reagent_id: string) => {
    setReagents(reagents.filter(r => r.reagent_id !== reagent_id));
    setSelectedItem(null);
  };

  const handleCopyOrderList = () => {
    // F-08: Copy expired, imminent, shortage items tab-separated
    const orderItems = computed.filter(i => i.expiry_state === '만료' || i.expiry_state === '임박' || i.qty_state === '부족');
    if (orderItems.length === 0) {
      alert('발주 후보 항목(만료·임박·부족)이 없습니다.');
      return;
    }

    const header = '시약ID\t시약명\tCAS번호\t보관위치\t유효기간상태\t잔량상태\t담당자\n';
    const rows = orderItems.map(i => `${i.reagent_id}\t${i.reagent_name}\t${i.cas_no}\t${i.location}\t${i.expiry_state}\t${i.qty_state}\t${i.emp_name}`).join('\n');
    const textToCopy = header + rows;

    navigator.clipboard.writeText(textToCopy).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    });
  };

  const nextGeneratedId = useMemo(() => {
    const nums = reagents.map(r => {
      const match = r.reagent_id.match(/RG-(\d+)/);
      return match ? parseInt(match[1], 10) : 0;
    });
    const max = nums.length > 0 ? Math.max(...nums) : 0;
    return `RG-${String(max + 1).padStart(3, '0')}`;
  }, [reagents]);

  return (
    <div className="min-h-screen bg-slate-100 text-slate-900 font-sans antialiased pb-12">
      <Header
        onOpenImport={() => setIsImportOpen(true)}
        onOpenAdd={() => {
          setEditingItem(null);
          setIsAddOpen(true);
        }}
        onOpenDuplicates={() => setIsDuplicatesOpen(true)}
        onResetData={handleResetData}
        onCopyOrderList={handleCopyOrderList}
        duplicateCount={duplicateGroups.length}
        copied={copied}
      />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6">
        {/* Dashboard Metric Summary Cards */}
        <DashboardCards
          counts={counts}
          currentFilter={filterState.statusFilter}
          onSelectFilter={val => setFilterState({ ...filterState, statusFilter: val as any })}
        />

        {/* Filter & Search Bar */}
        <FilterBar
          filterState={filterState}
          onChangeFilter={(key, value) => {
            if (key === 'hazard_filter') {
              setFilterState({ ...filterState, hazardFilter: value });
            } else if (key === 'storage_temp') {
              setFilterState({ ...filterState, storageFilter: value });
            } else {
              setFilterState({ ...filterState, [key]: value });
            }
          }}
          onResetFilters={() =>
            setFilterState({
              search: '',
              statusFilter: 'ALL',
              hazardFilter: 'ALL',
              storageFilter: 'ALL',
              labFilter: 'ALL',
              sortBy: 'default'
            })
          }
          totalCount={reagents.length}
          filteredCount={filteredItems.length}
        />

        {/* Reagent Table */}
        <ReagentTable
          items={filteredItems}
          onSelectItem={item => setSelectedItem(item)}
        />
      </main>

      {/* Modals */}
      {selectedItem && (
        <ReagentDetailModal
          item={selectedItem}
          onClose={() => setSelectedItem(null)}
          onEdit={item => {
            setEditingItem(item);
            setIsAddOpen(true);
          }}
          onDelete={handleDeleteItem}
        />
      )}

      {isImportOpen && (
        <ImportModal
          onClose={() => setIsImportOpen(false)}
          onImportItems={handleImportItems}
        />
      )}

      {isAddOpen && (
        <ItemFormModal
          initialItem={editingItem}
          onClose={() => {
            setIsAddOpen(false);
            setEditingItem(null);
          }}
          onSave={handleSaveItem}
          nextId={nextGeneratedId}
        />
      )}

      {isDuplicatesOpen && (
        <DuplicateGroupsModal
          groups={duplicateGroups}
          onClose={() => setIsDuplicatesOpen(false)}
          onSelectItem={id => {
            const found = computed.find(i => i.reagent_id === id);
            if (found) setSelectedItem(found);
          }}
        />
      )}
    </div>
  );
}
