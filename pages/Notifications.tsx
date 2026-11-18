import React, { useState, useMemo, useEffect } from 'react';
import { useData } from '../services/dataService';
import { Notification } from '../types';
import { Button } from '../components/ui';
import { 
  Bell, 
  Trash2, 
  CheckCircle2, 
  AlertCircle, 
  Info, 
  X, 
  Search, 
  CheckCheck,
  FilterX, 
  History, 
  Zap, 
  ArrowRight, 
  ShieldCheck, 
  ShieldAlert, 
  UserCheck, 
  UserX, 
  FileSearch, 
  Check, 
  Activity, 
  Layers, 
  Lock,
  Sliders,
  Mail,
  Phone,
  User,
  Clock,
  Volume2,
  Radio,
  Save,
  CheckCircle
} from 'lucide-react';

type MainTab = 'alerts' | 'audit' | 'preferences';

interface NotificationPrefsState {
  desktopPush: boolean;
  emailDigest: boolean;
  soundAlerts: boolean;
  auditAlerts: boolean;
  academicAlerts: boolean;
  financeAlerts: boolean;
  recipientName: string;
  recipientEmail: string;
  recipientPhone: string;
  frequency: 'instant' | 'hourly' | 'daily';
  retention: '7' | '30' | '90';
  quietHours: boolean;
}

