
import React, { useState } from 'react';
import { useData } from '../services/dataService';
import { Button, Input } from '../components/ui';
import { 
  ShieldCheck, 
  Lock, 
  User, 
  ArrowRight, 
  GraduationCap, 
  Sparkles,
  AlertCircle,
  Loader2,
  ArrowLeft
} from 'lucide-react';

interface LoginProps {
  onBack?: () => void;
}

export const Login: React.FC<LoginProps> = ({ onBack }) => {
  const { login } = useData();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError('');
    
    try {
      const success = await login(username, password);
      if (!success) {
        setError('Invalid authorization credentials. Access denied.');
      }
    } catch (err) {
      setError('A system synchronization error occurred. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen w-full flex items-center justify-center relative overflow-hidden bg-slate-50 dark:bg-slate-950 p-4">
      {/* Back Button */}
      {onBack && (
        <button 
          onClick={onBack}
          className="absolute top-6 left-6 z-20 flex items-center gap-2 px-4 py-2 rounded-xl bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 font-bold text-xs uppercase tracking-widest hover:bg-slate-100 dark:hover:bg-slate-800 transition-all shadow-sm"
        >
          <ArrowLeft size={16} /> Home
        </button>
      )}

      {/* Decorative Background Elements */}
      <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-blue-500/10 rounded-full blur-[100px] animate-pulse"></div>
      <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-indigo-500/10 rounded-full blur-[100px] animate-pulse delay-1000"></div>
      <div className="absolute top-[20%] right-[10%] w-[10%] h-[10%] bg-blue-400/20 rounded-full blur-[40px]"></div>

      {/* Main Login Card */}
      <div className="w-full max-w-[440px] relative z-10 animate-in fade-in slide-in-from-bottom-8 duration-700">
        <div className="bg-white dark:bg-slate-900 rounded-[2.5rem] shadow-2xl border border-gray-100 dark:border-slate-800 overflow-hidden">
          
          {/* Brand Section */}
          <div className="bg-slate-50 dark:bg-slate-800/50 p-8 text-center border-b border-gray-100 dark:border-slate-800 relative overflow-hidden">
            <div className="absolute top-0 right-0 p-4 opacity-5 pointer-events-none">
                <Sparkles size={120} />
            </div>
            <div className="inline-flex p-4 rounded-3xl bg-blue-600 shadow-xl shadow-blue-500/20 mb-4 relative z-10">
              <GraduationCap className="text-white" size={32} />
            </div>
            <h1 className="text-3xl font-black tracking-tighter text-gray-900 dark:text-white mb-1">EduBahsane</h1>
            <p className="text-xs font-black uppercase tracking-[0.3em] text-blue-600 dark:text-blue-400 opacity-80">Institutional Management Hub</p>
          </div>

          {/* Form Section */}
          <div className="p-10 pt-8">
            <div className="mb-8 text-center">
              <h2 className="text-xl font-bold text-gray-800 dark:text-white">Authorized Access Only</h2>
              <p className="text-sm text-gray-500 dark:text-gray-400 mt-1 font-medium">Restricted system access for Authorized staff</p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-5">
              {error && (
                <div className="p-4 rounded-2xl bg-rose-50 dark:bg-rose-900/20 border border-rose-100 dark:border-rose-900/30 flex items-start gap-3 animate-in fade-in slide-in-from-top-2 duration-300">
                  <AlertCircle className="text-rose-600 shrink-0 mt-0.5" size={18} />
                  <p className="text-xs font-bold text-rose-700 dark:text-rose-400 leading-relaxed">{error}</p>
                </div>
              )}

              <div className="space-y-1.5">
                <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest px-1">Username</label>
                <div className="relative group">
                  <div className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 group-focus-within:text-blue-500 transition-colors">
                    <User size={18} />
                  </div>
                  <input 
                    type="text"
                    required
                    placeholder="Enter your username"
                    className="w-full pl-12 pr-4 py-3.5 rounded-2xl border border-gray-200 dark:border-slate-700 bg-white dark:bg-slate-800 focus:outline-none focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500/50 dark:text-white text-sm font-medium transition-all"
                    value={username}
                    onChange={e => setUsername(e.target.value)}
                    autoFocus
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <div className="flex justify-between items-center px-1">
                  <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Secret Passphrase</label>
                </div>
                <div className="relative group">
                  <div className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 group-focus-within:text-blue-500 transition-colors">
                    <Lock size={18} />
                  </div>
                  <input 
                    type="password"
                    required
                    placeholder="••••••••••••"
                    className="w-full pl-12 pr-4 py-3.5 rounded-2xl border border-gray-200 dark:border-slate-700 bg-white dark:bg-slate-800 focus:outline-none focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500/50 dark:text-white text-sm font-medium transition-all"
                    value={password}
                    onChange={e => setPassword(e.target.value)}
                  />
                </div>
              </div>

              <div className="pt-4">
                <button 
                  type="submit" 
                  disabled={isLoading}
                  className="w-full h-14 rounded-2xl bg-blue-600 hover:bg-blue-700 text-white font-black uppercase text-xs tracking-[0.2em] shadow-xl shadow-blue-500/20 group relative overflow-hidden transition-all active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {isLoading ? (
                    <Loader2 size={24} className="animate-spin mx-auto" />
                  ) : (
                    <span className="flex items-center justify-center gap-2">
                      ACCESS LOGIN <ArrowRight size={18} className="group-hover:translate-x-1 transition-transform" />
                    </span>
                  )}
                </button>
              </div>
            </form>
          </div>

          {/* Footer Section */}
          <div className="p-8 bg-gray-50 dark:bg-slate-800/30 border-t border-gray-100 dark:border-slate-800 text-center">
             <div className="flex items-center justify-center gap-2 text-[10px] font-black text-gray-400 uppercase tracking-widest">
                <ShieldCheck size={14} className="text-emerald-500" />
                <span>Enterprise Grade Security Active</span>
             </div>
          </div>
        </div>
        
        {/* Support Link */}
        <p className="text-center mt-8 text-xs text-gray-500 font-bold uppercase tracking-widest">
          Need internal access? <button className="text-blue-600 hover:underline">Contact System Dean</button>
        </p>
      </div>
    </div>
  );
};
