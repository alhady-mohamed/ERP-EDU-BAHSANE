import React, { useState, useEffect, useMemo } from 'react';
import {
  GraduationCap,
  Menu,
  X,
  Search,
  Sun,
  Moon,
  Monitor,
  Globe,
  ShieldCheck,
  MapPin,
  Phone,
  Mail,
  Clock,
  ArrowUpRight,
  ChevronRight,
} from 'lucide-react';
import { useData } from '../services/dataService';
import { getUniversityDisplayName } from '../types';
import { LanguageSelector, MobileLanguagePicker } from '../components/LanguageSelector';
import { ThemeDropdown } from '../components/ThemeDropdown';
import { PWAInstallButton } from '../components/PWAInstallButton';
import {
  UniversityPageId,
  UniversityNewsItem,
  getUniversityCopy,
  deduplicateFaculties,
  deduplicateCourses,
} from './website/universityContent';
import { AcademicSeal } from './website/AcademicSeal';
import { UniversityImage } from './website/UniversityImage';
import { StudentLookupModal } from './website/StudentLookupModal';
import { HomePage } from './website/HomePage';
import { AboutPage } from './website/AboutPage';
import { AcademicsPage } from './website/AcademicsPage';
import { AdmissionsPage } from './website/AdmissionsPage';
import { ResearchCampusPage } from './website/ResearchCampusPage';
import { NewsEventsPage } from './website/NewsEventsPage';
import { ContactPage } from './website/ContactPage';

