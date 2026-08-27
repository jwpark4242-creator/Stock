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
import { AuthScreen } from './components/AuthScreen';
import { SupabaseConfigModal } from './components/SupabaseConfigModal';
import { getSupabaseClient, getStoredSupabaseConfig } from './lib/supabase';

const LOCAL_STORAGE_KEY = 'REAGENT_INVENTORY_DATA_V1';

export default function App() {
  const [session, setSession] = useState<any>(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [isConfigOpen, setIsConfigOpen] = useState(false);

  // Check Supabase session on mount
  useEffect(() => {
    const client = getSupabaseClient();
    if (!client) {
      setAuthLoading(false);
      return;
    }

    client.auth.getSession().then(({ data: { session: currentSession } }) => {
      setSession(currentSession);
      setAuthLoading(false);
    }).catch(err => {
      console.error('Error getting session:', err);
      setAuthLoading(false);
    });

    const {
      data: { subscription },
    } = client.auth.onAuthStateChange((_event, currentSession) => {
      setSession(currentSession);
    });

    return () => subscription.unsubscribe();
  }, []);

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

  // Save to localStorage & optionally sync with Supabase if needed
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

  const handleAddItem = (item: ReagentItem) => {
    setReagents(prev => [item, ...prev]);
  };

  const handleUpdateItem = (updated: ReagentItem) => {
    setReagents(prev => prev.map(r => r.reagent_id === updated.reagent_id ? updated : r));
    if (selectedItem && selectedItem.reagent_id === updated.reagent_id) {
      // Re-select updated item
      const newComputed = processReagents(reagents.map(r => r.reagent_id === updated.reagent_id ? updated : r)).computed;
      const found = newComputed.find(c => c.reagent_id === updated.reagent_id);
      if (found) setSelectedItem(found);
    }
  };

  const handleDeleteItem = (reagent_id: string) => {
    if (window.confirm(`시약 ID [${reagent_id}] 항목을 삭제하시겠습니까?`)) {
      setReagents(prev => prev.filter(r => r.reagent_id !== reagent_id));
      if (selectedItem?.reagent_id === reagent_id) {
        setSelectedItem(null);
      }
    }
  };

  const handleImportData = (imported: ReagentItem[]) => {
    if (imported.length === 0) return;
    setReagents(prev => {
      const existingMap = new Map(prev.map(r => [r.reagent_id, r]));
      imported.forEach(item => {
        existingMap.set(item.reagent_id, item);
      });
      return Array.from(existingMap.values());
    });
    setIsImportOpen(false);
  };

  const handleCopyOrderList = () => {
    const orderItems = computed.filter(item => item.warn_rank <= 3);
    if (orderItems.length === 0) {
      alert('발주 대상 항목(만료, 임박, 부족)이 없습니다.');
      return;
    }

    const lines = [
      '[시약·시료 발주 후보 목록]',
      `총 ${orderItems.length}개 항목`,
      '--------------------------------------------------',
      ...orderItems.map((item, idx) => 
        `${idx + 1}. [${item.reagent_id}] ${item.reagent_name} (${item.cas_no || 'CAS없음'}) - 상태: ${item.expiry_state}/${item.qty_state}, 잔량: ${item.remain_qty ?? '-'}${item.unit}, 보관: ${item.location}`
      ),
      '--------------------------------------------------'
    ];

    navigator.clipboard.writeText(lines.join('\n')).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    }).catch(() => {
      alert('클립보드 복사에 실패했습니다.');
    });
  };

  const handleLogout = async () => {
    const client = getSupabaseClient();
    if (client) {
      await client.auth.signOut();
    }
    setSession(null);
  };

  if (authLoading) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center">
        <div className="text-center space-y-3">
          <div className="w-8 h-8 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin mx-auto"></div>
          <p className="text-sm text-slate-500 font-medium">인증 정보를 확인하는 중입니다...</p>
        </div>
      </div>
    );
  }

  // If not logged in, show AuthScreen
  if (!session) {
    return (
      <>
        <AuthScreen
          onLoginSuccess={(newSession) => setSession(newSession)}
          onOpenConfig={() => setIsConfigOpen(true)}
        />
        {isConfigOpen && (
          <SupabaseConfigModal
            onClose={() => setIsConfigOpen(false)}
            onSaved={() => {
              // Re-check session or state if needed
            }}
          />
        )}
      </>
    );
  }

  return (
    <div className="min-h-screen bg-slate-100 flex flex-col font-sans text-slate-900">
      {/* Header */}
      <Header
        onOpenImport={() => setIsImportOpen(true)}
        onOpenAdd={() => {
          setEditingItem(null);
          setIsAddOpen(true);
        }}
        onOpenDuplicates={() => setIsDuplicatesOpen(true)}
        onResetData={handleResetData}
        onCopyOrderList={handleCopyOrderList}
        onOpenConfig={() => setIsConfigOpen(true)}
        onLogout={handleLogout}
        userEmail={session?.user?.email}
        duplicateCount={counts.duplicate}
        copied={copied}
      />

      {/* Main Container */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6">
        {/* Dashboard Stat Cards */}
        <DashboardCards
          counts={counts}
          currentFilter={filterState.statusFilter}
          onSelectStatusFilter={(st) => setFilterState(prev => ({ ...prev, statusFilter: st }))}
        />

        {/* Filter and Search Bar */}
        <FilterBar
          filterState={filterState}
          onFilterChange={(updater) => setFilterState(prev => ({ ...prev, ...updater }))}
          totalCount={counts.total}
          filteredCount={filteredItems.length}
        />

        {/* Reagent Table */}
        <ReagentTable
          items={filteredItems}
          onSelectRow={(item) => setSelectedItem(item)}
          onEditRow={(item) => {
            setEditingItem(item);
            setIsAddOpen(true);
          }}
          onDeleteRow={handleDeleteItem}
        />
      </main>

      {/* Footer */}
      <footer className="bg-white border-t border-slate-200 py-4 text-center text-xs text-slate-400">
        시약·시료 재고 및 위험물 관리시스템 &copy; 2026. Powered by Supabase & React.
      </footer>

      {/* Modals */}
      {selectedItem && (
        <ReagentDetailModal
          item={selectedItem}
          onClose={() => setSelectedItem(null)}
          onEdit={(item) => {
            setSelectedItem(null);
            setEditingItem(item);
            setIsAddOpen(true);
          }}
          onDelete={(id) => {
            setSelectedItem(null);
            handleDeleteItem(id);
          }}
        />
      )}

      {isImportOpen && (
        <ImportModal
          onClose={() => setIsImportOpen(false)}
          onImport={handleImportData}
        />
      )}

      {isAddOpen && (
        <ItemFormModal
          existingItem={editingItem}
          onClose={() => {
            setIsAddOpen(false);
            setEditingItem(null);
          }}
          onSave={(item) => {
            if (editingItem) {
              handleUpdateItem(item);
            } else {
              handleAddItem(item);
            }
          }}
        />
      )}

      {isDuplicatesOpen && (
        <DuplicateGroupsModal
          duplicateGroups={duplicateGroups}
          onClose={() => setIsDuplicatesOpen(false)}
          onSelectItem={(item) => {
            setIsDuplicatesOpen(false);
            setSelectedItem(item);
          }}
        />
      )}

      {isConfigOpen && (
        <SupabaseConfigModal
          onClose={() => setIsConfigOpen(false)}
          onSaved={() => {
            setIsConfigOpen(false);
          }}
        />
      )}
    </div>
  );
}
