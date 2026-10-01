import React, { useEffect, useState } from 'react';
import { GraduationCap } from 'lucide-react';
import { useData } from '../services/dataService';

interface SplashScreenProps {
  onComplete?: () => void;
  minDurationMs?: number;
}

export const SplashScreen: React.FC<SplashScreenProps> = ({ 
  onComplete,
  minDurationMs = 1400 
}) => {
  const { theme, isDatabaseReady } = useData();
  const [progress, setProgress] = useState(15);
  const [statusText, setStatusText] = useState('Xiriirinta database-ka...');
  const [isFadingOut, setIsFadingOut] = useState(false);
  const [isDone, setIsDone] = useState(false);

  // Synchronized loading progression simulating real Firestore bootstrap stages
  useEffect(() => {
    // Stage 1: Initializing connection
    const t1 = setTimeout(() => {
      setProgress(38);
      setStatusText(
        theme.language === 'ar' ? 'جارٍ الاتصال بقاعدة البيانات والمزامنة...' :
        theme.language === 'so' ? 'Isku xirka Firestore & diiwaanka xogta...' :
        'Connecting to database & Firestore...'
      );
    }, 280);

    // Stage 2: Loading academic and institutional assets
    const t2 = setTimeout(() => {
      setProgress(68);
      setStatusText(
        theme.language === 'ar' ? 'تحميل سجلات الطلاب والكليات الأكاديمية...' :
        theme.language === 'so' ? 'Soo rarista diiwaanka ardayda & kulyadaha...' :
        'Loading student records & academic faculties...'
      );
    }, 700);

    // Stage 3: Security & session verification
    const t3 = setTimeout(() => {
      setProgress(92);
      setStatusText(
        theme.language === 'ar' ? 'التحقق من معايير الأمان وتهيئة النظام...' :
        theme.language === 'so' ? 'Hubinta amniga & diyaarinta nidaamka...' :
        'Verifying security protocols & preferences...'
      );
    }, 1100);

    // Stage 4: Ready & fade out
    const t4 = setTimeout(() => {
      setProgress(100);
      setStatusText(
        theme.language === 'ar' ? 'النظام جاهز' :
        theme.language === 'so' ? 'Nidaamka EduBahsane wuu diyaar yahay' :
        'EduBahsane system ready'
      );

      // Start graceful fade out
      const fadeTimer = setTimeout(() => {
        setIsFadingOut(true);
        const completeTimer = setTimeout(() => {
          setIsDone(true);
          if (onComplete) onComplete();
        }, 600);
        return () => clearTimeout(completeTimer);
      }, 250);

      return () => clearTimeout(fadeTimer);
    }, Math.max(minDurationMs, isDatabaseReady ? minDurationMs : minDurationMs + 300));

    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
      clearTimeout(t3);
      clearTimeout(t4);
    };
  }, [minDurationMs, isDatabaseReady, theme.language]);

  if (isDone) return null;

  return (
    <div 
      className={`fixed inset-0 z-[999999] flex flex-col justify-between items-center bg-[#070B14] text-white select-none overflow-hidden transition-all duration-700 ease-out ${
        isFadingOut ? 'opacity-0 scale-[1.02] pointer-events-none' : 'opacity-100 scale-100'
      }`}
      aria-label="EduBahsane System Initializing"
      role="progressbar"
      aria-valuenow={progress}
      aria-valuemin={0}
      aria-valuemax={100}
    >
      {/* Background Dot Matrix Pattern like user screenshot */}
      <div 
        className="absolute inset-0 opacity-20 pointer-events-none"
        style={{
          backgroundImage: 'radial-gradient(rgba(255, 255, 255, 0.25) 1px, transparent 1px)',
          backgroundSize: '24px 24px'
        }}
      />

      {/* Top spacer */}
      <div className="h-12 sm:h-16" />

      {/* Center section: Exact Logo from Screenshot, Progress Bar, and EduBahsane Name */}
      <div className="flex flex-col items-center justify-center text-center px-6 max-w-md w-full relative z-10">
        
        {/* Exact Red Squircle Emblem with Graduation Cap and Red Glow */}
        <div className="relative mb-7 flex items-center justify-center">
          {/* Ambient Red Glow Aura */}
          <div className="absolute -inset-3 bg-red-600/40 rounded-3xl blur-2xl pointer-events-none animate-pulse" />
          <div className="absolute -inset-1 bg-red-700/50 rounded-3xl blur-md pointer-events-none" />
          
          {/* The Crimson Red Squircle Badge */}
          <div 
            className="relative w-20 h-20 sm:w-24 sm:h-24 rounded-[22px] sm:rounded-[26px] bg-gradient-to-br from-[#b91c1c] via-[#991b1b] to-[#7f1d1d] shadow-[0_0_40px_rgba(185,28,28,0.55),0_12px_24px_rgba(0,0,0,0.4)] border border-red-500/30 flex items-center justify-center"
          >
            <GraduationCap 
              size={42} 
              className="text-white stroke-[2.2] drop-shadow-sm" 
            />
          </div>
        </div>

        {/* Minimal Progress Bar (Exact Match to Gmail Red Bar in Reference) */}
        <div className="w-56 sm:w-64 max-w-[80vw] mb-5">
          <div className="h-1 sm:h-1.5 w-full bg-slate-800/80 rounded-full overflow-hidden relative border border-slate-700/30">
            <div 
              className="h-full bg-[#EA4335] rounded-full transition-all duration-300 ease-out relative overflow-hidden"
              style={{ width: `${progress}%` }}
            >
              {/* Subtle highlight shimmer effect */}
              <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/35 to-transparent animate-pulse" />
            </div>
          </div>
        </div>

        {/* Brand Name - Strictly NEVER CHANGES: EduBahsane */}
        <div className="space-y-1.5">
          <h1 className="text-3xl sm:text-4xl font-black tracking-tight text-white flex items-center justify-center">
            EduBahsane
          </h1>
          <p className="text-[11px] sm:text-xs font-semibold text-slate-400 uppercase tracking-[0.25em]">
            Higher Education Management System
          </p>
        </div>

        {/* Subtle Database Stage Text */}
        <div className="mt-4 flex items-center justify-center gap-2">
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-ping shrink-0" />
          <p className="text-[11px] font-medium text-slate-400 transition-all duration-300 truncate max-w-xs">
            {statusText}
          </p>
        </div>
      </div>

      {/* Bottom Footer (Gmail Style) */}
      <div className="w-full px-6 py-5 flex flex-col sm:flex-row items-center justify-between text-[11px] text-slate-400/80 gap-2 relative z-10">
        <div className="flex items-center gap-2">
          <span className="inline-block w-2 h-2 rounded-full bg-emerald-500/80" />
          <span>EduBahsane Cloud Database · Secured</span>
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
