import React, { useState } from 'react';
import { FlaskConical, Lock, Mail, Key, ArrowRight, UserPlus, LogIn, AlertCircle, Check } from 'lucide-react';
import { getSupabaseClient, getStoredSupabaseConfig } from '../lib/supabase';

interface AuthScreenProps {
  onLoginSuccess: (session: any) => void;
  onOpenConfig: () => void;
}

export const AuthScreen: React.FC<AuthScreenProps> = ({ onLoginSuccess, onOpenConfig }) => {
  const [isSignUp, setIsSignUp] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);

  const config = getStoredSupabaseConfig();
  const isConfigured = Boolean(config.url && config.anonKey);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setMessage(null);

    const client = getSupabaseClient();
    if (!client) {
      setError('Supabase 연동 설정이 완료되지 않았습니다. 우측 상단의 "Supabase 설정" 버튼을 눌러 프로젝트 URL과 Anon Key를 입력해주세요.');
      return;
    }

    setLoading(true);
    try {
      if (isSignUp) {
        const { data, error: signUpError } = await client.auth.signUp({
          email,
          password
        });
        if (signUpError) throw signUpError;

        if (data.session) {
          onLoginSuccess(data.session);
        } else {
          setMessage('회원가입이 완료되었습니다! 이메일 인증이 필요할 수 있으며, 바로 로그인할 수 있습니다.');
          setIsSignUp(false);
        }
      } else {
        const { data, error: signInError } = await client.auth.signInWithPassword({
          email,
          password
        });
        if (signInError) throw signInError;

        if (data.session) {
          onLoginSuccess(data.session);
        }
      }
    } catch (err: any) {
      setError(err.message || '인증 처리 중 오류가 발생했습니다.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-100 flex flex-col justify-center py-12 sm:px-6 lg:px-8">
      <div className="sm:mx-auto sm:w-full sm:max-w-md">
        <div className="flex justify-center">
          <div className="w-12 h-12 rounded-2xl bg-indigo-600 flex items-center justify-center text-white shadow-lg shadow-indigo-200">
            <FlaskConical className="w-7 h-7" />
          </div>
        </div>
        <h2 className="mt-4 text-center text-2xl font-extrabold text-slate-900 tracking-tight">
          시약·시료 재고 관리대장
        </h2>
        <p className="mt-1 text-center text-xs text-slate-700">
          Supabase 인증을 통해 로그인 후 안전하게 재고를 관리하세요.
        </p>
      </div>

      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md px-4">
        <div className="bg-white py-8 px-6 shadow-xl rounded-2xl border border-slate-200 space-y-6">
          {/* Supabase Config Warning / Action */}
          {!isConfigured ? (
            <div className="bg-amber-50 border border-amber-200 p-4 rounded-xl text-xs text-amber-900 space-y-3">
              <div className="flex items-center space-x-2 font-bold">
                <AlertCircle className="w-4 h-4 text-amber-600 flex-shrink-0" />
                <span>Supabase 설정이 필요합니다</span>
              </div>
              <p className="text-amber-800">
                로그인 및 인증 기능을 사용하려면 먼저 Supabase Project URL과 Anon Key를 설정해주세요.
              </p>
              <button
                type="button"
                onClick={onOpenConfig}
                className="w-full inline-flex items-center justify-center px-4 py-2 rounded-xl text-xs font-bold bg-amber-600 text-white hover:bg-amber-700 transition-colors shadow-xs"
              >
                <Key className="w-3.5 h-3.5 mr-1.5" />
                Supabase 설정하러 가기
              </button>
            </div>
          ) : (
            <div className="flex items-center justify-between bg-emerald-50 border border-emerald-200 px-3 py-2 rounded-xl text-xs text-emerald-800">
              <span className="font-medium flex items-center">
                <Check className="w-3.5 h-3.5 mr-1.5 text-emerald-600" />
                Supabase 연동됨
              </span>
              <button
                type="button"
                onClick={onOpenConfig}
                className="text-indigo-600 font-semibold hover:underline"
              >
                설정 변경
              </button>
            </div>
          )}

          {error && (
            <div className="bg-rose-50 border border-rose-200 text-rose-800 p-3 rounded-xl text-xs flex items-center space-x-2">
              <AlertCircle className="w-4 h-4 flex-shrink-0 text-rose-600" />
              <span className="line-clamp-3">{error}</span>
            </div>
          )}

          {message && (
            <div className="bg-emerald-50 border border-emerald-200 text-emerald-800 p-3 rounded-xl text-xs flex items-center space-x-2">
              <Check className="w-4 h-4 flex-shrink-0 text-emerald-600" />
              <span>{message}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">이메일 주소</label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-700">
                  <Mail className="w-4 h-4" />
                </span>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={e => setEmail(e.target.value)}
                  placeholder="researcher@lab.com"
                  className="w-full pl-9 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm text-slate-950 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:bg-white"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">비밀번호</label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-700">
                  <Lock className="w-4 h-4" />
                </span>
                <input
                  type="password"
                  required
                  value={password}
                  onChange={e => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full pl-9 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm text-slate-950 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:bg-white"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading || !isConfigured}
              className={`w-full flex items-center justify-center px-4 py-3 rounded-xl text-sm font-semibold text-white shadow-md transition-colors ${
                loading || !isConfigured
                  ? 'bg-indigo-300 cursor-not-allowed'
                  : 'bg-indigo-600 hover:bg-indigo-700 shadow-indigo-100'
              }`}
            >
              {loading ? (
                <span>처리 중...</span>
              ) : isSignUp ? (
                <>
                  <UserPlus className="w-4 h-4 mr-2" />
                  회원가입 완료하기
                </>
              ) : (
                <>
                  <LogIn className="w-4 h-4 mr-2" />
                  로그인하기
                </>
              )}
            </button>
          </form>

          <div className="text-center pt-2">
            <button
              type="button"
              onClick={() => setIsSignUp(!isSignUp)}
              className="text-xs font-medium text-indigo-600 hover:text-indigo-800 transition-colors"
            >
              {isSignUp ? '이미 계정이 있으신가요? 로그인하기' : '계정이 없으신가요? Supabase 회원가입'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
