
import React, { useState, useMemo, useEffect, useTransition } from 'react';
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
  Bell,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Search,
  Briefcase,
  Wallet,
  Award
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
import { OfflineStatusBanner } from './components/OfflineStatusBanner';
import { PWAInstallButton } from './components/PWAInstallButton';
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
    universityInfo, addNotification, logAction 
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

  // Group items for display if expanded and no search
  const groupedItems = useMemo(() => {
    if (sidebarSearch || isSidebarCollapsed) return { 'All': visibleNavItems };
    return visibleNavItems.reduce((acc, item) => {
      const cat = item.category;
      if (!acc[cat]) acc[cat] = [];
      acc[cat].push(item);
      return acc;
    }, {} as Record<string, typeof navItems>);
  }, [visibleNavItems, sidebarSearch, isSidebarCollapsed]);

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
      <OfflineStatusBanner lang={theme.language} />
      {showSplash && <SplashScreen onComplete={() => setShowSplash(false)} />}
      <div className="flex h-screen bg-gray-50 dark:bg-slate-900 overflow-hidden animate-in fade-in duration-500" dir={isRTL ? 'rtl' : 'ltr'}>
        {isMobileMenuOpen && <div className="fixed inset-0 z-40 bg-black/50 lg:hidden" onClick={() => setIsMobileMenuOpen(false)} />}
      
      {/* Sidebar */}
      <aside 
        className={`
          fixed lg:static inset-y-0 ${isRTL ? 'right-0 border-l' : 'left-0 border-r'} z-50 
          bg-white dark:bg-slate-800 border-gray-200 dark:border-slate-700 
          transform transition-all duration-300 ease-in-out flex flex-col 
          ${isMobileMenuOpen ? 'translate-x-0 w-80' : isRTL ? 'lg:translate-x-0 translate-x-full' : 'lg:translate-x-0 -translate-x-full'}
          ${isSidebarCollapsed && !isMobileMenuOpen ? 'lg:w-28' : 'lg:w-80'}
        `}
      >
        {/* Sidebar Header */}
        <div className={`flex items-center h-24 border-b border-gray-100 dark:border-slate-700 shrink-0 relative ${isSidebarCollapsed && !isMobileMenuOpen ? 'justify-center px-0' : 'justify-between px-8'}`}>
          <div className="flex items-center gap-4 overflow-hidden">
            <div className="w-12 h-12 shrink-0 rounded-2xl bg-gradient-to-br from-[var(--color-primary)] to-indigo-600 flex items-center justify-center text-white font-black text-2xl shadow-lg shadow-indigo-500/20 overflow-hidden">
              {universityInfo?.logoUrl ? (
                <img src={universityInfo.logoUrl} alt="Logo" className="w-full h-full object-cover" />
              ) : (
                <GraduationCap size={26} className="text-white" />
              )}
            </div>
            <div className={`flex flex-col transition-opacity duration-200 ${isSidebarCollapsed && !isMobileMenuOpen ? 'opacity-0 w-0 hidden' : 'opacity-100'}`}>
              <span className="text-lg font-black tracking-tighter text-gray-900 dark:text-white leading-none truncate max-w-[150px]" title={getUniversityDisplayName(universityInfo, theme.language)}>
                {getUniversityDisplayName(universityInfo, theme.language)}
              </span>
              <span className="text-[10px] font-black uppercase tracking-[0.2em] text-gray-400 mt-1.5 truncate max-w-[150px]" title={universityInfo?.email}>
                {universityInfo?.email || t('enterprise')}
              </span>
            </div>
          </div>
          
          <button onClick={() => setIsMobileMenuOpen(false)} className="lg:hidden p-1 text-gray-400 hover:text-gray-600 transition-colors"><X size={20} /></button>
          
          {/* Desktop Collapse Toggle */}
          <button 
            onClick={() => setIsSidebarCollapsed(!isSidebarCollapsed)} 
            className={`hidden lg:flex absolute ${isRTL ? '-left-3 rotate-180' : '-right-3'} top-1/2 -translate-y-1/2 w-6 h-6 bg-white dark:bg-slate-700 border border-gray-200 dark:border-slate-600 rounded-full items-center justify-center text-gray-500 dark:text-gray-300 hover:text-[var(--color-primary)] hover:border-[var(--color-primary)] shadow-sm transition-all z-50`}
          >
            {isSidebarCollapsed ? <ChevronRight size={12} /> : <ChevronLeft size={12} />}
          </button>
        </div>
        
        {/* Quick Search (Expanded Only) */}
        {!isSidebarCollapsed && !isMobileMenuOpen && (
          <div className="px-6 pt-8 pb-4">
            <div className="relative group">
              <Search className={`absolute ${isRTL ? 'right-4' : 'left-4'} top-1/2 -translate-y-1/2 text-gray-400 group-focus-within:text-[var(--color-primary)] transition-colors`} size={16} />
              <input 
                type="text" 
                placeholder={t('findModule')}
                className={`w-full ${isRTL ? 'pr-11 pl-4' : 'pl-11 pr-4'} py-3 bg-gray-50 dark:bg-slate-900 rounded-2xl border border-gray-100 dark:border-slate-700 text-sm font-bold outline-none focus:ring-2 focus:ring-[var(--color-primary)]/10 transition-all`}
                value={sidebarSearch}
                onChange={e => setSidebarSearch(e.target.value)}
              />
            </div>
          </div>
        )}

        {/* Nav Items */}
        <div className="flex-1 overflow-y-auto custom-scrollbar py-6 px-4 space-y-8">
           {Object.entries(groupedItems).map(([category, items]) => (items as typeof navItems).length > 0 && (
             <div key={category}>
               {!isSidebarCollapsed && !sidebarSearch && (
                 <p className="px-5 mb-3 text-[10px] font-black text-gray-400 uppercase tracking-widest opacity-60">{category}</p>
               )}
               <nav className="space-y-2">
                 {(items as typeof navItems).map((item) => {
                   const Icon = item.icon;
                   const isActive = displayedView === item.id;
                   const collapsed = isSidebarCollapsed && !isMobileMenuOpen;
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
                         w-full flex items-center transition-all group relative
                         ${collapsed 
                           ? 'justify-center p-4 rounded-2xl' 
                           : 'justify-between px-5 py-4 rounded-2xl'
                         }
                         ${isActive 
                           ? 'bg-[var(--color-primary)] text-white shadow-xl shadow-[var(--color-primary)]/20' 
                           : 'text-gray-500 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-slate-700/50 hover:text-gray-900 dark:hover:text-white'
                         }
                       `}
                     >
                       <div className={`flex items-center ${collapsed ? 'justify-center' : 'space-x-4'}`}>
                         <Icon 
                            size={collapsed ? 26 : 22} 
                            strokeWidth={isActive ? 2.5 : 2} 
                            className={`transition-transform duration-300 ${isActive && !collapsed ? 'scale-110' : 'group-hover:scale-110'}`} 
                         />
                         {!collapsed && (
                           <span className={`font-bold text-sm tracking-wide transition-all ${isActive ? 'opacity-100' : 'opacity-80 group-hover:opacity-100'}`}>
                             {item.label}
                           </span>
                         )}
                       </div>
                       
                       {!collapsed && isActive && (
                          <div className="w-2 h-2 rounded-full bg-white/40 animate-pulse"></div>
                       )}
                       
                       {/* Collapsed Active Indicator */}
                       {collapsed && isActive && (
                          <div className={`absolute ${isRTL ? 'right-0 rounded-l-full' : 'left-0 rounded-r-full'} top-1/2 -translate-y-1/2 w-1.5 h-10 bg-[var(--color-primary)]`}></div>
                       )}
                     </button>
                   );
                 })}
               </nav>
             </div>
           ))}
        </div>

        {/* Footer Sidebar (Logout Only) */}
        <div className="mt-auto p-6 border-t border-gray-100 dark:border-slate-700 shrink-0">
            <button 
                onClick={() => logout()} 
                className={`flex items-center gap-3 w-full p-4 rounded-2xl transition-all group ${
                    isSidebarCollapsed && !isMobileMenuOpen 
                    ? 'justify-center text-gray-400 hover:bg-rose-50 dark:hover:bg-rose-900/20 hover:text-rose-500' 
                    : 'justify-start bg-rose-50 dark:bg-rose-900/10 text-rose-600 dark:text-rose-400 hover:bg-rose-100 dark:hover:bg-rose-900/30'
                }`}
                title={t('signOut')}
            >
                <LogOut size={isSidebarCollapsed && !isMobileMenuOpen ? 24 : 22} className={isRTL ? 'rotate-180' : ''} />
                {(!isSidebarCollapsed || isMobileMenuOpen) && (
                    <span className="font-black text-sm uppercase tracking-wider">{t('signOut')}</span>
                )}
            </button>
        </div>
      </aside>
      
      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden bg-gray-50/50 dark:bg-slate-900/50 relative transition-all duration-300">
        <header className="h-20 sm:h-24 bg-white/80 dark:bg-slate-800/80 backdrop-blur-md border-b border-gray-200 dark:border-slate-700 flex items-center justify-between px-4 sm:px-8 shrink-0 sticky top-0 z-30">
          <div className="flex items-center gap-3 sm:gap-6">
            <button onClick={() => setIsMobileMenuOpen(true)} className="lg:hidden p-2 rounded-xl bg-gray-50 text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-slate-700"><Menu size={24} /></button>
            <div className="flex flex-col">
               <div className="flex items-center gap-2 sm:gap-3">
                 <h2 className="text-xl sm:text-2xl font-black text-gray-900 dark:text-white uppercase tracking-tighter leading-none">
                   {/* Fallback translation logic for dynamic page names */}
                   {displayedView === 'academics' ? t('academics') : displayedView === 'hr' ? t('hr') : t(displayedView) || displayedView.replace('-', ' ')}
                 </h2>
                 <span className="hidden sm:inline-flex px-2.5 py-1 rounded-lg bg-gray-100 dark:bg-slate-700 text-[10px] font-black uppercase text-gray-500 tracking-wider">v2.5.0</span>
               </div>
               <p className="hidden sm:block text-[10px] font-black text-indigo-600 uppercase tracking-[0.2em] mt-1.5 opacity-80">
                 {t('securedSession')} • {userProfile.role}
               </p>
            </div>
          </div>
          <div className="flex items-center space-x-3 sm:space-x-6">
             <PWAInstallButton lang={theme.language} />
             <button onClick={() => {
                 setActiveTab('notifications');
                 startTransition(() => {
                     setCurrentView('notifications');
                     setActiveTab(null);
                 });
             }} className="relative p-3 text-gray-500 hover:bg-gray-100 dark:hover:bg-slate-700 rounded-2xl transition-all group" title={t('systemAlerts')}>
                <Bell size={24} className="group-hover:rotate-12 transition-transform" />
                {unreadNotifications > 0 && <div className="absolute top-2.5 right-2.5 w-3 h-3 bg-rose-500 rounded-full border-2 border-white dark:border-slate-800 animate-pulse"></div>}
             </button>
             <div className="h-10 w-px bg-gray-200 dark:border-slate-700 mx-1"></div>
             <div onClick={() => {
                 setActiveTab('settings');
                 startTransition(() => {
                     setCurrentView('settings');
                     setActiveTab(null);
                 });
             }} className="flex items-center gap-4 pl-2 pr-2 sm:pr-4 py-2 rounded-2xl hover:bg-gray-50 dark:hover:bg-slate-700/50 transition-all cursor-pointer group" title={t('identitySettings')}>
                <div className={`text-${isRTL ? 'left' : 'right'} hidden md:block`}>
                   <p className="text-sm font-black text-gray-900 dark:text-white leading-tight">{userProfile.name}</p>
                   <p className="text-[10px] text-gray-500 dark:text-gray-400 font-black uppercase tracking-[0.2em] mt-1">{t('active')}</p>
                </div>
                <div className="relative shrink-0">
                  <div className="w-11 h-11 rounded-2xl bg-gray-100 dark:bg-slate-700 overflow-hidden border-2 border-[var(--color-primary)] group-hover:ring-4 group-hover:ring-[var(--color-primary)]/10 transition-all shadow-sm">
                     <img 
                       src={(userProfile.avatarUrl && !userProfile.avatarUrl.includes('picsum.photos')) ? userProfile.avatarUrl : getInitialsAvatar(userProfile.name)} 
                       alt={userProfile.name} 
                       className="w-full h-full object-cover" 
                     />
                  </div>
                </div>
                <ChevronDown size={18} className="text-gray-400 group-hover:text-gray-600 transition-colors hidden sm:block" />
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
