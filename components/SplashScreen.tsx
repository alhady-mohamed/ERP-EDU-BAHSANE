import React, { useEffect, useState } from 'react';
import { GraduationCap, Loader2, Sparkles } from 'lucide-react';
import { useData } from '../services/dataService';

interface SplashScreenProps {
  onComplete?: () => void;
  minDurationMs?: number;
}

export const SplashScreen: React.FC<SplashScreenProps> = ({ 
  onComplete,
  minDurationMs = 1200 
}) => {
  const { theme, isDatabaseReady, dbSyncProgress, dbSyncStage, dbSlowConnection } = useData();
  const [minTimeElapsed, setMinTimeElapsed] = useState(false);
  const [isFadingOut, setIsFadingOut] = useState(false);
  const [isDone, setIsDone] = useState(false);

  // Strictly monotonic progress: starts at 20% and NEVER DECREASES
  const [progress, setProgress] = useState(20);

  // Minimum display duration to avoid instant flash of content
  useEffect(() => {
    const timer = setTimeout(() => {
      setMinTimeElapsed(true);
    }, minDurationMs);
    return () => clearTimeout(timer);
  }, [minDurationMs]);

  // Synchronize with database progress: strictly monotonic (ONLY increases, never decreases)
  useEffect(() => {
    if (dbSyncProgress > 0) {
      setProgress(prev => Math.max(prev, dbSyncProgress));
    }
  }, [dbSyncProgress]);

  // Gentle forward crawl while waiting for Firestore:
  // If there is internet latency or heavy payload, the progress bar slows down its pace
  // but CONTINUES creeping forward smoothly without ever stalling or going backward!
  useEffect(() => {
    if (isDatabaseReady) {
      setProgress(100);
      return;
    }

    const interval = setInterval(() => {
      setProgress(prev => {
        if (prev >= 92) return prev; // Cap at 92% until Firestore confirms full load
        // Asymptotic easing: larger steps early on, tiny smooth micro-steps as it approaches 92%
        const remaining = 92 - prev;
        const delta = Math.max(0.12, remaining * 0.025);
        return Math.min(92, +(prev + delta).toFixed(2));
      });
    }, 180);

    return () => clearInterval(interval);
  }, [isDatabaseReady]);

  // CRITICAL: DO NOT CLOSE PREMATURELY!
  // The splash screen ONLY completes when:
  // 1. isDatabaseReady is TRUE (real Firestore collection snapshots verified)
  // 2. minTimeElapsed is TRUE (clean UI transition)
  useEffect(() => {
    if (isDatabaseReady && minTimeElapsed) {
      setProgress(100);
      const exitTimer = setTimeout(() => {
        setIsFadingOut(true);
        const doneTimer = setTimeout(() => {
          setIsDone(true);
          if (onComplete) onComplete();
        }, 600);
        return () => clearTimeout(doneTimer);
      }, 350);

      return () => clearTimeout(exitTimer);
    }
  }, [isDatabaseReady, minTimeElapsed, onComplete]);

  if (isDone) return null;

  return (
    <div 
      className={`fixed inset-0 z-[999999] flex flex-col justify-between items-center bg-[#070B14] text-white select-none overflow-hidden transition-all duration-700 ease-out ${
        isFadingOut ? 'opacity-0 scale-[1.02] pointer-events-none' : 'opacity-100 scale-100'
      }`}
      aria-label="EduBahsane System Initializing"
      role="progressbar"
      aria-valuenow={Math.round(progress)}
      aria-valuemin={0}
      aria-valuemax={100}
    >
      {/* Background Dot Matrix Pattern from user screenshot */}
      <div 
        className="absolute inset-0 opacity-20 pointer-events-none"
        style={{
          backgroundImage: 'radial-gradient(rgba(255, 255, 255, 0.25) 1px, transparent 1px)',
          backgroundSize: '24px 24px'
        }}
      />

      {/* Top spacer */}
      <div className="h-12 sm:h-16" />

      {/* Center section: Official EduBahsane Logo, Live Database Progress Bar, and EduBahsane Brand */}
      <div className="flex flex-col items-center justify-center text-center px-6 max-w-md w-full relative z-10">
        
        {/* Official EduBahsane Circular Emblem with Graduation Cap and Blue Glow */}
        <div className="relative mb-6 flex items-center justify-center">
          {/* Ambient Blue Glow Aura */}
          <div className="absolute -inset-3 bg-blue-600/40 rounded-full blur-2xl pointer-events-none animate-pulse" />
          <div className="absolute -inset-1 bg-blue-700/50 rounded-full blur-md pointer-events-none" />
          
          {/* The Circular EduBahsane Blue Badge */}
          <div 
            className="relative w-20 h-20 sm:w-24 sm:h-24 rounded-full bg-gradient-to-br from-[#1e40af] via-[#1d4ed8] to-[#2563eb] shadow-[0_0_40px_rgba(37,99,235,0.65),0_10px_25px_rgba(0,0,0,0.5)] border border-blue-400/30 flex items-center justify-center"
          >
            <GraduationCap 
              size={42} 
              className="text-white stroke-[2.2] drop-shadow-sm" 
            />
          </div>
        </div>

        {/* Minimal Progress Bar in Regular Blue */}
        <div className="w-56 sm:w-64 max-w-[80vw] mb-5">
          <div className="h-1.5 w-full bg-slate-800/90 rounded-full overflow-hidden relative border border-slate-700/30">
            <div 
              className="h-full bg-gradient-to-r from-[#1e40af] via-[#2563eb] to-[#3b82f6] rounded-full transition-all duration-300 ease-out relative overflow-hidden"
              style={{ width: `${progress}%` }}
            >
              {/* Highlight shimmer effect */}
              <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/40 to-transparent animate-pulse" />
            </div>
          </div>
        </div>

        {/* Brand Name - Strictly EduBahsane (Never reads dynamic university name) */}
        <div className="space-y-1.5">
          <h1 className="text-3xl sm:text-4xl font-black tracking-tight text-white flex items-center justify-center">
            EduBahsane
          </h1>
          <p className="text-[10px] sm:text-[11px] font-bold text-blue-500 uppercase tracking-[0.2em] flex items-center justify-center gap-1.5">
            <Sparkles size={11} className="text-blue-500 shrink-0" />
            <span>INSTITUTIONAL GOVERNANCE & ACADEMIC REGISTRY</span>
            <Sparkles size={11} className="text-blue-500 shrink-0" />
          </p>
        </div>

        {/* Live Database Sync Status Stage */}
        <div className="mt-4 flex flex-col items-center justify-center gap-1.5">
          <div className="flex items-center justify-center gap-2">
            {dbSlowConnection && !isDatabaseReady ? (
              <span className="w-2 h-2 rounded-full bg-amber-400 animate-pulse shrink-0" />
            ) : isDatabaseReady ? (
              <span className="w-2 h-2 rounded-full bg-emerald-400 shrink-0" />
            ) : (
              <Loader2 size={12} className="text-emerald-400 animate-spin shrink-0" />
            )}
            <p className="text-[11px] font-medium text-slate-400 transition-all duration-300 truncate max-w-xs">
              {isDatabaseReady ? 'Xogta database-ka waa diyaar' : dbSyncStage}
            </p>
          </div>

          {/* Slow Connection / High Latency Reassurance */}
          {dbSlowConnection && !isDatabaseReady && (
            <p className="text-[10px] text-amber-400/90 font-medium px-2 py-0.5 rounded bg-amber-500/10 border border-amber-500/20 animate-pulse">
              {theme.language === 'ar' 
                ? 'الاتصال بطيء، جاري انتظار استجابة قاعدة البيانات...'
                : theme.language === 'so'
                ? 'Internet-ka ayaa culays qaba, xogta database-ka wali waa la sugayaa...'
                : 'Slow connection detected, waiting for database to sync...'}
            </p>
          )}
        </div>
      </div>

      {/* Bottom Footer (Gmail Style) */}
      <div className="w-full px-6 py-5 flex flex-col sm:flex-row items-center justify-between text-[11px] text-slate-400/80 gap-2 relative z-10">
        <div className="flex items-center gap-2">
          <span className={`inline-block w-2 h-2 rounded-full ${isDatabaseReady ? 'bg-emerald-500' : 'bg-amber-400 animate-pulse'}`} />
          <span>EduBahsane Cloud Database · {isDatabaseReady ? 'Connected' : 'Syncing'}</span>
        </div>

        <div className="text-center sm:text-right">
          <span>
            {theme.language === 'ar' ? 'إذا واجهت صعوبة في التحميل، يمكنك ' :
             theme.language === 'so' ? 'Haddii nidaamku kaa daaho, fadlan ' :
             "If you're having trouble loading, "}
          </span>
          <button 
            type="button"
            onClick={() => window.location.reload()}
            className="text-blue-400 hover:underline font-medium cursor-pointer"
          >
            {theme.language === 'ar' ? 'تحديث الصفحة' :
             theme.language === 'so' ? 'dib u cusboonaysii' :
             'reload the page'}
          </button>
        </div>
      </div>
    </div>
  );
};
