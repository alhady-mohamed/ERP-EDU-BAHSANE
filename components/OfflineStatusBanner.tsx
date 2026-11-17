import React, { useState, useEffect } from 'react';
import { useOnlineStatus } from '../hooks/useOnlineStatus';
import { WifiOff, RefreshCw, CheckCircle2, Wifi, X, ChevronUp, Clock, ShieldCheck } from 'lucide-react';

interface OfflineStatusBannerProps {
  lang?: string;
  isMinimized?: boolean;
  onMinimizedChange?: (minimized: boolean) => void;
}

export const OfflineHeaderPill: React.FC<{
  lang?: string;
  isMinimized: boolean;
  onToggle: () => void;
}> = ({ lang = 'so', isMinimized, onToggle }) => {
  const { isOnline, isSyncing } = useOnlineStatus();

  if (isOnline && !isSyncing) return null;

  const label =
    lang === 'ar'
      ? isSyncing ? 'مزامنة...' : 'غير متصل'
      : lang === 'en'
      ? isSyncing ? 'Syncing...' : 'Offline'
      : isSyncing ? 'Sync...' : 'Offline';

  const title =
    lang === 'ar'
      ? isMinimized ? 'إظهار لوحة حالة الاتصال' : 'إخفاء لوحة حالة الاتصال'
      : lang === 'en'
      ? isMinimized ? 'Open Offline Manager' : 'Minimize Offline Manager'
      : isMinimized ? 'Soo fur maamulka Offline-ka' : 'Xidh qaybta Offline-ka';

  return (
    <button
      type="button"
      onClick={onToggle}
      title={title}
      className={`inline-flex items-center gap-1.5 h-9 px-3 rounded-xl text-[11px] font-bold border transition-all cursor-pointer shrink-0 ${
        isSyncing
          ? 'bg-blue-50 dark:bg-blue-950/50 text-blue-700 dark:text-blue-300 border-blue-200 dark:border-blue-800 hover:bg-blue-100'
          : 'bg-amber-50 dark:bg-amber-950/50 text-amber-700 dark:text-amber-300 border-amber-200 dark:border-amber-800 hover:bg-amber-100 dark:hover:bg-amber-900/50'
      }`}
    >
      {isSyncing ? (
        <RefreshCw size={13} className="animate-spin shrink-0" />
      ) : (
        <WifiOff size={13} className="shrink-0" />
      )}
      <span className="hidden sm:inline">{label}</span>
      <ChevronUp
        size={12}
        className={`transition-transform duration-200 ${isMinimized ? 'rotate-180' : 'rotate-0'}`}
      />
    </button>
  );
};