export const Landing = ({
  onLogin,
}: {
  onLogin: () => void;
  onAcademics?: () => void;
}) => {
  const {
    theme,
    setThemeMode,
    students,
    instructors,
    faculties,
    courses,
    exams,
    examResults,
    behaviorRecords,
    universityInfo,
  } = useData();

  const [activePage, setActivePage] = useState<UniversityPageId>('home');
  const [academicsFacultyFilter, setAcademicsFacultyFilter] = useState<string>('all');
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const [isLookupOpen, setIsLookupOpen] = useState(false);
  const [lookupInitialQuery, setLookupInitialQuery] = useState('');
  const [selectedNewsItem, setSelectedNewsItem] = useState<UniversityNewsItem | null>(null);

  const copy = getUniversityCopy(theme.language);
  const isRTL = theme.language === 'ar';
  const universityName = getUniversityDisplayName(universityInfo, theme.language);

  const uniqueFaculties = useMemo(() => deduplicateFaculties(faculties), [faculties]);
  const uniqueCourses = useMemo(() => deduplicateCourses(courses), [courses]);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [activePage]);

  const navigateTo = (page: UniversityPageId, facultyId?: string) => {
    if (page === 'academics') {
      setAcademicsFacultyFilter(facultyId || 'all');
    }
    setActivePage(page);
    setIsMobileMenuOpen(false);
  };

  const openLookup = (initialQuery = '') => {
    setLookupInitialQuery(initialQuery);
    setIsLookupOpen(true);
    setIsMobileMenuOpen(false);
  };

  const navTabs: Array<{ id: UniversityPageId; label: string }> = [
    { id: 'home', label: copy.nav.home },
    { id: 'about', label: copy.nav.about },
    { id: 'academics', label: copy.nav.academics },
    { id: 'admissions', label: copy.nav.admissions },
    { id: 'research', label: copy.nav.research },
    { id: 'news', label: copy.nav.news },
    { id: 'contact', label: copy.nav.contact },
  ];

  return (
    <div
      className={`min-h-screen flex flex-col overflow-x-hidden bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 ${
        isRTL ? 'font-arabic' : 'font-uni-sans'
      }`}
      dir={isRTL ? 'rtl' : 'ltr'}
    >
      {/* Top Bar Contract: Zone 1 (Brand Wordmark) — Zone 2 (Navigation Links) — Zone 3 (Primary CTA) */}
      <header className="sticky top-0 z-50 w-full bg-white/95 dark:bg-slate-950/95 backdrop-blur-md border-b border-slate-200 dark:border-slate-800">
        <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 h-16 sm:h-[72px] flex items-center justify-between gap-2 sm:gap-4 lg:gap-8">
          {/* Zone 1: Single-line University Wordmark */}
          <button
            type="button"
            onClick={() => navigateTo('home')}
            className="flex items-center gap-2 sm:gap-2.5 min-w-0 flex-1 lg:flex-initial lg:shrink-0 cursor-pointer text-start"
          >
            <div
              className="w-8 h-8 sm:w-9 sm:h-9 rounded-lg flex items-center justify-center text-white overflow-hidden shrink-0"
              style={{ backgroundColor: theme.primaryColor }}
            >
              {universityInfo?.logoUrl ? (
                <img
                  src={universityInfo.logoUrl}
                  alt={universityName}
                  className="w-full h-full object-cover"
                />
              ) : (
                <GraduationCap size={18} className="text-white" />
              )}
            </div>
            <span className="font-uni-display font-bold text-sm sm:text-lg tracking-tight text-slate-900 dark:text-white whitespace-nowrap truncate">
              {universityName}
            </span>
          </button>

          {/* Zone 2: Clean Single-Line Navigation Links */}
          <nav
            aria-label={copy.nav.primaryNavLabel}
            className="hidden lg:flex items-center gap-4 xl:gap-6"
          >
            {navTabs.map((tab) => {
              const isActive = activePage === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => navigateTo(tab.id)}
                  className={`py-1.5 text-[13px] xl:text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer border-b-2 ${
                    isActive
                      ? 'text-slate-950 dark:text-white font-semibold'
                      : 'border-transparent text-slate-600 dark:text-slate-300 hover:text-slate-950 dark:hover:text-white'
                  }`}
                  style={isActive ? { borderColor: theme.primaryColor } : undefined}
                >
                  {tab.label}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: Language & Theme Controls + Primary CTA + Mobile Drawer Trigger */}
          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            <div className="hidden lg:flex items-center gap-1.5">
              <LanguageSelector />
              <ThemeDropdown />
            </div>

            <span
              className="hidden lg:block h-5 w-px bg-slate-200 dark:bg-slate-800 mx-0.5 shrink-0"
              aria-hidden="true"
            />

            <button
              type="button"
              onClick={onLogin}
              className="h-9 px-2.5 sm:px-4 rounded-xl text-white text-[11px] sm:text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer shadow-xs hover:opacity-95 active:scale-[0.98] transition-all inline-flex items-center justify-center gap-1.5"
              style={{ backgroundColor: theme.primaryColor }}
            >
              <ShieldCheck size={14} className="shrink-0" />
              <span>{copy.nav.portalSignIn}</span>
            </button>

            <button
              type="button"
              onClick={() => setIsMobileMenuOpen((prev) => !prev)}
              aria-label={copy.nav.menu}
              aria-expanded={isMobileMenuOpen}
              className="lg:hidden h-9 w-9 rounded-xl border border-slate-200/80 dark:border-slate-700/80 bg-white/90 dark:bg-slate-800/90 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 inline-flex items-center justify-center transition-colors cursor-pointer shrink-0"
            >
              {isMobileMenuOpen ? <X size={18} /> : <Menu size={18} />}
            </button>
          </div>
        </div>

        {/* Mobile Drawer */}
        {isMobileMenuOpen && (
          <div className="lg:hidden border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 px-4 py-4 pb-6 space-y-4 max-h-[calc(100dvh-4rem)] overflow-y-auto">
            <nav className="flex flex-col space-y-1">
              {navTabs.map((tab) => {
                const isActive = activePage === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => navigateTo(tab.id)}
                    className={`w-full text-start px-3.5 py-2.5 rounded-lg text-sm font-semibold transition-colors cursor-pointer ${
                      isActive
                        ? 'bg-slate-100 dark:bg-slate-900 text-slate-950 dark:text-white'
                        : 'text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-900/60'
                    }`}
                    style={isActive ? { color: theme.primaryColor } : undefined}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </nav>

            <div className="pt-3 border-t border-slate-200 dark:border-slate-800 flex items-center justify-between gap-3">
              <button
                type="button"
                onClick={() => openLookup('')}
                className="flex-1 py-2.5 px-3 rounded-lg border border-slate-200 dark:border-slate-800 text-xs font-semibold text-slate-800 dark:text-slate-200 flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <Search size={14} style={{ color: theme.primaryColor }} />
                <span>{copy.nav.verifyId}</span>
              </button>
              <PWAInstallButton lang={theme.language} />
            </div>

            <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-2">
              <div className="flex items-center gap-2 text-xs font-semibold text-slate-600 dark:text-slate-300">
                <Globe size={14} style={{ color: theme.primaryColor }} />
                <span>{copy.nav.language}</span>
              </div>
              <MobileLanguagePicker />
            </div>

            <div className="flex items-center justify-between px-1">
              <span className="text-xs font-semibold text-slate-600 dark:text-slate-300">
                {copy.nav.appearance}
              </span>
              <div className="flex items-center gap-1 p-1 rounded-lg bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
                <button
                  type="button"
                  onClick={() => setThemeMode('light')}
                  aria-label={copy.nav.light}
                  className={`p-1.5 rounded-md cursor-pointer ${
                    theme.mode === 'light'
                      ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-2xs'
                      : 'text-slate-500'
                  }`}
                >
                  <Sun size={14} />
                </button>
                <button
                  type="button"
                  onClick={() => setThemeMode('dark')}
                  aria-label={copy.nav.dark}
                  className={`p-1.5 rounded-md cursor-pointer ${
                    theme.mode === 'dark'
                      ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-2xs'
                      : 'text-slate-500'
                  }`}
                >
                  <Moon size={14} />
                </button>
                <button
                  type="button"
                  onClick={() => setThemeMode('system')}
                  aria-label={copy.nav.system}
                  className={`p-1.5 rounded-md cursor-pointer ${
                    theme.mode === 'system'
                      ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-2xs'
                      : 'text-slate-500'
                  }`}
                >
                  <Monitor size={14} />
                </button>
              </div>
            </div>
          </div>
        )}
      </header>

      {/* Main Content Pages */}
      <main className="flex-1">

        {activePage === 'home' && (
          <HomePage
            copy={copy}
            primaryColor={theme.primaryColor}
            isRTL={isRTL}
            faculties={uniqueFaculties}
            students={students}
            instructors={instructors}
            onNavigate={navigateTo}
            onOpenLookup={openLookup}
            onLogin={onLogin}
            onOpenNewsItem={setSelectedNewsItem}
          />
        )}

        {activePage === 'about' && (
          <AboutPage
            copy={copy.about}
            primaryColor={theme.primaryColor}
            isRTL={isRTL}
            faculties={uniqueFaculties}
            onNavigate={navigateTo}
          />
        )}

        {activePage === 'academics' && (
          <AcademicsPage
            copy={copy.academics}
            primaryColor={theme.primaryColor}
            isRTL={isRTL}
            faculties={uniqueFaculties}
            courses={uniqueCourses}
            initialFacultyId={academicsFacultyFilter}
            onNavigate={navigateTo}
          />
        )}

        {activePage === 'admissions' && (
          <AdmissionsPage
            copy={copy.admissions}
            primaryColor={theme.primaryColor}
            faculties={uniqueFaculties}
            onOpenLookup={openLookup}
          />
        )}

        {activePage === 'research' && (
          <ResearchCampusPage copy={copy.research} primaryColor={theme.primaryColor} />
        )}

        {activePage === 'news' && (
          <NewsEventsPage
            copy={copy.news}
            primaryColor={theme.primaryColor}
            isRTL={isRTL}
            onOpenNewsItem={setSelectedNewsItem}
          />
        )}

        {activePage === 'contact' && (
          <ContactPage
            copy={copy.contact}
            primaryColor={theme.primaryColor}
            universityInfo={universityInfo}
          />
        )}
      </main>

      {/* University Footer */}
      <footer className="relative bg-slate-950 text-slate-300 border-t border-slate-800/80 text-start">
        {/* Top Institutional Accent Bar */}
        <div
          className="h-1 w-full"
          style={{ backgroundColor: theme.primaryColor }}
          aria-hidden="true"
        />

        {/* Subtle Top Radial Glow */}
        <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
          <div
            className="absolute inset-x-0 top-0 h-64 opacity-15"
            style={{
              background: `radial-gradient(60% 100% at 50% 0%, ${theme.primaryColor}, transparent)`,
            }}
          />
        </div>

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-12 pb-8">
          {/* Top Institutional Strip: Crest + Name + Primary Quick Actions */}
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 pb-10 border-b border-slate-800/80">
            <div className="flex items-center gap-4">
              <div className="w-14 h-14 rounded-2xl bg-slate-900 border border-slate-800 flex items-center justify-center p-2 shrink-0 shadow-inner">
                <AcademicSeal
                  size={40}
                  primaryColor={theme.primaryColor}
                  className="text-slate-100"
                />
              </div>
              <div className="min-w-0">
                <span className="font-uni-display font-bold text-xl sm:text-2xl text-white block leading-tight tracking-tight">
                  {universityName}
                </span>
                <span className="mt-1 inline-flex items-center gap-2 text-xs text-slate-400">
                  <span
                    className="w-1.5 h-1.5 rounded-full shrink-0"
                    style={{ backgroundColor: theme.primaryColor }}
                    aria-hidden="true"
                  />
                  <span>{copy.footer.charterNote}</span>
                </span>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center gap-2.5 sm:gap-3 w-full lg:w-auto shrink-0">
              <button
                type="button"
                onClick={() => openLookup('')}
                className="h-10 px-4 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-700/80 text-slate-200 text-xs font-semibold inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
              >
                <Search size={14} style={{ color: theme.primaryColor }} />
                <span>{copy.footer.verifyRecord}</span>
              </button>
              <button
                type="button"
                onClick={() => navigateTo('admissions')}
                className="h-10 px-5 rounded-xl text-white text-xs font-semibold inline-flex items-center justify-center gap-2 shadow-sm hover:opacity-95 transition-opacity cursor-pointer"
                style={{ backgroundColor: theme.primaryColor }}
              >
                <span>{copy.hero.primaryCta}</span>
                <ArrowUpRight size={14} className="rtl:-scale-x-100" />
              </button>
            </div>
          </div>

          {/* Main 12-Column Directory */}
          <div className="grid grid-cols-2 lg:grid-cols-12 gap-x-6 gap-y-9 sm:gap-10 py-10 sm:py-12 border-b border-slate-800/80">
            {/* Mission & Campus Hours */}
            <div className="col-span-2 lg:col-span-4 space-y-5">
              <p className="text-sm text-slate-400 leading-relaxed max-w-sm">
                {copy.footer.tagline}
              </p>

              <div className="inline-flex items-start gap-3 px-4 py-3 rounded-xl bg-slate-900/75 border border-slate-800/90 max-w-sm">
                <Clock
                  size={16}
                  className="mt-0.5 shrink-0"
                  style={{ color: theme.primaryColor }}
                />
                <div className="text-xs leading-relaxed">
                  <span className="block font-semibold text-slate-200">
                    {copy.contact.hoursLabel}
                  </span>
                  <span className="text-slate-400">{copy.contact.hoursValue}</span>
                </div>
              </div>
            </div>

            {/* Explore Links */}
            <div className="col-span-1 lg:col-span-2">
              <h4 className="text-xs font-bold uppercase tracking-wider text-white">
                {copy.footer.explore}
              </h4>
              <div
                className="w-7 h-0.5 rounded-full mt-2 mb-5"
                style={{ backgroundColor: theme.primaryColor }}
                aria-hidden="true"
              />
              <ul className="space-y-3 text-sm text-slate-400">
                {(
                  [
                    { page: 'home', label: copy.nav.home },
                    { page: 'about', label: copy.nav.about },
                    { page: 'academics', label: copy.nav.academics },
                    { page: 'research', label: copy.nav.research },
                  ] as Array<{ page: UniversityPageId; label: string }>
                ).map((item) => (
                  <li key={item.page}>
                    <button
                      type="button"
                      onClick={() => navigateTo(item.page)}
                      className="group inline-flex items-center gap-1.5 text-slate-400 hover:text-white transition-colors cursor-pointer"
                    >
                      <ChevronRight
                        size={13}
                        className="text-slate-600 group-hover:text-white group-hover:translate-x-0.5 rtl:rotate-180 rtl:group-hover:-translate-x-0.5 transition-all"
                      />
                      <span>{item.label}</span>
                    </button>
                  </li>
                ))}
              </ul>
            </div>

            {/* Resources & Portals */}
            <div className="col-span-1 lg:col-span-3">
              <h4 className="text-xs font-bold uppercase tracking-wider text-white">
                {copy.footer.resources}
              </h4>
              <div
                className="w-7 h-0.5 rounded-full mt-2 mb-5"
                style={{ backgroundColor: theme.primaryColor }}
                aria-hidden="true"
              />
              <ul className="space-y-3 text-sm text-slate-400">
                <li>
                  <button
                    type="button"
                    onClick={() => navigateTo('admissions')}
                    className="group inline-flex items-center gap-1.5 text-slate-400 hover:text-white transition-colors cursor-pointer"
                  >
                    <ChevronRight
                      size={13}
                      className="text-slate-600 group-hover:text-white group-hover:translate-x-0.5 rtl:rotate-180 rtl:group-hover:-translate-x-0.5 transition-all"
                    />
                    <span>{copy.nav.admissions}</span>
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => navigateTo('news')}
                    className="group inline-flex items-center gap-1.5 text-slate-400 hover:text-white transition-colors cursor-pointer"
                  >
                    <ChevronRight
                      size={13}
                      className="text-slate-600 group-hover:text-white group-hover:translate-x-0.5 rtl:rotate-180 rtl:group-hover:-translate-x-0.5 transition-all"
                    />
                    <span>{copy.nav.news}</span>
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => openLookup('')}
                    className="group inline-flex items-center gap-2 text-slate-400 hover:text-white transition-colors cursor-pointer"
                  >
                    <Search size={13} className="text-slate-500 group-hover:text-white transition-colors" />
                    <span>{copy.footer.verifyRecord}</span>
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={onLogin}
                    className="group inline-flex items-center gap-2 text-slate-400 hover:text-white transition-colors cursor-pointer"
                  >
                    <ShieldCheck size={13} className="text-slate-500 group-hover:text-white transition-colors" />
                    <span>{copy.footer.portalLogin}</span>
                  </button>
                </li>
              </ul>
            </div>

            {/* Connect & Campus Contact */}
            <div className="col-span-2 lg:col-span-3">
              <h4 className="text-xs font-bold uppercase tracking-wider text-white">
                {copy.footer.connect}
              </h4>
              <div
                className="w-7 h-0.5 rounded-full mt-2 mb-5"
                style={{ backgroundColor: theme.primaryColor }}
                aria-hidden="true"
              />
              <ul className="space-y-3.5 text-sm text-slate-400">
                <li className="flex items-start gap-2.5">
                  <MapPin size={15} className="text-slate-500 mt-0.5 shrink-0" />
                  <span className="leading-snug">
                    {universityInfo?.address || copy.contact.defaultAddress}
                  </span>
                </li>
                <li className="flex items-center gap-2.5">
                  <Phone size={15} className="text-slate-500 shrink-0" />
                  <a
                    href={`tel:${(universityInfo?.phone || '+252610000000').replace(/\s+/g, '')}`}
                    dir="ltr"
                    className="font-mono text-xs text-slate-300 hover:text-white transition-colors"
                  >
                    {universityInfo?.phone || '+252 61 000 0000'}
                  </a>
                </li>
                <li className="flex items-center gap-2.5">
                  <Mail size={15} className="text-slate-500 shrink-0" />
                  <a
                    href={`mailto:${universityInfo?.email || 'admissions@university.edu'}`}
                    dir="ltr"
                    className="font-mono text-xs text-slate-300 hover:text-white transition-colors truncate"
                  >
                    {universityInfo?.email || 'admissions@university.edu'}
                  </a>
                </li>
                <li className="pt-1">
                  <button
                    type="button"
                    onClick={() => navigateTo('contact')}
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-white hover:underline cursor-pointer"
                  >
                    <span>{copy.nav.contact}</span>
                    <ArrowUpRight size={13} className="rtl:-scale-x-100" style={{ color: theme.primaryColor }} />
                  </button>
                </li>
              </ul>
            </div>
          </div>

          {/* Bottom Legal & Preferences Bar */}
          <div className="pt-7 flex flex-col md:flex-row items-center justify-between gap-5">
            <div className="flex flex-col sm:flex-row items-center gap-2 sm:gap-3 text-xs text-slate-500 text-center sm:text-start">
              <p>
                © {new Date().getFullYear()} {universityName}. {copy.footer.rights}
              </p>
              <span className="hidden sm:inline text-slate-700" aria-hidden="true">·</span>
              <p className="text-slate-400">{copy.footer.charterNote}</p>
            </div>

            <div className="flex flex-wrap items-center justify-center gap-2">
              <LanguageSelector />
              <ThemeDropdown />
              <PWAInstallButton lang={theme.language} />
            </div>
          </div>
        </div>
      </footer>

      {/* Shared Student Credential Lookup Modal */}
      <StudentLookupModal
        isOpen={isLookupOpen}
        initialQuery={lookupInitialQuery}
        onClose={() => setIsLookupOpen(false)}
        students={students}
        exams={exams}
        examResults={examResults}
        behaviorRecords={behaviorRecords}
        copy={copy.lookup}
        universityName={universityName}
        primaryColor={theme.primaryColor}
        isRTL={isRTL}
      />

      {/* News & Event Reader Modal */}
      {selectedNewsItem && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          dir={isRTL ? 'rtl' : 'ltr'}
        >
          <div
            className="absolute inset-0 bg-slate-950/65 backdrop-blur-sm"
            onClick={() => setSelectedNewsItem(null)}
          />
          <div className="relative z-10 w-full max-w-2xl max-h-[90vh] bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-2xl flex flex-col overflow-hidden text-start">
            <div className="relative">
              <UniversityImage
                src={selectedNewsItem.image}
                alt={selectedNewsItem.imageAlt}
                aspectClassName="aspect-[16/9]"
                fallbackTitle={selectedNewsItem.title}
              />
              <button
                type="button"
                onClick={() => setSelectedNewsItem(null)}
                aria-label={copy.news.closeModal}
                className="absolute top-3 end-3 p-2 rounded-lg bg-slate-950/75 text-white hover:bg-slate-950 cursor-pointer"
              >
                <X size={18} />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-6 sm:p-8 space-y-4">
              <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                <span className="font-semibold" style={{ color: theme.primaryColor }}>
                  {selectedNewsItem.categoryLabel}
                </span>
                <span aria-hidden="true">·</span>
                <span>{selectedNewsItem.date}</span>
                <span aria-hidden="true">·</span>
                <span>{selectedNewsItem.office}</span>
              </div>

              <h2 className="font-uni-display text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white leading-snug">
                {selectedNewsItem.title}
              </h2>

              <div className="space-y-3 text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed pt-2">
                {selectedNewsItem.body.map((p, idx) => (
                  <p key={idx}>{p}</p>
                ))}
              </div>
            </div>

            <div className="p-4 sm:p-5 border-t border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/60 flex justify-end">
              <button
                type="button"
                onClick={() => setSelectedNewsItem(null)}
                className="px-5 py-2 rounded-xl text-white text-xs font-semibold cursor-pointer"
                style={{ backgroundColor: theme.primaryColor }}
              >
                {copy.news.closeModal}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
