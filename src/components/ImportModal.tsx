import React, { useState } from 'react';
import { X, Upload, FileSpreadsheet, ClipboardPaste, AlertCircle, Check } from 'lucide-react';
import { ReagentItem } from '../types';
import { parseCSV } from '../utils/reagentUtils';
import * as XLSX from 'xlsx';

interface ImportModalProps {
  onClose: () => void;
  onImportItems: (items: ReagentItem[]) => void;
}

export const ImportModal: React.FC<ImportModalProps> = ({ onClose, onImportItems }) => {
  const [activeTab, setActiveTab] = useState<'file' | 'paste'>('file');
  const [pasteText, setPasteText] = useState('');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  // Handle file upload (CSV or XLSX)
  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setErrorMsg(null);
    const fileName = file.name.toLowerCase();

    if (fileName.endsWith('.csv')) {
      const reader = new FileReader();
      reader.onload = (event) => {
        try {
          const text = event.target?.result as string;
          const parsed = parseCSV(text);
          if (parsed.length === 0) {
            setErrorMsg('파싱된 데이터가 없습니다. CSV 파일 형식을 확인해주세요.');
            return;
          }
          onImportItems(parsed);
          setSuccessMsg(`성공적으로 ${parsed.length}건의 데이터를 반입했습니다.`);
          setTimeout(() => onClose(), 1200);
        } catch (err: any) {
          setErrorMsg(`CSV 파싱 오류: ${err.message}`);
        }
      };
      reader.readAsText(file, 'UTF-8');
    } else if (fileName.endsWith('.xlsx') || fileName.endsWith('.xls')) {
      const reader = new FileReader();
      reader.onload = (event) => {
        try {
          const data = new Uint8Array(event.target?.result as ArrayBuffer);
          const workbook = XLSX.read(data, { type: 'array' });
          const firstSheetName = workbook.SheetNames[0];
          const worksheet = workbook.Sheets[firstSheetName];
          const jsonData = XLSX.utils.sheet_to_json<any>(worksheet, { header: 1 });

          if (jsonData.length < 2) {
            setErrorMsg('엑셀 시트에 유효한 데이터 행이 없습니다.');
            return;
          }

          const headers = (jsonData[0] as string[]).map(h => String(h || '').trim().toLowerCase());
          const rows: ReagentItem[] = [];

          for (let i = 1; i < jsonData.length; i++) {
            const row = jsonData[i] as any[];
            if (!row || row.length === 0) continue;
            const rowObj: any = {};
            headers.forEach((h, idx) => {
              rowObj[h] = row[idx] !== undefined && row[idx] !== null ? String(row[idx]).trim() : '';
            });

            if (!rowObj['reagent_name'] && !rowObj['cas_no']) continue;

            rows.push({
              reagent_id: rowObj['reagent_id'] || `RG-${String(i).padStart(3, '0')}`,
              reagent_name: rowObj['reagent_name'] || '',
              cas_no: rowObj['cas_no'] || '',
              hazard_class: rowObj['hazard_class'] || '해당없음',
              storage_temp: rowObj['storage_temp'] || 'RT',
              location: rowObj['location'] || 'LAB-1 A-01',
              init_qty: rowObj['init_qty'] !== '' && !isNaN(Number(rowObj['init_qty'])) ? Number(rowObj['init_qty']) : 100,
              remain_qty: rowObj['remain_qty'] !== '' && rowObj['remain_qty'] !== undefined && !isNaN(Number(rowObj['remain_qty'])) ? Number(rowObj['remain_qty']) : null,
              qty_unit: rowObj['qty_unit'] || 'g',
              receipt_date: rowObj['receipt_date'] || '2026-01-01',
              expiry_date: rowObj['expiry_date'] !== '' && rowObj['expiry_date'] !== undefined ? rowObj['expiry_date'] : null,
              emp_name: rowObj['emp_name'] || '연구원',
              remark: rowObj['remark'] || ''
            });
          }

          if (rows.length === 0) {
            setErrorMsg('변환된 유효한 시약 데이터가 없습니다.');
            return;
          }

          onImportItems(rows);
          setSuccessMsg(`성공적으로 ${rows.length}건의 엑셀 데이터를 반입했습니다.`);
          setTimeout(() => onClose(), 1200);
        } catch (err: any) {
          setErrorMsg(`엑셀 파싱 오류: ${err.message}`);
        }
      };
      reader.readAsArrayBuffer(file);
    } else {
      setErrorMsg('지원하지 않는 파일 형식입니다. CSV 또는 XLSX 파일을 선택해 주세요.');
    }
  };

  // Handle paste import
  const handlePasteSubmit = () => {
    if (!pasteText.trim()) {
      setErrorMsg('붙여넣을 텍스트가 없습니다.');
      return;
    }
    try {
      const parsed = parseCSV(pasteText);
      if (parsed.length === 0) {
        setErrorMsg('텍스트에서 유효한 데이터를 파싱할 수 없습니다. CSV 형식(쉼표 또는 탭 구분)을 확인해주세요.');
        return;
      }
      onImportItems(parsed);
      setSuccessMsg(`성공적으로 ${parsed.length}건의 데이터를 반입했습니다.`);
      setTimeout(() => onClose(), 1200);
    } catch (err: any) {
      setErrorMsg(`파싱 오류: ${err.message}`);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-xs">
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-xl overflow-hidden border border-slate-200 animate-in fade-in zoom-in-95 duration-150">
        {/* Header */}
        <div className="px-6 py-4 bg-slate-50 border-b border-slate-200 flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <Upload className="w-5 h-5 text-indigo-600" />
            <h2 className="text-lg font-bold text-slate-900">시약 재고대장 반입 (F-01)</h2>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded-lg text-slate-700 hover:text-slate-900 hover:bg-slate-200/60 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tabs */}
        <div className="flex border-b border-slate-200 bg-slate-50/50 px-6 pt-2">
          <button
            onClick={() => setActiveTab('file')}
            className={`flex items-center space-x-2 py-2.5 px-4 text-xs font-semibold border-b-2 transition-colors ${
              activeTab === 'file'
                ? 'border-indigo-600 text-indigo-600 bg-white rounded-t-lg'
                : 'border-transparent text-slate-700 hover:text-slate-700'
            }`}
          >
            <FileSpreadsheet className="w-4 h-4" />
            <span>파일 업로드 (CSV / XLSX)</span>
          </button>
          <button
            onClick={() => setActiveTab('paste')}
            className={`flex items-center space-x-2 py-2.5 px-4 text-xs font-semibold border-b-2 transition-colors ${
              activeTab === 'paste'
                ? 'border-indigo-600 text-indigo-600 bg-white rounded-t-lg'
                : 'border-transparent text-slate-700 hover:text-slate-700'
            }`}
          >
            <ClipboardPaste className="w-4 h-4" />
            <span>텍스트 직접 붙여넣기</span>
          </button>
        </div>

        {/* Content */}
        <div className="p-6 space-y-4">
          {errorMsg && (
            <div className="bg-rose-50 border border-rose-200 text-rose-800 p-3 rounded-xl text-xs flex items-center space-x-2">
              <AlertCircle className="w-4 h-4 flex-shrink-0 text-rose-600" />
              <span>{errorMsg}</span>
            </div>
          )}

          {successMsg && (
            <div className="bg-emerald-50 border border-emerald-200 text-emerald-800 p-3 rounded-xl text-xs flex items-center space-x-2">
              <Check className="w-4 h-4 flex-shrink-0 text-emerald-600" />
              <span>{successMsg}</span>
            </div>
          )}

          {activeTab === 'file' ? (
            <div className="space-y-4">
              <div className="border-2 border-dashed border-slate-300 rounded-2xl p-8 text-center hover:border-indigo-500 transition-colors bg-slate-50/50">
                <FileSpreadsheet className="w-12 h-12 text-slate-700 mx-auto mb-3" />
                <p className="text-sm font-medium text-slate-800 mb-1">CSV 또는 XLSX 파일을 여기에 드롭하거나 업로드하세요</p>
                <p className="text-xs text-slate-700 mb-4">지원 컬럼: reagent_id, reagent_name, cas_no, hazard_class, storage_temp, location, init_qty, remain_qty, qty_unit, receipt_date, expiry_date, emp_name</p>
                <label className="inline-flex items-center px-4 py-2 rounded-xl text-xs font-semibold bg-indigo-600 text-white hover:bg-indigo-700 cursor-pointer shadow-sm transition-colors">
                  <Upload className="w-4 h-4 mr-2" />
                  파일 선택
                  <input
                    type="file"
                    accept=".csv,.xlsx,.xls"
                    onChange={handleFileUpload}
                    className="hidden"
                  />
                </label>
              </div>
            </div>
          ) : (
            <div className="space-y-3">
              <p className="text-xs text-slate-700">
                엑셀이나 CSV 대장의 내용을 복사하여 아래 영역에 붙여넣으세요. (첫 행은 헤더여야 합니다)
              </p>
              <textarea
                rows={8}
                value={pasteText}
                onChange={e => setPasteText(e.target.value)}
                placeholder="reagent_id,reagent_name,cas_no,hazard_class,storage_temp,location,init_qty,remain_qty,qty_unit,receipt_date,expiry_date,emp_name..."
                className="w-full font-mono text-xs p-3 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
              <div className="flex justify-end">
                <button
                  onClick={handlePasteSubmit}
                  className="px-4 py-2 rounded-xl text-xs font-semibold bg-indigo-600 text-white hover:bg-indigo-700 transition-colors shadow-sm"
                >
                  붙여넣은 데이터 반입
                </button>
              </div>
            </div>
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
