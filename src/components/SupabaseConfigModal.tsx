import React, { useState } from 'react';
import { X, Key, ExternalLink, Check, AlertCircle } from 'lucide-react';
import { getStoredSupabaseConfig, saveSupabaseConfig } from '../lib/supabase';

interface SupabaseConfigModalProps {
  onClose: () => void;
  onSaved: () => void;
}

export const SupabaseConfigModal: React.FC<SupabaseConfigModalProps> = ({ onClose, onSaved }) => {
  const current = getStoredSupabaseConfig();
  const [url, setUrl] = useState(current.url);
  const [anonKey, setAnonKey] = useState(current.anonKey);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!url.trim() || !anonKey.trim()) {
      setError('Supabase URL과 Anon Key를 모두 입력해주세요.');
      return;
    }
    if (!url.startsWith('https://')) {
      setError('Supabase URL은 https://로 시작해야 합니다.');
      return;
    }

    try {
      saveSupabaseConfig(url, anonKey);
      setSuccess(true);
      setError(null);
      setTimeout(() => {
        onSaved();
        onClose();
      }, 1000);
    } catch (err: any) {
      setError(`저장 실패: ${err.message}`);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-xs">
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-lg overflow-hidden border border-slate-200 animate-in fade-in zoom-in-95 duration-150">
        {/* Header */}
        <div className="px-6 py-4 bg-slate-50 border-b border-slate-200 flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <Key className="w-5 h-5 text-indigo-600" />
            <h2 className="text-lg font-bold text-slate-900">Supabase 연동 설정</h2>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded-lg text-slate-700 hover:text-slate-900 hover:bg-slate-200/60 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <form onSubmit={handleSave} className="p-6 space-y-4">
          <div className="bg-indigo-50 border border-indigo-100 p-4 rounded-xl text-xs text-indigo-950 leading-relaxed">
            <p className="font-semibold mb-1">Supabase 인증 및 데이터 저장소 연동 안내</p>
            본 애플리케이션의 로그인 및 회원가입 기능은 Supabase Auth를 사용합니다. Supabase 프로젝트 대시보드(Settings &gt; API)에서 <strong className="font-semibold">Project URL</strong>과 <strong className="font-semibold">anon / public key</strong>를 복사하여 아래에 입력해주세요.
          </div>

          {error && (
            <div className="bg-rose-50 border border-rose-200 text-rose-800 p-3 rounded-xl text-xs flex items-center space-x-2">
              <AlertCircle className="w-4 h-4 flex-shrink-0 text-rose-600" />
              <span>{error}</span>
            </div>
          )}

          {success && (
            <div className="bg-emerald-50 border border-emerald-200 text-emerald-800 p-3 rounded-xl text-xs flex items-center space-x-2">
              <Check className="w-4 h-4 flex-shrink-0 text-emerald-600" />
              <span>Supabase 설정이 성공적으로 저장되었습니다!</span>
            </div>
          )}

          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">Supabase Project URL *</label>
            <input
              type="text"
              required
              value={url}
              onChange={e => setUrl(e.target.value)}
              placeholder="https://abcdefgh.supabase.co"
              className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-sm text-slate-900 font-mono focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">Supabase Anon / Public Key *</label>
            <input
              type="password"
              required
              value={anonKey}
              onChange={e => setAnonKey(e.target.value)}
              placeholder="eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
              className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-sm text-slate-900 font-mono focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>

          <div className="pt-4 flex items-center justify-between">
            <a
              href="https://supabase.com"
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center text-xs text-indigo-600 hover:text-indigo-800 font-medium"
            >
              Supabase 바로가기 <ExternalLink className="w-3.5 h-3.5 ml-1" />
            </a>

            <div className="flex space-x-3">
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
                설정 저장
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};