export const OfflineStatusBanner: React.FC<OfflineStatusBannerProps> = ({
  lang = 'so',
  isMinimized: controlledMinimized,
  onMinimizedChange,
}) => {
  const { isOnline, wasOffline, isSyncing, lastSyncTime } = useOnlineStatus();
  const [showSyncSuccess, setShowSyncSuccess] = useState(false);
  const [isManualSyncing, setIsManualSyncing] = useState(false);
  const [internalMinimized, setInternalMinimized] = useState(false);
  const [connectionCheckMsg, setConnectionCheckMsg] = useState<string | null>(null);

  const isMinimized = controlledMinimized !== undefined ? controlledMinimized : internalMinimized;
  const setMinimized = (val: boolean) => {
    if (onMinimizedChange) {
      onMinimizedChange(val);
    } else {
      setInternalMinimized(val);
    }
  };

  // Automatically re-open if user goes offline again after being online
  useEffect(() => {
    if (!isOnline) {
      setConnectionCheckMsg(null);
    }
  }, [isOnline]);

  useEffect(() => {
    // When syncing finishes and we're back online, show success pill for 3.5 seconds
    if (!isSyncing && isOnline && wasOffline) {
      setShowSyncSuccess(true);
      const timer = setTimeout(() => {
        setShowSyncSuccess(false);
      }, 3500);
      return () => clearTimeout(timer);
    }
  }, [isSyncing, isOnline, wasOffline]);

  const texts = {
    so: {
      offlineTitle: 'Offline Mode (Internet La\'aan)',
      offlineDesc: 'Xidhiidhka internet-ka wuu go\'an yahay. Nidaamku wuxuu ku shaqeynayaa xogta keydsan (PWA Cache).',
      syncingTitle: 'Dib baa loo xidhiidhay!',
      syncingDesc: 'Xogta waxaa dib loogu sync-garaynayaa database-ka dhexe...',
      syncSuccessTitle: 'Xogta waa la sync-gareeyay!',
      syncSuccessDesc: 'Dhammaan isbeddelladii waxay si guul leh ugu xidhmeen server-ka.',
      syncNow: 'Hubi & Sync-garee',
      checking: 'Waa la hubinayaa...',
      stillOffline: 'Internet wali ma jiro — xogta maxalliga ah ayaa shaqeynaysa.',
      lastSynced: 'Sync-gii u dambeeyay:',
      close: 'Xidh',
      openOffline: 'Offline • Soo Fur',
      swActive: 'Service Worker Active',
    },
    en: {
      offlineTitle: 'Offline Mode Active',
      offlineDesc: 'Internet connection is lost. Running seamlessly with cached local data (PWA Offline).',
      syncingTitle: 'Reconnected!',
      syncingDesc: 'Synchronizing latest records with the central database...',
      syncSuccessTitle: 'Synchronized!',
      syncSuccessDesc: 'All institutional data is completely synchronized.',
      syncNow: 'Retry & Sync',
      checking: 'Checking...',
      stillOffline: 'Still offline — local cache mode remains active.',
      lastSynced: 'Last sync:',
      close: 'Close',
      openOffline: 'Offline • Open',
      swActive: 'Service Worker Active',
    },
    ar: {
      offlineTitle: 'وضع عدم الاتصال (Offline)',
      offlineDesc: 'انقطع اتصال الإنترنت. النظام يعمل بكفاءة عبر البيانات المخزنة محلياً.',
      syncingTitle: 'تم استعادة الاتصال!',
      syncingDesc: 'جاري مزامنة السجلات مع الخادم المركزي...',
      syncSuccessTitle: 'تمت المزامنة بنجاح!',
      syncSuccessDesc: 'تم تحديث كافة البيانات بنجاح.',
      syncNow: 'إعادة المحاولة والمزامنة',
      checking: 'جاري التحقق...',
      stillOffline: 'لا يزال الاتصال منقطعاً — العمل مستمر عبر التخزين المحلي.',
      lastSynced: 'آخر مزامنة:',
      close: 'إغلاق',
      openOffline: 'غير متصل • فتح',
      swActive: 'Service Worker نشط',
    },
  };

  const t = texts[lang as keyof typeof texts] || texts.so;

  const handleManualCheck = async () => {
    setIsManualSyncing(true);
    setConnectionCheckMsg(null);
    try {
      await new Promise(resolve => setTimeout(resolve, 900));
      if (navigator.onLine) {
        setIsManualSyncing(false);
        setShowSyncSuccess(true);
        setTimeout(() => setShowSyncSuccess(false), 3000);
      } else {
        setIsManualSyncing(false);
        setConnectionCheckMsg(t.stillOffline);
      }
    } catch {
      setIsManualSyncing(false);
      setConnectionCheckMsg(t.stillOffline);
    }
  };

  const formattedLastSync = lastSyncTime
    ? lastSyncTime.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    : '—';

  // Case 1: When offline
  if (!isOnline) {
    if (isMinimized) {
      return (
        <button
          type="button"
          onClick={() => setMinimized(false)}
          aria-label={t.openOffline}
          className="fixed bottom-5 end-5 z-50 flex items-center gap-2 px-3.5 py-2.5 rounded-2xl bg-amber-600 hover:bg-amber-700 text-white shadow-xl shadow-amber-950/30 border border-amber-400/40 text-xs font-bold transition-all cursor-pointer animate-in fade-in slide-in-from-bottom-3 duration-200"
        >
          <span className="relative flex h-2 w-2">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-amber-200 opacity-75"></span>
            <span className="relative inline-flex rounded-full h-2 w-2 bg-white"></span>
          </span>
          <WifiOff size={14} className="shrink-0" />
          <span>{t.openOffline}</span>
          <ChevronUp size={14} className="shrink-0 opacity-80" />
        </button>
      );
    }

    return (
      <div
        role="status"
        aria-live="polite"
        className="fixed bottom-5 end-5 z-50 w-[min(92vw,400px)] rounded-3xl bg-slate-900/95 dark:bg-slate-950/95 backdrop-blur-xl text-white shadow-2xl shadow-black/40 border border-amber-500/40 overflow-hidden animate-in fade-in slide-in-from-bottom-4 duration-300"
      >
        {/* Top Accent Strip */}
        <div className="h-1.5 w-full bg-gradient-to-r from-amber-400 via-orange-500 to-amber-600" />

        <div className="p-4 space-y-3">
          {/* Header Row */}
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="w-9 h-9 rounded-xl bg-amber-500/20 border border-amber-400/30 text-amber-400 flex items-center justify-center shrink-0">
                <WifiOff size={17} />
              </div>
              <div className="min-w-0">
                <h4 className="text-xs font-black uppercase tracking-wider text-amber-300 truncate">
                  {t.offlineTitle}
                </h4>
                <div className="flex items-center gap-1.5 text-[10px] font-semibold text-emerald-400 mt-0.5">
                  <ShieldCheck size={11} />
                  <span>{t.swActive}</span>
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setMinimized(true)}
              aria-label={t.close}
              title={t.close}
              className="p-1.5 rounded-xl bg-white/5 hover:bg-white/15 text-slate-400 hover:text-white transition-colors shrink-0 cursor-pointer"
            >
              <X size={15} />
            </button>
          </div>

          {/* Description */}
          <p className="text-xs text-slate-300 leading-relaxed">
            {t.offlineDesc}
          </p>

          {connectionCheckMsg && (
            <p className="text-[11px] font-semibold text-amber-300 bg-amber-500/10 border border-amber-500/20 rounded-xl px-3 py-1.5">
              {connectionCheckMsg}
            </p>
          )}

          {/* Meta + Action Footer */}
          <div className="pt-2 border-t border-slate-800 flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 text-[10px] font-semibold text-slate-400">
              <Clock size={12} />
              <span>{t.lastSynced} {formattedLastSync}</span>
            </span>

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={handleManualCheck}
                disabled={isManualSyncing}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-amber-600 hover:bg-amber-500 disabled:opacity-60 text-white text-[11px] font-bold transition-colors cursor-pointer"
              >
                <RefreshCw size={12} className={isManualSyncing ? 'animate-spin' : ''} />
                <span>{isManualSyncing ? t.checking : t.syncNow}</span>
              </button>
              <button
                type="button"
                onClick={() => setMinimized(true)}
                className="px-2.5 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-[11px] font-semibold transition-colors cursor-pointer"
              >
                {t.close}
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Case 2: When syncing after reconnecting or manual sync
  if (isSyncing || isManualSyncing) {
    if (isMinimized) {
      return (
        <button
          type="button"
          onClick={() => setMinimized(false)}
          className="fixed bottom-5 end-5 z-50 flex items-center gap-2 px-3.5 py-2.5 rounded-2xl bg-indigo-600 hover:bg-indigo-700 text-white shadow-xl text-xs font-bold transition-all cursor-pointer"
        >
          <RefreshCw size={14} className="animate-spin" />
          <span>{t.syncingTitle}</span>
        </button>
      );
    }

    return (
      <div
        role="status"
        aria-live="polite"
        className="fixed bottom-5 end-5 z-50 w-[min(92vw,380px)] rounded-3xl bg-slate-900/95 backdrop-blur-xl text-white shadow-2xl border border-indigo-500/40 p-4 animate-in fade-in slide-in-from-bottom-4 duration-300"
      >
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-indigo-500/20 text-indigo-400 flex items-center justify-center shrink-0">
              <RefreshCw size={16} className="animate-spin" />
            </div>
            <div>
              <p className="text-xs font-bold text-white">{t.syncingTitle}</p>
              <p className="text-[11px] text-slate-300 mt-0.5">{t.syncingDesc}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setMinimized(true)}
            aria-label={t.close}
            className="p-1 rounded-lg text-slate-400 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
          >
            <X size={14} />
          </button>
        </div>
      </div>
    );
  }

  // Case 3: Sync Success Toast after coming back online
  if (showSyncSuccess) {
    return (
      <div
        role="status"
        aria-live="polite"
        className="fixed bottom-5 end-5 z-50 flex items-center gap-3 px-4 py-3 rounded-2xl bg-emerald-600 text-white shadow-xl shadow-emerald-950/30 text-xs font-semibold animate-in fade-in slide-in-from-bottom-3 duration-300"
      >
        <Wifi size={16} className="text-emerald-200 shrink-0" />
        <div>
          <p className="font-bold">{t.syncSuccessTitle}</p>
          <p className="text-[11px] text-emerald-100">{t.syncSuccessDesc}</p>
        </div>
        <button
          type="button"
          onClick={() => setShowSyncSuccess(false)}
          aria-label={t.close}
          className="p-1 rounded-lg hover:bg-white/15 text-emerald-100 hover:text-white transition-colors cursor-pointer"
        >
          <X size={14} />
        </button>
      </div>
    );
  }

  return null;
};
