
import React, { useState, useMemo, useEffect, useTransition, useRef } from 'react';
import { 
  LayoutDashboard, 
  Users, 
  GraduationCap, 
  CalendarDays, 
  ClipboardCheck, 
  DollarSign, 
  Settings as SettingsIcon,
  Menu,
  X,
  BookOpen,
  LayoutGrid,
  Landmark,
  LogOut,
  ShieldAlert,
  ShieldCheck,
  Bell,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Search,
  Briefcase,
  Wallet,
  Award,
  Mail,
  Play,
  Square,
  Clock
} from 'lucide-react';
import { DataProvider, useData } from './services/dataService';
import { getInitialsAvatar } from './constants';
import { Dashboard } from './pages/Dashboard';
import { Students } from './pages/Students';
import { Instructors } from './pages/Instructors';
import { Courses } from './pages/Courses';
import { Exams } from './pages/Exams';
import { Attendance } from './pages/Attendance';
import { Finance } from './pages/Finance';
import { Settings } from './pages/Settings';
import { Academics } from './pages/Academics';
import { Login } from './pages/Login';
import { Management } from './pages/Management';
import { Landing } from './pages/Landing';
import { PublicAcademics } from './pages/PublicAcademics';
import { Notifications } from './pages/Notifications';
import { OfflineStatusBanner, OfflineHeaderPill } from './components/OfflineStatusBanner';
import { PWAInstallButton } from './components/PWAInstallButton';
import { LanguageSelector } from './components/LanguageSelector';
import { ThemeDropdown } from './components/ThemeDropdown';
import { HR } from './pages/HR';
import { Credentials } from './pages/Credentials';
import { Button } from './components/ui';
import { SplashScreen } from './components/SplashScreen';
import { useInactivityTimeout } from './hooks/useInactivityTimeout';
import { getUniversityDisplayName } from './types';

type View = 'dashboard' | 'students' | 'instructors' | 'courses' | 'academics' | 'exams' | 'attendance' | 'finance' | 'credentials' | 'settings' | 'management' | 'notifications' | 'hr';