export const Notifications: React.FC = () => {
  const { 
    notifications, 
    markNotificationAsRead, 
    markAllNotificationsAsRead, 
    deleteNotification, 
    clearAllNotifications,
    deletionRequests,
    approveDeletionRequest,
    rejectDeletionRequest,
    hasPower,
    theme,
    userProfile,
    t
  } = useData();

  const isRTL = theme?.language === 'ar';

  const formatRole = (role?: string) => {
    if (!role) return isRTL ? 'مدير النظام المعتمد' : t('systemAdminRole');
    const lower = role.toLowerCase();
    if (lower.includes('admin') || lower.includes('super')) {
      return isRTL ? 'مدير النظام المعتمد' : t('systemAdminRole');
    }
    if (lower.includes('registrar')) {
      return isRTL ? 'مسجل عام الكلية' : (t('registrar') || 'Registrar');
    }
    if (lower.includes('finance') || lower.includes('account')) {
      return isRTL ? 'مسؤول مالي معتمد' : (t('finance') || 'Finance Officer');
    }
    if (lower.includes('dean')) {
      return isRTL ? 'عميد الكلية الأكاديمي' : (t('dean') || 'Faculty Dean');
    }
    if (lower.includes('instructor') || lower.includes('teacher')) {
      return isRTL ? 'أستاذ محاضر' : (t('instructors') || 'Instructor');
    }
    return role;
  };

  const formatDeletionStatus = (status: string) => {
    switch (status) {
      case 'Pending': return t('statusPending') || 'Pending';
      case 'Approved': return t('statusApproved') || 'Approved';
      case 'Rejected': return t('statusRejected') || 'Rejected';
      default: return status;
    }
  };
  
  const [mainTab, setMainTab] = useState<MainTab>('alerts');
  const [filter, setFilter] = useState<'all' | 'unread' | 'read'>('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Load preferences from local storage or defaults synced with userProfile
  const [prefs, setPrefs] = useState<NotificationPrefsState>(() => {
    const saved = localStorage.getItem('edubahsane_notification_prefs');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch {
        // fallback
      }
    }
    return {
      desktopPush: true,
      emailDigest: true,
      soundAlerts: true,
      auditAlerts: true,
      academicAlerts: true,
      financeAlerts: true,
      recipientName: userProfile?.name || 'Administrator',
      recipientEmail: userProfile?.email || 'admin@university.edu.so',
      recipientPhone: '+252 61 5550192',
      frequency: 'instant',
      retention: '30',
      quietHours: false,
    };
  });

  const [isPrefsSaved, setIsPrefsSaved] = useState(false);

  // Sync recipient fields when userProfile is loaded if not customized yet
  useEffect(() => {
    if (userProfile?.name && prefs.recipientName === 'Administrator') {
      setPrefs(prev => ({
        ...prev,
        recipientName: userProfile.name,
        recipientEmail: userProfile.email || prev.recipientEmail,
      }));
    }
  }, [userProfile]);

  // Role check for Deletion Audit tab (Management/Admin power required)
  const canAccessAudit = hasPower('MANAGEMENT');

  const clearFilters = () => {
    setFilter('all');
    setSearchTerm('');
  };

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage(null);
    }, 3500);
  };

  const handleMarkAllRead = () => {
    markAllNotificationsAsRead();
    showToast(t('allMarkedReadToast'));
  };

  const handleClearAll = () => {
    clearAllNotifications();
    showToast(t('allClearedToast'));
  };

  const handleSavePreferences = () => {
    localStorage.setItem('edubahsane_notification_prefs', JSON.stringify(prefs));
    setIsPrefsSaved(true);
    showToast(t('preferencesSavedSuccess'));
    setTimeout(() => setIsPrefsSaved(false), 3000);
  };

  const filteredNotifications = useMemo(() => {
    let result = notifications;
    if (filter === 'unread') result = result.filter(n => !n.isRead);
    if (filter === 'read') result = result.filter(n => n.isRead);
    
    if (searchTerm) {
      const term = searchTerm.toLowerCase();
      result = result.filter(n => 
        n.title.toLowerCase().includes(term) || 
        n.message.toLowerCase().includes(term)
      );
    }
    return result;
  }, [notifications, filter, searchTerm]);

  const unreadCount = notifications.filter(n => !n.isRead).length;
  const pendingDeletions = deletionRequests.filter(r => r.status === 'Pending').length;

  const getTypeStyle = (type: Notification['type']) => {
    switch (type) {
      case 'success': return 'bg-emerald-50 text-emerald-600 dark:bg-emerald-900/20 dark:text-emerald-400 border-emerald-100 dark:border-emerald-900/50';
      case 'warning': return 'bg-amber-50 text-amber-600 dark:bg-amber-900/20 dark:text-amber-400 border-amber-100 dark:border-amber-900/50';
      case 'error': return 'bg-rose-50 text-rose-600 dark:bg-rose-900/20 dark:text-rose-400 border-rose-100 dark:border-rose-900/50';
      default: return 'bg-blue-50 text-blue-600 dark:bg-blue-900/20 dark:text-blue-400 border-blue-100 dark:border-blue-900/50';
    }
  };

  const getIcon = (type: Notification['type']) => {
    switch (type) {
      case 'success': return <CheckCircle2 size={20} />;
      case 'warning': return <AlertCircle size={20} />;
      case 'error': return <AlertCircle size={20} />;
      default: return <Info size={20} />;
    }
  };

  const getEntityIcon = (type: string) => {
    switch (type) {
      case 'Student': return <UserCheck size={18} className="text-blue-500" />;
      case 'Finance': return <Zap size={18} className="text-emerald-500" />;
      case 'Course': return <History size={18} className="text-amber-500" />;
      default: return <Layers size={18} className="text-slate-500" />;
    }
  };

  const getEntityTypeName = (type: string) => {
    switch (type) {
      case 'Student': return t('auditEntityTypeStudent');
      case 'Instructor': return t('auditEntityTypeInstructor');
      case 'Finance': return t('auditEntityTypeFinance');
      case 'Course': return t('auditEntityTypeCourse');
      default: return t('auditEntityTypeOther');
    }
  };

  return (
    <div dir={isRTL ? 'rtl' : 'ltr'} className={`space-y-8 animate-in fade-in duration-500 pb-20 ${isRTL ? 'rtl text-right' : 'ltr text-left'}`}>
      
      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed bottom-6 end-6 z-50 flex items-center gap-3 bg-slate-900 dark:bg-white text-white dark:text-slate-900 px-5 py-3.5 rounded-2xl shadow-2xl animate-in slide-in-from-bottom-5 duration-300 font-bold text-sm border border-slate-800 dark:border-slate-200">
          <CheckCircle size={18} className="text-emerald-400 dark:text-emerald-600 shrink-0" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Unified Enterprise Header & Segmented Tab Dock */}
      <div className="bg-white dark:bg-slate-800/95 rounded-[2rem] border border-slate-200/80 dark:border-slate-700/80 shadow-sm relative">
        <div className="overflow-hidden rounded-t-[2rem]">
          <div className={`h-1 w-full bg-gradient-to-r opacity-90 ${
            mainTab === 'alerts'
              ? 'from-[var(--color-primary)] via-blue-500 to-sky-500'
              : mainTab === 'audit'
              ? 'from-[var(--color-primary)] via-indigo-500 to-purple-500'
              : 'from-[var(--color-primary)] via-emerald-500 to-teal-500'
          }`} />
        </div>

        {/* Tier 1: Hub Identity & Live Telemetry Chips */}
        <div className="p-5 sm:p-6 flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4 border-b border-slate-100 dark:border-slate-700/70">
          <div className="flex items-center gap-4 min-w-0">
            <div className={`w-12 h-12 sm:w-14 sm:h-14 rounded-2xl text-white shadow-lg ring-1 ring-white/15 flex items-center justify-center shrink-0 relative transition-all duration-300 bg-gradient-to-br ${
              mainTab === 'alerts'
                ? 'from-[var(--color-primary)] to-blue-600 shadow-[var(--color-primary)]/25'
                : mainTab === 'audit'
                ? 'from-indigo-600 to-purple-600 shadow-indigo-600/25'
                : 'from-emerald-600 to-teal-600 shadow-emerald-600/25'
            }`}>
              {mainTab === 'alerts' && <Bell size={26} />}
              {mainTab === 'audit' && <ShieldAlert size={26} />}
              {mainTab === 'preferences' && <Sliders size={26} />}

              {mainTab === 'alerts' && unreadCount > 0 && (
                <span className="absolute -top-1.5 -end-1.5 min-w-[22px] h-[22px] px-1 bg-rose-500 rounded-full border-2 border-white dark:border-slate-800 flex items-center justify-center text-[10px] font-black tabular-nums">
                  {unreadCount}
                </span>
              )}
              {mainTab === 'audit' && pendingDeletions > 0 && (
                <span className="absolute -top-1.5 -end-1.5 min-w-[22px] h-[22px] px-1 bg-rose-500 rounded-full border-2 border-white dark:border-slate-800 flex items-center justify-center text-[10px] font-black tabular-nums">
                  {pendingDeletions}
                </span>
              )}
            </div>

            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2.5">
                <h2 className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white tracking-tight leading-tight">
                  {mainTab === 'alerts' && t('notificationHubTitle')}
                  {mainTab === 'audit' && t('deletionAuditTitle')}
                  {mainTab === 'preferences' && t('notificationPreferencesTitle')}
                </h2>
                <span className="inline-flex items-center px-2.5 py-0.5 rounded-lg text-[11px] font-black tabular-nums bg-slate-100 dark:bg-slate-700/80 text-slate-700 dark:text-slate-200 border border-slate-200/80 dark:border-slate-600/70">
                  {mainTab === 'alerts' ? notifications.length : mainTab === 'audit' ? deletionRequests.length : formatRole(userProfile?.role)}
                </span>
              </div>
              <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 font-medium mt-0.5">
                {mainTab === 'alerts' && t('notificationHubSubtitle')}
                {mainTab === 'audit' && t('deletionAuditSubtitle')}
                {mainTab === 'preferences' && t('notificationPreferencesSubtitle')}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 text-[11px] font-bold shrink-0">
            <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-blue-50/80 dark:bg-blue-950/30 text-blue-700 dark:text-blue-300 border border-blue-200/70 dark:border-blue-800/40 tabular-nums">
              <Bell size={14} className="text-blue-500" />
              <span>{unreadCount} {t('filterUnread')}</span>
            </div>
            {canAccessAudit && (
              <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-amber-50/80 dark:bg-amber-950/30 text-amber-700 dark:text-amber-300 border border-amber-200/70 dark:border-amber-800/40 tabular-nums">
                <ShieldAlert size={14} className="text-amber-500" />
                <span>{pendingDeletions} {t('auditRequestsCount')}</span>
              </div>
            )}
          </div>
        </div>

        {/* Tier 2: Integrated Segmented Navigation Tabs */}
        <div className="px-5 sm:px-6 py-3 bg-slate-50/70 dark:bg-slate-900/40 rounded-b-[2rem] flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap gap-1 p-1 bg-white dark:bg-slate-800 rounded-xl border border-slate-200/80 dark:border-slate-700/80 shadow-2xs w-full lg:w-auto">
            <button
              onClick={() => setMainTab('alerts')}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg text-[11px] font-black uppercase tracking-wider transition-all ${
                mainTab === 'alerts'
                  ? 'bg-[var(--color-primary)] text-white shadow-sm'
                  : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700/70'
              }`}
            >
              <Bell size={15} />
              <span>{t('alertsTabLabel')}</span>
              <span className={`px-1.5 py-0.5 rounded-md text-[10px] font-black tabular-nums ${
                mainTab === 'alerts' ? 'bg-white/20 text-white' : 'bg-slate-100 dark:bg-slate-700 text-slate-500 dark:text-slate-300'
              }`}>
                {unreadCount > 0 ? unreadCount : notifications.length}
              </span>
            </button>

            {canAccessAudit && (
              <button
                onClick={() => setMainTab('audit')}
                className={`flex items-center gap-2 px-4 py-2 rounded-lg text-[11px] font-black uppercase tracking-wider transition-all ${
                  mainTab === 'audit'
                    ? 'bg-[var(--color-primary)] text-white shadow-sm'
                    : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700/70'
                }`}
              >
                <ShieldCheck size={15} />
                <span>{t('auditTabLabel')}</span>
                <span className={`px-1.5 py-0.5 rounded-md text-[10px] font-black tabular-nums ${
                  mainTab === 'audit' ? 'bg-white/20 text-white' : 'bg-slate-100 dark:bg-slate-700 text-slate-500 dark:text-slate-300'
                }`}>
                  {pendingDeletions}
                </span>
              </button>
            )}

            <button
              onClick={() => setMainTab('preferences')}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg text-[11px] font-black uppercase tracking-wider transition-all ${
                mainTab === 'preferences'
                  ? 'bg-[var(--color-primary)] text-white shadow-sm'
                  : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700/70'
              }`}
            >
              <Sliders size={15} />
              <span>{t('preferencesTabLabel')}</span>
            </button>
          </div>
        </div>
      </div>

      {/* TAB 1: ALERTS */}
      {mainTab === 'alerts' && (
        <>
          {/* Unified Alerts Toolbar */}
          <div className="bg-white dark:bg-slate-800/95 p-3.5 sm:p-4 rounded-2xl border border-slate-200/80 dark:border-slate-700/80 shadow-sm flex flex-col xl:flex-row justify-between items-stretch xl:items-center gap-3">
            <div className="flex flex-wrap items-center gap-2.5">
              {/* Filter Segmented Control */}
              <div className="flex p-1 bg-slate-100/90 dark:bg-slate-900/60 rounded-xl border border-slate-200/70 dark:border-slate-700/70 w-fit">
                {(['all', 'unread', 'read'] as const).map(f => {
                  const count = f === 'all' ? notifications.length : f === 'unread' ? unreadCount : notifications.length - unreadCount;
                  const isActive = filter === f;
                  return (
                    <button
                      key={f}
                      onClick={() => setFilter(f)}
                      className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-[11px] font-black uppercase tracking-wider transition-all ${
                        isActive
                          ? 'bg-white dark:bg-slate-700 text-[var(--color-primary)] shadow-xs'
                          : 'text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200'
                      }`}
                    >
                      <span>
                        {f === 'all' && t('filterAll')}
                        {f === 'unread' && t('filterUnread')}
                        {f === 'read' && t('filterRead')}
                      </span>
                      <span className={`px-1.5 py-0.5 rounded text-[10px] tabular-nums ${
                        isActive ? 'bg-[var(--color-primary)]/10 text-[var(--color-primary)]' : 'bg-slate-200/70 dark:bg-slate-800 text-slate-500'
                      }`}>
                        {count}
                      </span>
                    </button>
                  );
                })}
              </div>

              {/* Quick Bulk Actions */}
              {notifications.length > 0 && (
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    onClick={handleMarkAllRead}
                    className="h-10 flex items-center gap-2 px-3.5 bg-slate-50 dark:bg-slate-900/60 border border-slate-200/80 dark:border-slate-700 hover:border-blue-400 text-slate-700 dark:text-slate-200 hover:text-blue-600 text-[11px] font-black uppercase tracking-wider rounded-xl transition-all"
                    title={t('markAllReadBtn')}
                  >
                    <CheckCheck size={15} />
                    <span>{t('markAllReadBtn')}</span>
                  </button>

                  <button
                    onClick={handleClearAll}
                    className="h-10 flex items-center gap-2 px-3.5 bg-slate-50 dark:bg-slate-900/60 border border-slate-200/80 dark:border-slate-700 hover:border-rose-400 text-slate-700 dark:text-slate-200 hover:text-rose-600 text-[11px] font-black uppercase tracking-wider rounded-xl transition-all"
                    title={t('clearAllBtn')}
                  >
                    <Trash2 size={15} />
                    <span>{t('clearAllBtn')}</span>
                  </button>
                </div>
              )}
            </div>

            {/* Search Input with RTL Awareness & Clear Button */}
            <div className="relative w-full xl:w-80 group">
              <Search
                className="absolute start-3.5 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-[var(--color-primary)] transition-colors pointer-events-none"
                size={18}
              />
              <input
                type="text"
                placeholder={t('searchAlertsPlaceholder')}
                className="w-full h-10 ps-10 pe-9 rounded-xl border border-slate-200/80 dark:border-slate-700 bg-slate-50/70 dark:bg-slate-900/60 text-sm font-semibold text-slate-900 dark:text-white focus:ring-2 focus:ring-[var(--color-primary)]/20 focus:border-[var(--color-primary)] outline-none transition-all"
                value={searchTerm}
                onChange={e => setSearchTerm(e.target.value)}
              />
              {searchTerm && (
                <button
                  type="button"
                  onClick={() => setSearchTerm('')}
                  className="absolute end-2.5 top-1/2 -translate-y-1/2 p-1 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-200/60 dark:hover:bg-slate-700/60 transition-colors"
                  aria-label="Clear search"
                >
                  <X size={14} />
                </button>
              )}
            </div>
          </div>

          {/* Notifications List */}
          <div className="space-y-3.5">
            {filteredNotifications.map(notification => (
              <div 
                key={notification.id} 
                onClick={() => !notification.isRead && markNotificationAsRead(notification.id)}
                className={`bg-white dark:bg-slate-800/95 p-5 sm:p-6 rounded-[1.5rem] border transition-all flex flex-col md:flex-row items-start md:items-center gap-4 sm:gap-5 group hover:shadow-md cursor-pointer ${
                  notification.isRead 
                    ? 'border-slate-200/70 dark:border-slate-700/70 opacity-70' 
                    : 'border-blue-200/80 dark:border-blue-800/60 shadow-sm ring-1 ring-blue-500/10'
                }`}
              >
                <div className={`p-3.5 rounded-2xl border shrink-0 ${getTypeStyle(notification.type)}`}>
                  {getIcon(notification.type)}
                </div>
                
                <div className="flex-1 min-w-0 space-y-1 text-start">
                  <div className="flex flex-wrap items-center gap-2">
                    <h4 className="text-base sm:text-lg font-black text-slate-900 dark:text-white">{notification.title}</h4>
                    {!notification.isRead && (
                      <span className="inline-flex items-center px-2.5 py-0.5 bg-[var(--color-primary)] text-white text-[9px] font-black uppercase tracking-wider rounded-lg">
                        {t('newBadge')}
                      </span>
                    )}
                  </div>
                  <p className="text-sm text-slate-600 dark:text-slate-300 font-medium leading-relaxed">{notification.message}</p>
                  <div className="flex items-center gap-3 pt-1">
                    <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1.5 tabular-nums">
                      <History size={12} /> {notification.timestamp}
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-2 md:opacity-0 group-hover:opacity-100 transition-opacity shrink-0 self-end md:self-center">
                  <button 
                    onClick={(e) => { e.stopPropagation(); deleteNotification(notification.id); }}
                    className="p-2.5 text-slate-400 hover:text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-900/20 rounded-xl transition-all"
                    title={t('dismissNotificationTooltip')}
                    aria-label={t('dismissNotificationTooltip')}
                  >
                    <X size={18} />
                  </button>
                </div>
              </div>
            ))}

            {filteredNotifications.length === 0 && (
              <div className="bg-white dark:bg-slate-800/95 p-16 sm:p-20 rounded-[2rem] border border-slate-200/80 dark:border-slate-700/80 shadow-sm text-center">
                <div className="max-w-xs mx-auto space-y-5">
                  <div className="w-20 h-20 bg-slate-50 dark:bg-slate-900/60 rounded-2xl flex items-center justify-center mx-auto border border-slate-200/70 dark:border-slate-700/70 shadow-inner">
                    <Bell size={38} className="text-slate-300 dark:text-slate-600" />
                  </div>
                  <div>
                    <h3 className="text-lg font-black text-slate-900 dark:text-white tracking-tight">{t('silentArchivesTitle')}</h3>
                    <p className="text-sm text-slate-500 dark:text-slate-400 font-medium mt-1.5">{t('silentArchivesDesc')}</p>
                  </div>
                  <Button variant="secondary" onClick={clearFilters} className="rounded-xl px-6 h-10 text-xs font-black uppercase tracking-wider inline-flex items-center gap-2">
                    <FilterX size={15} /> {t('resetViewBtn')}
                  </Button>
                </div>
              </div>
            )}
          </div>
        </>
      )}

      {/* TAB 2: AUDIT & DELETION APPROVAL */}
      {mainTab === 'audit' && (
        <div className="space-y-6 animate-in slide-in-from-right-4 duration-500">
          {!canAccessAudit ? (
            <div className="bg-white dark:bg-slate-800/95 p-20 rounded-[2rem] border border-slate-200/80 dark:border-slate-700/80 shadow-sm text-center">
              <div className="max-w-xs mx-auto space-y-5">
                <div className="w-20 h-20 bg-rose-50 dark:bg-rose-900/30 rounded-2xl flex items-center justify-center mx-auto border border-rose-100 dark:border-rose-800/60 shadow-inner">
                  <Lock size={38} className="text-rose-400" />
                </div>
                <h3 className="text-lg font-black text-slate-900 dark:text-white tracking-tight">{t('accessRestrictedTitle')}</h3>
                <p className="text-sm text-slate-500 dark:text-slate-400 font-medium">{t('accessRestrictedDesc')}</p>
              </div>
            </div>
          ) : (
            <>
              <div className="flex flex-col md:flex-row justify-between items-stretch md:items-center gap-4">
                <div className="bg-indigo-50/70 dark:bg-indigo-950/30 border border-indigo-200/70 dark:border-indigo-800/50 p-4 sm:p-5 rounded-2xl flex items-start gap-3.5 max-w-2xl w-full">
                  <ShieldAlert className="text-indigo-600 dark:text-indigo-400 shrink-0 mt-0.5" size={22} />
                  <div>
                    <h4 className="text-[11px] font-black uppercase tracking-wider text-indigo-700 dark:text-indigo-300 mb-1">
                      {t('authorizationProtocolTitle')}
                    </h4>
                    <p className="text-xs text-indigo-800/90 dark:text-indigo-200 leading-relaxed font-medium">
                      {t('authorizationProtocolDesc')}
                    </p>
                  </div>
                </div>
                <div className="bg-white dark:bg-slate-800/95 px-6 py-4 rounded-2xl border border-slate-200/80 dark:border-slate-700/80 shadow-sm text-center shrink-0">
                  <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">{t('awaitingSignatureLabel')}</p>
                  <p className="text-2xl font-black text-[var(--color-primary)] tabular-nums">{pendingDeletions} {t('auditRequestsCount')}</p>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4">
                {deletionRequests.map(req => (
                  <div 
                    key={req.id} 
                    className={`bg-white dark:bg-slate-800/95 rounded-[2rem] border p-6 sm:p-7 shadow-sm transition-all flex flex-col lg:flex-row gap-6 items-start lg:items-center group ${
                      req.status === 'Pending' 
                        ? 'border-indigo-200/80 dark:border-indigo-800/60 hover:border-indigo-300' 
                        : req.status === 'Approved' 
                          ? 'border-slate-200/80 dark:border-slate-700/80 opacity-65' 
                          : 'border-slate-200/80 dark:border-slate-700/80 opacity-65'
                    }`}
                  >
                    <div className={`w-16 h-16 rounded-2xl flex items-center justify-center shrink-0 border shadow-inner ${
                      req.status === 'Pending' 
                        ? 'bg-indigo-50 border-indigo-100 dark:bg-indigo-950/40 dark:border-indigo-900/50' 
                        : req.status === 'Approved' 
                          ? 'bg-emerald-50 border-emerald-100 dark:bg-emerald-950/40 dark:border-emerald-900/50' 
                          : 'bg-rose-50 border-rose-100 dark:bg-rose-950/40 dark:border-rose-900/50'
                    }`}>
                      {req.status === 'Pending' ? <Trash2 size={28} className="text-indigo-500" /> : req.status === 'Approved' ? <CheckCircle2 size={28} className="text-emerald-500" /> : <UserX size={28} className="text-rose-500" />}
                    </div>

                    <div className="flex-1 min-w-0 space-y-3 text-start">
                      <div className="flex flex-wrap items-center gap-2.5">
                        <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-slate-50 dark:bg-slate-900 rounded-lg border border-slate-200/70 dark:border-slate-700 text-[10px] font-black text-slate-500 uppercase tracking-wider">
                          {getEntityIcon(req.entityType)} {getEntityTypeName(req.entityType)}
                        </span>
                        <h4 className="text-lg font-black text-slate-900 dark:text-white">{req.entityName}</h4>
                        <span className={`px-2.5 py-0.5 rounded-lg text-[10px] font-black uppercase tracking-wider ${
                          req.status === 'Pending' 
                            ? 'bg-amber-50 text-amber-600 dark:bg-amber-900/30 dark:text-amber-400' 
                            : req.status === 'Approved' 
                              ? 'bg-emerald-50 text-emerald-600 dark:bg-emerald-900/30 dark:text-emerald-400' 
                              : 'bg-rose-50 text-rose-600 dark:bg-rose-900/30 dark:text-rose-400'
                        }`}>
                          {formatDeletionStatus(req.status)}
                        </span>
                      </div>
                      
                      <div className="bg-slate-50/80 dark:bg-slate-900/50 p-4 rounded-xl border border-slate-200/60 dark:border-slate-800">
                        <p className="text-sm text-slate-600 dark:text-slate-300 font-medium leading-relaxed">"{req.reason}"</p>
                      </div>

                      <div className="flex flex-wrap gap-5 pt-1">
                        <div className="flex items-center gap-2">
                          <UserCheck size={14} className="text-slate-400 shrink-0" />
                          <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">
                            {t('requestedByLabel')} <span className="text-slate-900 dark:text-white font-black">{req.requestedBy}</span>
                          </span>
                        </div>
                        <div className="flex items-center gap-2">
                          <History size={14} className="text-slate-400 shrink-0" />
                          <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider tabular-nums">
                            {t('timestampLabel')} <span className="text-slate-900 dark:text-white font-black">{req.timestamp}</span>
                          </span>
                        </div>
                        <div className="flex items-center gap-2">
                          <FileSearch size={14} className="text-slate-400 shrink-0" />
                          <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">
                            {t('recordIdLabel')} <span className="text-indigo-600 dark:text-indigo-400 font-mono font-bold">{req.entityId}</span>
                          </span>
                        </div>
                      </div>
                    </div>

                    {req.status === 'Pending' && (
                      <div className="flex lg:flex-col gap-2.5 shrink-0">
                        <button 
                          onClick={() => approveDeletionRequest(req.id)}
                          className="w-12 h-12 rounded-xl bg-emerald-500 text-white flex items-center justify-center shadow-md shadow-emerald-500/25 hover:bg-emerald-600 active:scale-95 transition-all group"
                          title={t('authorizeDeletionBtn')}
                          aria-label={t('authorizeDeletionBtn')}
                        >
                          <Check size={22} strokeWidth={3} />
                        </button>
                        <button 
                          onClick={() => rejectDeletionRequest(req.id)}
                          className="w-12 h-12 rounded-xl bg-rose-500 text-white flex items-center justify-center shadow-md shadow-rose-500/25 hover:bg-rose-600 active:scale-95 transition-all group"
                          title={t('blockDeletionBtn')}
                          aria-label={t('blockDeletionBtn')}
                        >
                          <UserX size={20} strokeWidth={2.2} />
                        </button>
                      </div>
                    )}
                  </div>
                ))}

                {deletionRequests.length === 0 && (
                  <div className="bg-white dark:bg-slate-800/95 p-20 rounded-[2rem] border border-slate-200/80 dark:border-slate-700/80 shadow-sm text-center">
                    <div className="max-w-xs mx-auto space-y-5">
                      <div className="w-20 h-20 bg-slate-50 dark:bg-slate-900/60 rounded-2xl flex items-center justify-center mx-auto border border-slate-200/70 dark:border-slate-700/70 shadow-inner">
                        <ShieldCheck size={38} className="text-emerald-400" />
                      </div>
                      <h3 className="text-lg font-black text-slate-900 dark:text-white tracking-tight">{t('vaultSecuredTitle')}</h3>
                      <p className="text-sm text-slate-500 dark:text-slate-400 font-medium">{t('vaultSecuredDesc')}</p>
                    </div>
                  </div>
                )}
              </div>
            </>
          )}
        </div>
      )}

      {/* TAB 3: NOTIFICATION PREFERENCES */}
      {mainTab === 'preferences' && (
        <div className="space-y-8 animate-in slide-in-from-right-4 duration-500">
          
          {/* Section 1: Recipient Profile & Routing */}
          <div className="bg-white dark:bg-slate-800/95 p-6 sm:p-8 rounded-[2rem] border border-slate-200/80 dark:border-slate-700/80 shadow-sm space-y-6">
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
              <div>
                <h3 className="text-xl font-black text-gray-900 dark:text-white tracking-tight flex items-center gap-3">
                  <User className="text-blue-600" size={24} />
                  <span>{t('recipientProfileHeader')}</span>
                </h3>
                <p className="text-xs text-gray-500 font-medium mt-1">{t('recipientProfileDesc')}</p>
              </div>

              <div className="px-4 py-2 bg-blue-50 dark:bg-blue-900/30 border border-blue-100 dark:border-blue-900/50 rounded-2xl flex items-center gap-2 text-xs font-bold text-blue-700 dark:text-blue-300">
                <ShieldCheck size={16} />
                <span>{formatRole(userProfile?.role)}</span>
              </div>
            </div>

            {/* Profile Synced Info Banner */}
            <div className="p-4 bg-gray-50 dark:bg-slate-900/50 rounded-2xl border border-gray-100 dark:border-slate-800 flex items-center gap-3">
              <Info className="text-blue-500 shrink-0" size={18} />
              <p className="text-xs text-gray-600 dark:text-gray-400 font-medium">
                {t('profileSyncedNotice')}
              </p>
            </div>

            {/* Profile Inputs Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-2">
              {/* Recipient Full Name */}
              <div className="space-y-2">
                <label className="block text-xs font-black uppercase tracking-wider text-gray-600 dark:text-gray-400">
                  {t('recipientNameLabel')}
                </label>
                <div className="relative">
                  <User className={`absolute ${isRTL ? 'right-4' : 'left-4'} top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none`} size={18} />
                  <input
                    type="text"
                    value={prefs.recipientName}
                    placeholder={t('recipientNamePlaceholder')}
                    onChange={e => setPrefs(prev => ({ ...prev, recipientName: e.target.value }))}
                    className={`w-full ${isRTL ? 'pr-11 pl-4 text-right' : 'pl-11 pr-4 text-left'} py-3.5 bg-gray-50 dark:bg-slate-900 rounded-2xl border border-gray-200 dark:border-slate-700 text-sm font-bold text-gray-900 dark:text-white outline-none focus:ring-2 focus:ring-blue-500/20`}
                  />
                </div>
              </div>

              {/* Recipient Email */}
              <div className="space-y-2">
                <label className="block text-xs font-black uppercase tracking-wider text-gray-600 dark:text-gray-400">
                  {t('recipientEmailLabel')}
                </label>
                <div className="relative">
                  <Mail className={`absolute ${isRTL ? 'right-4' : 'left-4'} top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none`} size={18} />
                  <input
                    type="email"
                    value={prefs.recipientEmail}
                    placeholder={t('recipientEmailPlaceholder')}
                    onChange={e => setPrefs(prev => ({ ...prev, recipientEmail: e.target.value }))}
                    className={`w-full ${isRTL ? 'pr-11 pl-4 text-right' : 'pl-11 pr-4 text-left'} py-3.5 bg-gray-50 dark:bg-slate-900 rounded-2xl border border-gray-200 dark:border-slate-700 text-sm font-bold text-gray-900 dark:text-white outline-none focus:ring-2 focus:ring-blue-500/20`}
                  />
                </div>
              </div>

              {/* Recipient Phone */}
              <div className="space-y-2">
                <label className="block text-xs font-black uppercase tracking-wider text-gray-600 dark:text-gray-400">
                  {t('recipientPhoneLabel')}
                </label>
                <div className="relative">
                  <Phone className={`absolute ${isRTL ? 'right-4' : 'left-4'} top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none`} size={18} />
                  <input
                    type="tel"
                    value={prefs.recipientPhone}
                    placeholder={t('recipientPhonePlaceholder')}
                    onChange={e => setPrefs(prev => ({ ...prev, recipientPhone: e.target.value }))}
                    className={`w-full ${isRTL ? 'pr-11 pl-4 text-right' : 'pl-11 pr-4 text-left'} py-3.5 bg-gray-50 dark:bg-slate-900 rounded-2xl border border-gray-200 dark:border-slate-700 text-sm font-bold text-gray-900 dark:text-white outline-none focus:ring-2 focus:ring-blue-500/20`}
                  />
                </div>
              </div>

              {/* Recipient Role / Clearance */}
              <div className="space-y-2">
                <label className="block text-xs font-black uppercase tracking-wider text-gray-600 dark:text-gray-400">
                  {t('recipientRoleLabel')}
                </label>
                <div className="relative">
                  <ShieldCheck className={`absolute ${isRTL ? 'right-4' : 'left-4'} top-1/2 -translate-y-1/2 text-emerald-500 pointer-events-none`} size={18} />
                  <input
                    type="text"
                    readOnly
                    value={formatRole(userProfile?.role)}
                    className={`w-full ${isRTL ? 'pr-11 pl-4 text-right' : 'pl-11 pr-4 text-left'} py-3.5 bg-gray-100/70 dark:bg-slate-900/60 rounded-2xl border border-gray-200 dark:border-slate-700 text-sm font-bold text-gray-700 dark:text-gray-300 cursor-not-allowed`}
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Section 2: Delivery Channels & Triggers */}
          <div className="bg-white dark:bg-slate-800/95 p-6 sm:p-8 rounded-[2rem] border border-slate-200/80 dark:border-slate-700/80 shadow-sm space-y-6">
            <div>
              <h3 className="text-xl font-black text-gray-900 dark:text-white tracking-tight flex items-center gap-3">
                <Radio className="text-indigo-600" size={24} />
                <span>{t('channelPreferencesHeader')}</span>
              </h3>
              <p className="text-xs text-gray-500 font-medium mt-1">{t('channelPreferencesDesc')}</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {/* Toggle 1: Desktop Push */}
              <div className={`p-6 rounded-3xl border-2 transition-all flex flex-col justify-between gap-4 ${
                prefs.desktopPush 
                  ? 'border-indigo-100 bg-indigo-50/20 dark:bg-indigo-900/10 dark:border-indigo-900/40' 
                  : 'border-gray-100 dark:border-slate-700 bg-gray-50/50 dark:bg-slate-900/30'
              }`}>
                <div className="space-y-2">
                  <div className="w-12 h-12 rounded-2xl bg-indigo-100 dark:bg-indigo-900/40 flex items-center justify-center text-indigo-600 dark:text-indigo-400">
                    <Bell size={22} />
                  </div>
                  <h4 className="font-black text-sm text-gray-900 dark:text-white pt-2">{t('toggleDesktopPushLabel')}</h4>
                  <p className="text-xs text-gray-500 leading-relaxed">{t('toggleDesktopPushDesc')}</p>
                </div>
                <div className="flex items-center justify-end pt-2">
                  <button
                    type="button"
                    role="switch"
                    aria-checked={prefs.desktopPush}
                    aria-label={t('toggleDesktopPushLabel')}
                    onClick={() => setPrefs(prev => ({ ...prev, desktopPush: !prev.desktopPush }))}
                    className={`relative inline-flex h-7 w-14 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${
                      prefs.desktopPush ? 'bg-indigo-600' : 'bg-gray-200 dark:bg-slate-700'
                    }`}
                  >
                    <span
                      className={`pointer-events-none inline-block h-6 w-6 transform rounded-full bg-white shadow-lg ring-0 transition duration-200 ease-in-out ${
                        prefs.desktopPush ? (isRTL ? '-translate-x-7' : 'translate-x-7') : 'translate-x-0'
                      }`}
                    />
                  </button>
                </div>
              </div>

              {/* Toggle 2: Email Digest */}
              <div className={`p-6 rounded-3xl border-2 transition-all flex flex-col justify-between gap-4 ${
                prefs.emailDigest 
                  ? 'border-blue-100 bg-blue-50/20 dark:bg-blue-900/10 dark:border-blue-900/40' 
                  : 'border-gray-100 dark:border-slate-700 bg-gray-50/50 dark:bg-slate-900/30'
              }`}>
                <div className="space-y-2">
                  <div className="w-12 h-12 rounded-2xl bg-blue-100 dark:bg-blue-900/40 flex items-center justify-center text-blue-600 dark:text-blue-400">
                    <Mail size={22} />
                  </div>
                  <h4 className="font-black text-sm text-gray-900 dark:text-white pt-2">{t('toggleEmailDigestLabel')}</h4>
                  <p className="text-xs text-gray-500 leading-relaxed">{t('toggleEmailDigestDesc')}</p>
                </div>
                <div className="flex items-center justify-end pt-2">
                  <button
                    type="button"
                    role="switch"
                    aria-checked={prefs.emailDigest}
                    aria-label={t('toggleEmailDigestLabel')}
                    onClick={() => setPrefs(prev => ({ ...prev, emailDigest: !prev.emailDigest }))}
                    className={`relative inline-flex h-7 w-14 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${
                      prefs.emailDigest ? 'bg-blue-600' : 'bg-gray-200 dark:bg-slate-700'
                    }`}
                  >
                    <span
                      className={`pointer-events-none inline-block h-6 w-6 transform rounded-full bg-white shadow-lg ring-0 transition duration-200 ease-in-out ${
                        prefs.emailDigest ? (isRTL ? '-translate-x-7' : 'translate-x-7') : 'translate-x-0'
                      }`}
                    />
                  </button>
                </div>
              </div>

              {/* Toggle 3: Sound Alerts */}
              <div className={`p-6 rounded-3xl border-2 transition-all flex flex-col justify-between gap-4 ${
                prefs.soundAlerts 
                  ? 'border-emerald-100 bg-emerald-50/20 dark:bg-emerald-900/10 dark:border-emerald-900/40' 
                  : 'border-gray-100 dark:border-slate-700 bg-gray-50/50 dark:bg-slate-900/30'
              }`}>
                <div className="space-y-2">
                  <div className="w-12 h-12 rounded-2xl bg-emerald-100 dark:bg-emerald-900/40 flex items-center justify-center text-emerald-600 dark:text-emerald-400">
                    <Volume2 size={22} />
                  </div>
                  <h4 className="font-black text-sm text-gray-900 dark:text-white pt-2">{t('toggleSoundAlertsLabel')}</h4>
                  <p className="text-xs text-gray-500 leading-relaxed">{t('toggleSoundAlertsDesc')}</p>
                </div>
                <div className="flex items-center justify-end pt-2">
                  <button
                    type="button"
                    role="switch"
                    aria-checked={prefs.soundAlerts}
                    aria-label={t('toggleSoundAlertsLabel')}
                    onClick={() => setPrefs(prev => ({ ...prev, soundAlerts: !prev.soundAlerts }))}
                    className={`relative inline-flex h-7 w-14 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${
                      prefs.soundAlerts ? 'bg-emerald-600' : 'bg-gray-200 dark:bg-slate-700'
                    }`}
                  >
                    <span
                      className={`pointer-events-none inline-block h-6 w-6 transform rounded-full bg-white shadow-lg ring-0 transition duration-200 ease-in-out ${
                        prefs.soundAlerts ? (isRTL ? '-translate-x-7' : 'translate-x-7') : 'translate-x-0'
                      }`}
                    />
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Section 3: Event Categories & Subscriptions */}
          <div className="bg-white dark:bg-slate-800/95 p-6 sm:p-8 rounded-[2rem] border border-slate-200/80 dark:border-slate-700/80 shadow-sm space-y-6">
            <div>
              <h3 className="text-xl font-black text-gray-900 dark:text-white tracking-tight flex items-center gap-3">
                <Layers className="text-amber-600" size={24} />
                <span>{t('eventTriggersHeader')}</span>
              </h3>
              <p className="text-xs text-gray-500 font-medium mt-1">{t('eventTriggersDesc')}</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {/* Event 1: Deletion & Audits */}
              <div className={`p-6 rounded-3xl border-2 transition-all flex flex-col justify-between gap-4 ${
                prefs.auditAlerts 
                  ? 'border-rose-100 bg-rose-50/20 dark:bg-rose-900/10 dark:border-rose-900/40' 
                  : 'border-gray-100 dark:border-slate-700 bg-gray-50/50 dark:bg-slate-900/30'
              }`}>
                <div className="space-y-2">
                  <div className="w-12 h-12 rounded-2xl bg-rose-100 dark:bg-rose-900/40 flex items-center justify-center text-rose-600 dark:text-rose-400">
                    <ShieldAlert size={22} />
                  </div>
                  <h4 className="font-black text-sm text-gray-900 dark:text-white pt-2">{t('toggleAuditAlertsLabel')}</h4>
                  <p className="text-xs text-gray-500 leading-relaxed">{t('toggleAuditAlertsDesc')}</p>
                </div>
                <div className="flex items-center justify-end pt-2">
                  <button
                    type="button"
                    role="switch"
                    aria-checked={prefs.auditAlerts}
                    aria-label={t('toggleAuditAlertsLabel')}
                    onClick={() => setPrefs(prev => ({ ...prev, auditAlerts: !prev.auditAlerts }))}
                    className={`relative inline-flex h-7 w-14 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${
                      prefs.auditAlerts ? 'bg-rose-600' : 'bg-gray-200 dark:bg-slate-700'
                    }`}
                  >
                    <span
                      className={`pointer-events-none inline-block h-6 w-6 transform rounded-full bg-white shadow-lg ring-0 transition duration-200 ease-in-out ${
                        prefs.auditAlerts ? (isRTL ? '-translate-x-7' : 'translate-x-7') : 'translate-x-0'
                      }`}
                    />
                  </button>
                </div>
              </div>

              {/* Event 2: Academic & Exams */}
              <div className={`p-6 rounded-3xl border-2 transition-all flex flex-col justify-between gap-4 ${
                prefs.academicAlerts 
                  ? 'border-blue-100 bg-blue-50/20 dark:bg-blue-900/10 dark:border-blue-900/40' 
                  : 'border-gray-100 dark:border-slate-700 bg-gray-50/50 dark:bg-slate-900/30'
              }`}>
                <div className="space-y-2">
                  <div className="w-12 h-12 rounded-2xl bg-blue-100 dark:bg-blue-900/40 flex items-center justify-center text-blue-600 dark:text-blue-400">
                    <History size={22} />
                  </div>
                  <h4 className="font-black text-sm text-gray-900 dark:text-white pt-2">{t('toggleAcademicAlertsLabel')}</h4>
                  <p className="text-xs text-gray-500 leading-relaxed">{t('toggleAcademicAlertsDesc')}</p>
                </div>
                <div className="flex items-center justify-end pt-2">
                  <button
                    type="button"
                    role="switch"
                    aria-checked={prefs.academicAlerts}
                    aria-label={t('toggleAcademicAlertsLabel')}
                    onClick={() => setPrefs(prev => ({ ...prev, academicAlerts: !prev.academicAlerts }))}
                    className={`relative inline-flex h-7 w-14 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${
                      prefs.academicAlerts ? 'bg-blue-600' : 'bg-gray-200 dark:bg-slate-700'
                    }`}
                  >
                    <span
                      className={`pointer-events-none inline-block h-6 w-6 transform rounded-full bg-white shadow-lg ring-0 transition duration-200 ease-in-out ${
                        prefs.academicAlerts ? (isRTL ? '-translate-x-7' : 'translate-x-7') : 'translate-x-0'
                      }`}
                    />
                  </button>
                </div>
              </div>

              {/* Event 3: Finance & Ledger */}
              <div className={`p-6 rounded-3xl border-2 transition-all flex flex-col justify-between gap-4 ${
                prefs.financeAlerts 
                  ? 'border-emerald-100 bg-emerald-50/20 dark:bg-emerald-900/10 dark:border-emerald-900/40' 
                  : 'border-gray-100 dark:border-slate-700 bg-gray-50/50 dark:bg-slate-900/30'
              }`}>
                <div className="space-y-2">
                  <div className="w-12 h-12 rounded-2xl bg-emerald-100 dark:bg-emerald-900/40 flex items-center justify-center text-emerald-600 dark:text-emerald-400">
                    <Zap size={22} />
                  </div>
                  <h4 className="font-black text-sm text-gray-900 dark:text-white pt-2">{t('toggleFinanceAlertsLabel')}</h4>
                  <p className="text-xs text-gray-500 leading-relaxed">{t('toggleFinanceAlertsDesc')}</p>
                </div>
                <div className="flex items-center justify-end pt-2">
                  <button
                    type="button"
                    role="switch"
                    aria-checked={prefs.financeAlerts}
                    aria-label={t('toggleFinanceAlertsLabel')}
                    onClick={() => setPrefs(prev => ({ ...prev, financeAlerts: !prev.financeAlerts }))}
                    className={`relative inline-flex h-7 w-14 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${
                      prefs.financeAlerts ? 'bg-emerald-600' : 'bg-gray-200 dark:bg-slate-700'
                    }`}
                  >
                    <span
                      className={`pointer-events-none inline-block h-6 w-6 transform rounded-full bg-white shadow-lg ring-0 transition duration-200 ease-in-out ${
                        prefs.financeAlerts ? (isRTL ? '-translate-x-7' : 'translate-x-7') : 'translate-x-0'
                      }`}
                    />
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Section 4: Schedule & Retention Policy */}
          <div className="bg-white dark:bg-slate-800/95 p-6 sm:p-8 rounded-[2rem] border border-slate-200/80 dark:border-slate-700/80 shadow-sm space-y-6">
            <div>
              <h3 className="text-xl font-black text-gray-900 dark:text-white tracking-tight flex items-center gap-3">
                <Clock className="text-purple-600" size={24} />
                <span>{t('scheduleRetentionHeader')}</span>
              </h3>
              <p className="text-xs text-gray-500 font-medium mt-1">{t('scheduleRetentionDesc')}</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 pt-2">
              {/* Delivery Frequency */}
              <div className="space-y-3">
                <label className="block text-xs font-black uppercase tracking-wider text-gray-600 dark:text-gray-400">
                  {t('deliveryFrequencyLabel')}
                </label>
                <div className="grid grid-cols-3 gap-2 p-1.5 bg-gray-50 dark:bg-slate-900/60 rounded-2xl border border-gray-200 dark:border-slate-700">
                  {(['instant', 'hourly', 'daily'] as const).map(freq => (
                    <button
                      key={freq}
                      type="button"
                      onClick={() => setPrefs(prev => ({ ...prev, frequency: freq }))}
                      className={`py-3 px-2 rounded-xl text-xs font-black transition-all ${
                        prefs.frequency === freq
                          ? 'bg-white dark:bg-slate-800 text-purple-600 dark:text-purple-400 shadow-md'
                          : 'text-gray-500 hover:text-gray-800 dark:hover:text-gray-200'
                      }`}
                    >
                      {freq === 'instant' && t('freqInstant')}
                      {freq === 'hourly' && t('freqHourly')}
                      {freq === 'daily' && t('freqDaily')}
                    </button>
                  ))}
                </div>
              </div>

              {/* Archive Retention */}
              <div className="space-y-3">
                <label className="block text-xs font-black uppercase tracking-wider text-gray-600 dark:text-gray-400">
                  {t('retentionPeriodLabel')}
                </label>
                <div className="grid grid-cols-3 gap-2 p-1.5 bg-gray-50 dark:bg-slate-900/60 rounded-2xl border border-gray-200 dark:border-slate-700">
                  {(['7', '30', '90'] as const).map(days => (
                    <button
                      key={days}
                      type="button"
                      onClick={() => setPrefs(prev => ({ ...prev, retention: days }))}
                      className={`py-3 px-2 rounded-xl text-xs font-black transition-all ${
                        prefs.retention === days
                          ? 'bg-white dark:bg-slate-800 text-purple-600 dark:text-purple-400 shadow-md'
                          : 'text-gray-500 hover:text-gray-800 dark:hover:text-gray-200'
                      }`}
                    >
                      {days === '7' && t('retention7Days')}
                      {days === '30' && t('retention30Days')}
                      {days === '90' && t('retention90Days')}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Quiet Hours / Do Not Disturb Banner Toggle */}
            <div className="p-6 rounded-3xl border border-gray-100 dark:border-slate-700 bg-gray-50 dark:bg-slate-900/50 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
              <div>
                <h4 className="font-black text-sm text-gray-900 dark:text-white">{t('quietHoursLabel')}</h4>
                <p className="text-xs text-gray-500 mt-0.5">{t('quietHoursDesc')}</p>
              </div>

              <div className="flex items-center gap-3">
                <span className="text-xs font-black text-gray-500">
                  {prefs.quietHours ? t('quietHoursEnabled') : t('quietHoursDisabled')}
                </span>
                <button
                  type="button"
                  role="switch"
                  aria-checked={prefs.quietHours}
                  aria-label={t('quietHoursLabel')}
                  onClick={() => setPrefs(prev => ({ ...prev, quietHours: !prev.quietHours }))}
                  className={`relative inline-flex h-7 w-14 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${
                    prefs.quietHours ? 'bg-purple-600' : 'bg-gray-200 dark:bg-slate-700'
                  }`}
                >
                  <span
                    className={`pointer-events-none inline-block h-6 w-6 transform rounded-full bg-white shadow-lg ring-0 transition duration-200 ease-in-out ${
                      prefs.quietHours ? (isRTL ? '-translate-x-7' : 'translate-x-7') : 'translate-x-0'
                    }`}
                  />
                </button>
              </div>
            </div>

            {/* Save Preferences Button */}
            <div className="pt-4 flex items-center justify-end">
              <Button
                onClick={handleSavePreferences}
                className="rounded-2xl px-10 py-4 font-black uppercase text-xs tracking-widest shadow-xl shadow-emerald-500/20 bg-emerald-600 hover:bg-emerald-700 text-white flex items-center gap-3 transition-all transform active:scale-95"
              >
                {isPrefsSaved ? <Check size={18} /> : <Save size={18} />}
                <span>{isPrefsSaved ? t('savedBtn') : t('savePreferencesBtn')}</span>
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* Footer Insight Banner */}
      <div className="bg-slate-900 dark:bg-slate-950 p-5 sm:p-6 rounded-[2rem] text-white border border-slate-800/90 shadow-sm flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div className="flex items-center gap-4 min-w-0">
          <div className={`p-3 rounded-2xl shrink-0 border ${
            mainTab === 'alerts'
              ? 'bg-blue-500/15 text-blue-400 border-blue-500/30'
              : mainTab === 'audit'
              ? 'bg-indigo-500/15 text-indigo-400 border-indigo-500/30'
              : 'bg-emerald-500/15 text-emerald-400 border-emerald-500/30'
          }`}>
            <Zap size={22} />
          </div>
          <div className="min-w-0">
            <h5 className="font-black uppercase text-xs tracking-wider text-white">
              {mainTab === 'alerts' && t('automatedMonitorTitle')}
              {mainTab === 'audit' && t('integrityEngineTitle')}
              {mainTab === 'preferences' && t('notificationPreferencesTitle')}
            </h5>
            <p className="text-xs sm:text-sm text-slate-300 font-medium mt-0.5">
              {mainTab === 'alerts' && t('automatedMonitorDesc')}
              {mainTab === 'audit' && t('integrityEngineDesc')}
              {mainTab === 'preferences' && t('notificationPreferencesSubtitle')}
            </p>
          </div>
        </div>
        <span className="px-4 py-2 bg-white/10 rounded-xl text-[10px] font-black uppercase tracking-wider border border-white/15 flex items-center gap-2 shrink-0">
          <span className="w-2 h-2 rounded-full bg-emerald-400" />
          <span>{t('statusNominalLabel')}</span>
          <ArrowRight size={14} className={isRTL ? 'rotate-180' : ''} />
        </span>
      </div>
    </div>
  );
};