const LayoutContent = () => {
  const { 
    userProfile, isAuthenticated, logout, canAccessPage, 
    notifications, currentUser, t, theme, isLandingPageEnabled, 
    universityInfo, addNotification, logAction,
    activeUserShift, startUserShift, endUserShift
  } = useData();

  // Monitor user inactivity and automatically trigger logout after 15 minutes
  useInactivityTimeout({
    timeoutMs: 15 * 60 * 1000, // 15 minutes inactivity duration
    enabled: isAuthenticated,
    onTimeout: () => {
      if (currentUser) {
        logAction('SECURITY_EVENT', 'Authentication', `Automatic session logout after 15 minutes of inactivity for ${currentUser.fullName}.`);
      }
      addNotification({
        title: 'Session Timeout',
        message: 'You have been automatically logged out due to 15 minutes of inactivity for security reasons.',
        type: 'warning'
      });
      logout();
    }
  });
  
  const [showLogin, setShowLogin] = useState(false);
  const [showPublicAcademics, setShowPublicAcademics] = useState(false);
  const [showSplash, setShowSplash] = useState(true);
  
  const [isPending, startTransition] = useTransition();
  const [activeTab, setActiveTab] = useState<View | null>(null);
  
  const [currentView, setCurrentView] = useState<View>(() => {
    const defaultPages: View[] = ['dashboard', 'students', 'instructors', 'courses', 'academics', 'exams', 'attendance', 'finance', 'credentials', 'hr', 'management'];
    for (const page of defaultPages) {
        if (canAccessPage(page)) return page;
    }
    return 'settings';
  });

  const displayedView = activeTab || currentView;

  // Watch for login events to ensure user is on an allowed page
  useEffect(() => {
    if (isAuthenticated && currentUser) {
        if (!canAccessPage(currentView) && currentView !== 'settings' && currentView !== 'notifications') {
            const defaultPages: View[] = ['dashboard', 'students', 'instructors', 'courses', 'academics', 'exams', 'attendance', 'finance', 'credentials', 'hr', 'management'];
            const firstAllowed = defaultPages.find(p => canAccessPage(p)) || 'settings';
            setCurrentView(firstAllowed);
            setActiveTab(null);
        }
    }
  }, [isAuthenticated, currentUser?.id, currentView, canAccessPage]);
  
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);
  const [sidebarSearch, setSidebarSearch] = useState('');
  const [collapsedCategories, setCollapsedCategories] = useState<Record<string, boolean>>({});
  const [isUserMenuOpen, setIsUserMenuOpen] = useState(false);
  const [isOfflinePanelMinimized, setIsOfflinePanelMinimized] = useState(false);
  const [shiftNow, setShiftNow] = useState<number>(() => Date.now());
  const userMenuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!activeUserShift || !isUserMenuOpen) return;
    setShiftNow(Date.now());
    const interval = setInterval(() => setShiftNow(Date.now()), 30000);
    return () => clearInterval(interval);
  }, [activeUserShift, isUserMenuOpen]);

  const activeShiftElapsed = useMemo(() => {
    if (!activeUserShift?.checkInTime) return '';
    const startMs = new Date(activeUserShift.checkInTime).getTime();
    if (!Number.isFinite(startMs)) return '';
    const diffMins = Math.max(0, Math.floor((shiftNow - startMs) / 60000));
    const hrs = Math.floor(diffMins / 60);
    const mins = diffMins % 60;
    return hrs > 0 ? `${hrs}h ${mins}m` : `${mins}m`;
  }, [activeUserShift, shiftNow]);

  useEffect(() => {
    if (!isUserMenuOpen) return;
    const handleClickOutside = (event: MouseEvent) => {
      if (userMenuRef.current && !userMenuRef.current.contains(event.target as Node)) {
        setIsUserMenuOpen(false);
      }
    };
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setIsUserMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [isUserMenuOpen]);

  const toggleCategory = (category: string) => {
    setCollapsedCategories(prev => ({ ...prev, [category]: !prev[category] }));
  };

  const unreadNotifications = notifications.filter(n => !n.isRead).length;

  const navItems = [
    { id: 'dashboard', label: t('dashboard'), icon: LayoutDashboard, category: t('overview') },
    { id: 'students', label: t('students'), icon: Users, category: t('academic') },
    { id: 'instructors', label: t('instructors'), icon: GraduationCap, category: t('academic') },
    { id: 'courses', label: t('courses'), icon: BookOpen, category: t('academic') },
    { id: 'academics', label: t('academics'), icon: Landmark, category: t('academic') },
    { id: 'credentials', label: t('credentials'), icon: Award, category: t('academic') },
    { id: 'exams', label: t('exams'), icon: ClipboardCheck, category: t('operations') },
    { id: 'attendance', label: t('attendance'), icon: CalendarDays, category: t('operations') },
    { id: 'finance', label: t('finance'), icon: Wallet, category: t('operations') },
    { id: 'hr', label: t('hr'), icon: Briefcase, category: t('operations') },
    { id: 'management', label: t('management'), icon: ShieldAlert, category: t('system') },
    { id: 'settings', label: t('settings'), icon: SettingsIcon, category: t('system') },
  ];

  const visibleNavItems = navItems.filter(item => {
    if (sidebarSearch && !item.label.toLowerCase().includes(sidebarSearch.toLowerCase())) return false;
    if (item.id === 'settings' || item.id === 'notifications') return true;
    return canAccessPage(item.id);
  });

  // Group items by category (flatten when searching)
  const groupedItems = useMemo(() => {
    if (sidebarSearch) return { 'All': visibleNavItems };
    return visibleNavItems.reduce((acc, item) => {
      const cat = item.category;
      if (!acc[cat]) acc[cat] = [];
      acc[cat].push(item);
      return acc;
    }, {} as Record<string, typeof navItems>);
  }, [visibleNavItems, sidebarSearch]);

  // Ensure current view is valid for the user
  useEffect(() => {
     if (isAuthenticated && currentView !== 'settings' && currentView !== 'notifications' && !canAccessPage(currentView)) {
         setCurrentView('dashboard');
     }
  }, [isAuthenticated, currentView, currentUser?.role, canAccessPage]);

  // Unauthenticated Routing Logic
  if (!isAuthenticated) {
    return (
      <>
        <OfflineStatusBanner lang={theme.language} />
        {showSplash && <SplashScreen onComplete={() => setShowSplash(false)} />}
        {showPublicAcademics ? (
          <PublicAcademics 
            onBack={() => setShowPublicAcademics(false)} 
            onLogin={() => { setShowPublicAcademics(false); setShowLogin(true); }} 
          />
        ) : (!isLandingPageEnabled || showLogin) ? (
          <Login onBack={isLandingPageEnabled ? () => setShowLogin(false) : undefined} />
        ) : (
          <Landing onLogin={() => setShowLogin(true)} onAcademics={() => setShowPublicAcademics(true)} />
        )}
      </>
    );
  }

  const renderContent = () => {
    if (currentView !== 'settings' && currentView !== 'notifications' && !canAccessPage(currentView)) {
        return (
            <div className="flex flex-col items-center justify-center h-full text-center space-y-4 p-8">
                <div className="p-6 bg-rose-50 text-rose-600 rounded-[2.5rem] border border-rose-100 shadow-inner">
                    <ShieldAlert size={64} />
                </div>
                <h3 className="text-2xl font-black text-gray-900 dark:text-white uppercase tracking-tight">{t('accessDenied')}</h3>
                <p className="text-gray-500 max-w-md italic">Your institutional role <span className="font-black text-indigo-600">[{currentUser?.role || userProfile.role}]</span> does not have the required security clearing for this system sector.</p>
                <Button onClick={() => {
                    setActiveTab('dashboard');
                    startTransition(() => {
                        setCurrentView('dashboard');
                        setActiveTab(null);
                    });
                }} className="rounded-2xl px-8 h-12 bg-gray-900 text-white font-black uppercase text-[10px] tracking-widest">{t('returnDashboard')}</Button>
            </div>
        );
    }

    switch (currentView) {
      case 'dashboard': return <Dashboard />;
      case 'students': return <Students />;
      case 'instructors': return <Instructors />;
      case 'courses': return <Courses />;
      case 'academics': return <Academics />;
      case 'exams': return <Exams />;
      case 'attendance': return <Attendance />;
      case 'finance': return <Finance />;
      case 'hr': return <HR />;
      case 'credentials': return <Credentials />;
      case 'notifications': return <Notifications />;
      case 'management': return <Management />;
      case 'settings': return <Settings />;
      default: return <Dashboard />;
    }
  };

  const isRTL = theme.language === 'ar';

  return (
    <>
      <OfflineStatusBanner
        lang={theme.language}
        isMinimized={isOfflinePanelMinimized}
        onMinimizedChange={setIsOfflinePanelMinimized}
      />
      {showSplash && <SplashScreen onComplete={() => setShowSplash(false)} />}
      <div className="flex h-screen bg-gray-50 dark:bg-slate-900 overflow-hidden animate-in fade-in duration-500" dir={isRTL ? 'rtl' : 'ltr'}>
        {isMobileMenuOpen && <div className="fixed inset-0 z-40 bg-black/50 lg:hidden" onClick={() => setIsMobileMenuOpen(false)} />}
      
      {/* Sidebar */}
      <aside 
        className={`
          fixed lg:static inset-y-0 ${isRTL ? 'right-0 border-l' : 'left-0 border-r'} z-50 
          bg-gradient-to-b from-slate-900 via-[#0f172a] to-[#080d1a] dark:from-slate-950 dark:via-slate-900 dark:to-slate-950 text-slate-100 border-slate-800/80 
          transform transition-all duration-300 ease-in-out flex flex-col shadow-2xl shadow-slate-950/30
          ${isMobileMenuOpen ? 'translate-x-0 w-72' : isRTL ? 'lg:translate-x-0 translate-x-full' : 'lg:translate-x-0 -translate-x-full'}
          ${isSidebarCollapsed && !isMobileMenuOpen ? 'lg:w-[84px]' : 'lg:w-72'}
        `}
      >
        {/* Sidebar Header */}
        <div className={`flex items-center h-20 sm:h-24 border-b border-slate-800/80 shrink-0 relative ${isSidebarCollapsed && !isMobileMenuOpen ? 'justify-center px-0' : 'justify-between px-5'}`}>
          <div className="flex items-center gap-3 overflow-hidden min-w-0">
            <div className="w-10 h-10 shrink-0 rounded-xl bg-gradient-to-br from-[var(--color-primary)] to-indigo-600 flex items-center justify-center text-white font-black text-xl shadow-lg shadow-[var(--color-primary)]/25 ring-1 ring-white/15 overflow-hidden">
              {universityInfo?.logoUrl ? (
                <img src={universityInfo.logoUrl} alt="Logo" className="w-full h-full object-cover" />
              ) : (
                <GraduationCap size={22} className="text-white" />
              )}
            </div>
            <div className={`flex flex-col min-w-0 transition-opacity duration-200 ${isSidebarCollapsed && !isMobileMenuOpen ? 'opacity-0 w-0 hidden' : 'opacity-100'}`}>
              <span className="text-[15px] font-black tracking-tight text-white leading-tight truncate" title={getUniversityDisplayName(universityInfo, theme.language)}>
                {getUniversityDisplayName(universityInfo, theme.language)}
              </span>
              <span className="text-[10px] font-semibold uppercase tracking-[0.16em] text-slate-400 mt-1 truncate flex items-center gap-1.5" title={universityInfo?.email}>
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 shrink-0"></span>
                <span className="truncate">{universityInfo?.email || t('enterprise')}</span>
              </span>
            </div>
          </div>
          
          <button onClick={() => setIsMobileMenuOpen(false)} aria-label="Close navigation menu" className="lg:hidden p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-white/10 transition-colors shrink-0"><X size={18} /></button>
          
          {/* Desktop Collapse Toggle */}
          <button 
            onClick={() => setIsSidebarCollapsed(!isSidebarCollapsed)} 
            aria-label={isSidebarCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            className={`hidden lg:flex absolute ${isRTL ? '-left-3.5 rotate-180' : '-right-3.5'} top-1/2 -translate-y-1/2 w-7 h-7 bg-slate-800 border border-slate-700/90 rounded-full items-center justify-center text-slate-300 hover:text-white hover:bg-slate-700 hover:border-[var(--color-primary)] shadow-lg transition-all z-50 cursor-pointer`}
          >
            {isSidebarCollapsed ? <ChevronRight size={13} /> : <ChevronLeft size={13} />}
          </button>
        </div>
        
        {/* Quick Search (Expanded Only) */}
        {(!isSidebarCollapsed || isMobileMenuOpen) && (
          <div className="px-4 pt-4 pb-2 shrink-0">
            <div className="relative group">
              <Search className={`absolute ${isRTL ? 'right-3.5' : 'left-3.5'} top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-[var(--color-primary)] transition-colors pointer-events-none`} size={15} />
              <input 
                type="text" 
                placeholder={t('findModule')}
                className={`w-full h-10 ${isRTL ? 'pr-9 pl-8' : 'pl-9 pr-8'} bg-slate-800/55 rounded-xl border border-slate-700/60 text-xs font-semibold text-white placeholder:text-slate-400 outline-none focus:bg-slate-800/90 focus:border-[var(--color-primary)]/60 focus:ring-2 focus:ring-[var(--color-primary)]/20 transition-all`}
                value={sidebarSearch}
                onChange={e => setSidebarSearch(e.target.value)}
              />
              {sidebarSearch && (
                <button
                  type="button"
                  onClick={() => setSidebarSearch('')}
                  aria-label="Clear module search"
                  className={`absolute ${isRTL ? 'left-2.5' : 'right-2.5'} top-1/2 -translate-y-1/2 p-0.5 rounded-md text-slate-400 hover:text-white hover:bg-white/10 transition-colors`}
                >
                  <X size={13} />
                </button>
              )}
            </div>
          </div>
        )}

        {/* Nav Items */}
        <div className="flex-1 overflow-y-auto custom-scrollbar py-3 px-3 space-y-4">
           {visibleNavItems.length === 0 ? (
             <div className="px-3 py-8 text-center">
               <p className="text-xs font-medium text-slate-400 mb-2">{sidebarSearch}</p>
               <button
                 type="button"
                 onClick={() => setSidebarSearch('')}
                 className="text-[11px] font-bold text-[var(--color-primary)] hover:underline cursor-pointer"
               >
                 Reset
               </button>
             </div>
           ) : (
             Object.entries(groupedItems).map(([category, items], groupIdx) => {
               const groupItems = items as typeof navItems;
               if (groupItems.length === 0) return null;
               const collapsed = isSidebarCollapsed && !isMobileMenuOpen;
               const isCategoryCollapsed = !collapsed && !sidebarSearch && !!collapsedCategories[category];

               return (
                 <div key={category} className={collapsed && groupIdx > 0 ? 'pt-3 border-t border-slate-800/70' : ''}>
                   {!collapsed && !sidebarSearch && (
                     <button
                       type="button"
                       onClick={() => toggleCategory(category)}
                       className="w-full flex items-center justify-between px-3 mb-1.5 py-1 text-[10px] font-bold text-slate-400/75 hover:text-slate-200 uppercase tracking-[0.16em] transition-colors group cursor-pointer"
                     >
                       <span>{category}</span>
                       <ChevronDown
                         size={12}
                         className={`text-slate-500 group-hover:text-slate-300 transition-transform duration-200 ${isCategoryCollapsed ? '-rotate-90' : 'rotate-0'}`}
                       />
                     </button>
                   )}
                   {!isCategoryCollapsed && (
                     <nav className="space-y-1">
                       {groupItems.map((item) => {
                         const Icon = item.icon;
                         const isActive = displayedView === item.id;
                         return (
                           <button 
                             key={item.id} 
                             onClick={() => { 
                                 setActiveTab(item.id as View);
                                 setIsMobileMenuOpen(false); 
                                 startTransition(() => {
                                     setCurrentView(item.id as View);
                                     setActiveTab(null);
                                 });
                             }} 
                             title={collapsed ? item.label : ''}
                             className={`
                               w-full flex items-center transition-all duration-200 group relative cursor-pointer
                               ${collapsed 
                                 ? 'justify-center p-3 rounded-xl' 
                                 : 'justify-between px-3.5 py-2.5 rounded-xl'
                               }
                               ${isActive 
                                 ? 'bg-[var(--color-primary)] text-white shadow-lg shadow-[var(--color-primary)]/25 ring-1 ring-white/15' 
                                 : 'text-slate-300/85 hover:bg-white/[0.07] hover:text-white'
                               }
                             `}
                           >
                             {/* Subtle left/right active pill bar when expanded */}
                             {!collapsed && isActive && (
                               <span className={`absolute ${isRTL ? 'right-1' : 'left-1'} top-1/2 -translate-y-1/2 w-1 h-5 rounded-full bg-white/85`} />
                             )}

                             <div className={`flex items-center min-w-0 ${collapsed ? 'justify-center' : 'gap-3 ps-1'}`}>
                               <Icon 
                                  size={collapsed ? 21 : 18} 
                                  strokeWidth={isActive ? 2.4 : 1.85} 
                                  className={`shrink-0 transition-transform duration-200 ${isActive ? 'text-white' : 'text-slate-400 group-hover:text-white group-hover:scale-105'}`} 
                               />
                               {!collapsed && (
                                 <span className={`text-[13px] tracking-wide truncate transition-colors ${isActive ? 'font-bold text-white' : 'font-semibold'}`}>
                                   {item.label}
                                 </span>
                               )}
                             </div>
                             
                             {!collapsed && isActive && (
                                <ChevronRight size={14} className={`text-white/75 shrink-0 ${isRTL ? 'rotate-180' : ''}`} />
                             )}
                             
                             {/* Collapsed Active Indicator */}
                             {collapsed && isActive && (
                                <div className={`absolute ${isRTL ? '-right-1 rounded-l-full' : '-left-1 rounded-r-full'} top-1/2 -translate-y-1/2 w-1 h-7 bg-white`} />
                             )}
                           </button>
                         );
                       })}
                     </nav>
                   )}
                 </div>
               );
             })
           )}
        </div>
      </aside>
      
      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden bg-gray-50/50 dark:bg-slate-900/50 relative transition-all duration-300">
        <header className="w-full h-20 sm:h-24 bg-white/90 dark:bg-slate-900/85 backdrop-blur-xl border-b border-slate-200/80 dark:border-slate-800/80 shadow-[0_1px_3px_0_rgba(15,23,42,0.04)] flex items-center justify-between px-4 sm:px-6 lg:px-8 shrink-0 sticky top-0 z-30">
          {/* Left Zone: Mobile Drawer Toggle & Desktop Session Context */}
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setIsMobileMenuOpen(true)}
              aria-label="Open navigation menu"
              className="lg:hidden w-10 h-10 rounded-xl bg-slate-100/90 dark:bg-slate-800 border border-slate-200/70 dark:border-slate-700/70 text-slate-600 dark:text-slate-300 flex items-center justify-center hover:bg-slate-200/80 dark:hover:bg-slate-700 transition-colors cursor-pointer"
            >
              <Menu size={20} />
            </button>

            <div className="hidden lg:flex items-center gap-3 px-3.5 py-1.5 rounded-2xl bg-slate-100/70 dark:bg-slate-800/70 border border-slate-200/70 dark:border-slate-700/70">
              <div className="flex items-center gap-2">
                <span className="relative flex h-2 w-2">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
                </span>
                <span className="text-[11px] font-bold uppercase tracking-wider text-slate-700 dark:text-slate-200">
                  {t('securedSession')}
                </span>
              </div>
              <span className="w-px h-3.5 bg-slate-300 dark:bg-slate-600"></span>
              <div className="flex items-center gap-1.5 text-[11px] font-semibold text-slate-500 dark:text-slate-400 tabular-nums">
                <CalendarDays size={13} className="text-[var(--color-primary)] dark:text-indigo-400 shrink-0" />
                <span>
                  {new Date().toLocaleDateString(
                    theme.language === 'ar' ? 'ar-SA' : theme.language === 'so' ? 'so-SO' : 'en-US',
                    { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' }
                  )}
                </span>
              </div>
            </div>

            <OfflineHeaderPill
              lang={theme.language}
              isMinimized={isOfflinePanelMinimized}
              onToggle={() => setIsOfflinePanelMinimized(prev => !prev)}
            />
          </div>

          {/* Right Zone: Unified Utility Controls & Account Dropdown */}
          <div className="flex items-center gap-2.5 sm:gap-3">
             <PWAInstallButton lang={theme.language} />

             {/* Unified Control Pill Dock */}
             <div className="flex items-center gap-1.5 p-1 rounded-2xl bg-slate-100/85 dark:bg-slate-800/85 border border-slate-200/70 dark:border-slate-700/70">
               <LanguageSelector />
               <ThemeDropdown />
               <button
                 type="button"
                 onClick={() => {
                   setActiveTab('notifications');
                   startTransition(() => {
                     setCurrentView('notifications');
                     setActiveTab(null);
                   });
                 }}
                 className="relative w-9 h-9 rounded-xl bg-white/90 hover:bg-white dark:bg-slate-800/90 dark:hover:bg-slate-700 border border-slate-200/80 dark:border-slate-700/80 text-slate-600 dark:text-slate-300 hover:text-[var(--color-primary)] hover:border-[var(--color-primary)]/50 transition-all shadow-2xs flex items-center justify-center cursor-pointer group"
                 title={t('systemAlerts')}
                 aria-label={t('systemAlerts')}
               >
                 <Bell size={16} className="group-hover:rotate-12 transition-transform" />
                 {unreadNotifications > 0 && (
                   <span className="absolute -top-1 -right-1 min-w-[16px] h-4 px-1 rounded-full bg-rose-500 text-white text-[9px] font-black flex items-center justify-center border border-white dark:border-slate-800 shadow-sm">
                     {unreadNotifications > 9 ? '9+' : unreadNotifications}
                   </span>
                 )}
               </button>
             </div>

             <div className="h-7 w-px bg-slate-200 dark:bg-slate-700/80 mx-0.5 hidden sm:block"></div>

             <div ref={userMenuRef} className="relative">
               <button
                 type="button"
                 onClick={() => setIsUserMenuOpen(prev => !prev)}
                 aria-expanded={isUserMenuOpen}
                 aria-haspopup="menu"
                 className="h-11 flex items-center gap-2.5 sm:gap-3 px-2 rounded-2xl border border-transparent hover:border-slate-200/80 dark:hover:border-slate-700/80 hover:bg-slate-100/70 dark:hover:bg-slate-800/70 transition-all cursor-pointer group focus:outline-none focus:ring-2 focus:ring-[var(--color-primary)]/20"
                 title={t('identitySettings')}
               >
                 <div className={`text-${isRTL ? 'left' : 'right'} hidden md:block`}>
                    <p className="text-xs font-black text-slate-900 dark:text-white leading-tight">{userProfile.name}</p>
                    <p className="text-[10px] text-slate-500 dark:text-slate-400 font-bold uppercase tracking-[0.14em] mt-0.5 flex items-center justify-end gap-1.5">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span>
                      <span>{currentUser?.role || userProfile.role}</span>
                    </p>
                 </div>
                 <div className="relative shrink-0">
                   <div className="w-9 h-9 rounded-[20px] bg-slate-100 dark:bg-slate-700 overflow-hidden border-[2.6px] [border-style:groove] border-[var(--color-primary)] group-hover:ring-4 group-hover:ring-[var(--color-primary)]/10 transition-all shadow-xs">
                      <img 
                        src={(userProfile.avatarUrl && !userProfile.avatarUrl.includes('picsum.photos')) ? userProfile.avatarUrl : getInitialsAvatar(userProfile.name)} 
                        alt={userProfile.name} 
                        className="w-full h-full object-cover" 
                      />
                   </div>
                 </div>
                 <ChevronDown size={15} className={`text-slate-400 group-hover:text-slate-600 dark:group-hover:text-slate-200 transition-transform duration-200 hidden sm:block ${isUserMenuOpen ? 'rotate-180 text-[var(--color-primary)]' : ''}`} />
               </button>

               {isUserMenuOpen && (
                 <div
                   role="menu"
                   className={`absolute ${isRTL ? 'left-0' : 'right-0'} top-full mt-3 w-72 sm:w-80 bg-white dark:bg-slate-800 rounded-3xl shadow-2xl shadow-slate-900/15 dark:shadow-black/50 border border-gray-100 dark:border-slate-700 overflow-hidden z-50 animate-in fade-in slide-in-from-top-2 duration-200`}
                 >
                   {/* Compact User Summary Header */}
                   <div className="p-4 bg-gradient-to-br from-slate-50 via-white to-gray-50 dark:from-slate-900/80 dark:via-slate-800/90 dark:to-slate-900/70 border-b border-gray-100 dark:border-slate-700/80">
                     <div className="flex items-center gap-3.5">
                       <div className="relative shrink-0">
                         <div className="w-12 h-12 rounded-2xl overflow-hidden border-2 border-[var(--color-primary)] shadow-sm bg-gray-100 dark:bg-slate-700">
                           <img
                             src={(userProfile.avatarUrl && !userProfile.avatarUrl.includes('picsum.photos')) ? userProfile.avatarUrl : getInitialsAvatar(userProfile.name)}
                             alt={userProfile.name}
                             className="w-full h-full object-cover"
                           />
                         </div>
                         <span className="absolute -bottom-0.5 -right-0.5 w-3.5 h-3.5 rounded-full bg-emerald-500 border-2 border-white dark:border-slate-800"></span>
                       </div>
                       <div className="min-w-0 flex-1 text-start">
                         <p className="text-sm font-black text-gray-900 dark:text-white truncate leading-tight">
                           {currentUser?.fullName || userProfile.name}
                         </p>
                         {(currentUser?.email || userProfile.email) && (
                           <p className="text-xs font-medium text-gray-500 dark:text-gray-400 truncate mt-0.5 flex items-center gap-1">
                             <Mail size={11} className="shrink-0 opacity-70" />
                             <span className="truncate">{currentUser?.email || userProfile.email}</span>
                           </p>
                         )}
                         <div className="flex flex-wrap items-center gap-1.5 mt-2">
                           <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg text-[10px] font-black uppercase tracking-wider bg-[var(--color-primary)]/10 text-[var(--color-primary)]">
                             <ShieldCheck size={10} />
                             <span>{currentUser?.role || userProfile.role}</span>
                           </span>
                           <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg text-[10px] font-bold uppercase tracking-wider bg-emerald-50 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-300">
                             <span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span>
                             <span>{currentUser?.status || t('active')}</span>
                           </span>
                         </div>
                       </div>
                     </div>
                   </div>

                   {/* Quick Account Actions */}
                   <div className="p-2 space-y-1">
                     <button
                       type="button"
                       role="menuitem"
                       onClick={() => {
                         setIsUserMenuOpen(false);
                         setActiveTab('settings');
                         startTransition(() => {
                           setCurrentView('settings');
                           setActiveTab(null);
                         });
                       }}
                       className="w-full flex items-center gap-3 px-3.5 py-2.5 rounded-2xl text-xs font-bold text-gray-700 dark:text-gray-200 hover:bg-gray-100/80 dark:hover:bg-slate-700/60 transition-colors cursor-pointer text-start"
                     >
                       <div className="w-8 h-8 rounded-xl bg-slate-100 dark:bg-slate-700/80 text-slate-600 dark:text-slate-300 flex items-center justify-center shrink-0">
                         <SettingsIcon size={15} />
                       </div>
                       <div className="min-w-0 flex-1">
                         <p className="font-bold text-gray-900 dark:text-white leading-tight">{t('identitySettings')}</p>
                         <p className="text-[10px] font-medium text-gray-400 truncate mt-0.5">{t('settings')}</p>
                       </div>
                     </button>

                     <button
                       type="button"
                       role="menuitem"
                       onClick={() => {
                         setIsUserMenuOpen(false);
                         setActiveTab('notifications');
                         startTransition(() => {
                           setCurrentView('notifications');
                           setActiveTab(null);
                         });
                       }}
                       className="w-full flex items-center justify-between gap-3 px-3.5 py-2.5 rounded-2xl text-xs font-bold text-gray-700 dark:text-gray-200 hover:bg-gray-100/80 dark:hover:bg-slate-700/60 transition-colors cursor-pointer text-start"
                     >
                       <div className="flex items-center gap-3 min-w-0">
                         <div className="w-8 h-8 rounded-xl bg-slate-100 dark:bg-slate-700/80 text-slate-600 dark:text-slate-300 flex items-center justify-center shrink-0">
                           <Bell size={15} />
                         </div>
                         <span className="font-bold text-gray-900 dark:text-white truncate">{t('systemAlerts')}</span>
                       </div>
                       {unreadNotifications > 0 && (
                         <span className="px-2 py-0.5 rounded-full text-[10px] font-black bg-rose-500 text-white">
                           {unreadNotifications}
                         </span>
                       )}
                     </button>
                   </div>

                   {/* Staff Shift Check-In / Check-Out Control */}
                   <div className="px-3 py-2.5 border-t border-gray-100 dark:border-slate-700/80 bg-slate-50/60 dark:bg-slate-900/30">
                     <div className="flex items-center justify-between gap-2 mb-2 px-1">
                       <div className="flex items-center gap-1.5 min-w-0">
                         <span className={`w-2 h-2 rounded-full shrink-0 ${activeUserShift ? 'bg-emerald-500 animate-pulse' : 'bg-slate-300 dark:bg-slate-600'}`} />
                         <span className="text-[10px] font-black uppercase tracking-wider text-slate-600 dark:text-slate-300 truncate">
                           {activeUserShift ? (t('shiftActiveLabel') || 'Shift Active') : (t('shiftNotStarted') || 'Not clocked in yet')}
                         </span>
                       </div>
                       {activeUserShift && (
                         <span className="inline-flex items-center gap-1 text-[10px] font-mono font-bold text-emerald-600 dark:text-emerald-400 shrink-0">
                           <Clock size={11} />
                           {new Date(activeUserShift.checkInTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                           {activeShiftElapsed ? ` (${activeShiftElapsed})` : ''}
                         </span>
                       )}
                     </div>
                     {activeUserShift ? (
                       <button
                         type="button"
                         role="menuitem"
                         onClick={() => endUserShift()}
                         className="w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-2xl bg-amber-50 dark:bg-amber-950/40 text-amber-700 dark:text-amber-300 hover:bg-amber-100 dark:hover:bg-amber-900/50 border border-amber-200/80 dark:border-amber-800/50 font-black text-xs uppercase tracking-wider transition-all cursor-pointer active:scale-[0.99]"
                       >
                         <Square size={14} className="fill-current" />
                         <span>{t('endShiftBtn') || 'End Shift'}</span>
                       </button>
                     ) : (
                       <button
                         type="button"
                         role="menuitem"
                         onClick={() => startUserShift()}
                         className="w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-2xl bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 hover:bg-emerald-100 dark:hover:bg-emerald-900/50 border border-emerald-200/80 dark:border-emerald-800/50 font-black text-xs uppercase tracking-wider transition-all cursor-pointer active:scale-[0.99]"
                       >
                         <Play size={14} className="fill-current" />
                         <span>{t('startShiftBtn') || 'Start Shift'}</span>
                       </button>
                     )}
                   </div>

                   {/* Sign Out Action */}
                   <div className="p-2 border-t border-gray-100 dark:border-slate-700/80 bg-gray-50/70 dark:bg-slate-900/40">
                     <button
                       type="button"
                       role="menuitem"
                       onClick={() => {
                         setIsUserMenuOpen(false);
                         logout();
                       }}
                       className="w-full flex items-center justify-center gap-2.5 px-4 py-2.5 rounded-2xl bg-rose-50 dark:bg-rose-950/40 text-rose-600 dark:text-rose-400 hover:bg-rose-100 dark:hover:bg-rose-900/50 font-black text-xs uppercase tracking-wider transition-all cursor-pointer"
                     >
                       <LogOut size={15} className={isRTL ? 'rotate-180' : ''} />
                       <span>{t('signOut')}</span>
                     </button>
                   </div>
                 </div>
               )}
             </div>
          </div>
        </header>
        <main className={`flex-1 overflow-auto p-4 sm:p-6 lg:p-8 relative scroll-smooth transition-opacity duration-300 ${isPending ? 'opacity-50 pointer-events-none' : 'opacity-100'}`}>
          {renderContent()}
        </main>
      </div>
    </div>
    </>
  );
};

export default function App() { return ( <DataProvider><LayoutContent /></DataProvider> ); }
