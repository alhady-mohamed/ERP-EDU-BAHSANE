import React, { useState, useEffect, useMemo } from 'react';
import { GraduationCap, Menu, X, Search, Sun, Moon, Monitor, Globe, ShieldCheck } from 'lucide-react';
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
      className={`min-h-screen flex flex-col bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 ${
        isRTL ? 'font-arabic' : 'font-uni-sans'
      }`}
      dir={isRTL ? 'rtl' : 'ltr'}
    >
      {/* Top Bar Contract: Zone 1 (Brand Wordmark) — Zone 2 (Navigation Links) — Zone 3 (Primary CTA) */}
      <header className="sticky top-0 z-50 w-full bg-white/95 dark:bg-slate-950/95 backdrop-blur-md border-b border-slate-200 dark:border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 sm:h-[72px] flex items-center justify-between gap-4 lg:gap-8">
          {/* Zone 1: Single-line University Wordmark */}
          <button
            type="button"
            onClick={() => navigateTo('home')}
            className="flex items-center gap-2.5 min-w-0 shrink-0 cursor-pointer text-start"
          >
            <div
              className="w-9 h-9 rounded-lg flex items-center justify-center text-white overflow-hidden shrink-0"
              style={{ backgroundColor: theme.primaryColor }}
            >
              {universityInfo?.logoUrl ? (
                <img
                  src={universityInfo.logoUrl}
                  alt={universityName}
                  className="w-full h-full object-cover"
                />
              ) : (
                <GraduationCap size={20} className="text-white" />
              )}
            </div>
            <span className="font-uni-display font-bold text-base sm:text-lg tracking-tight text-slate-900 dark:text-white whitespace-nowrap truncate max-w-[180px] sm:max-w-[230px]">
              {universityName}
            </span>
          </button>

          {/* Zone 2: Clean Single-Line Navigation Links */}
          <nav
            aria-label="Primary university navigation"
            className="hidden lg:flex items-center gap-5 xl:gap-7"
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

          {/* Zone 3: 1 Primary CTA + Mobile Drawer Trigger */}
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={onLogin}
              className="h-9 sm:h-10 px-4 sm:px-5 rounded-lg text-white text-xs sm:text-sm font-semibold whitespace-nowrap shrink-0 cursor-pointer hover:opacity-95 transition-opacity inline-flex items-center gap-1.5"
              style={{ backgroundColor: theme.primaryColor }}
            >
              <ShieldCheck size={15} className="shrink-0" />
              <span>{copy.nav.portalSignIn}</span>
            </button>

            <button
              type="button"
              onClick={() => setIsMobileMenuOpen((prev) => !prev)}
              aria-label={copy.nav.menu}
              aria-expanded={isMobileMenuOpen}
              className="lg:hidden p-2 rounded-lg text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
            >
              {isMobileMenuOpen ? <X size={20} /> : <Menu size={20} />}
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
        {/* Compact Above-the-Fold Academic Utility Bar (Desktop Quick Access) */}
        <div className="hidden lg:block bg-slate-50 dark:bg-slate-900/70 border-b border-slate-200 dark:border-slate-800/80">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-10 flex items-center justify-between text-xs text-slate-600 dark:text-slate-400">
            <div className="flex items-center gap-2 min-w-0">
              <GraduationCap size={14} style={{ color: theme.primaryColor }} className="shrink-0" />
              <span className="truncate font-medium">{copy.hero.kicker}</span>
            </div>
            <div className="flex items-center gap-3 shrink-0">
              <button
                type="button"
                onClick={() => openLookup('')}
                className="inline-flex items-center gap-1.5 font-semibold text-slate-700 dark:text-slate-200 hover:underline cursor-pointer"
              >
                <Search size={13} style={{ color: theme.primaryColor }} />
                <span>{copy.nav.verifyId}</span>
              </button>
              <span className="h-3.5 w-px bg-slate-300 dark:bg-slate-700" aria-hidden="true" />
              <LanguageSelector />
              <ThemeDropdown />
            </div>
          </div>
        </div>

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
      <footer className="bg-slate-950 text-slate-300 pt-14 pb-10 border-t border-slate-900 text-start">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-10 pb-12 border-b border-slate-800/80">
            <div className="md:col-span-5 space-y-4">
              <div className="flex items-center gap-3.5">
                <AcademicSeal
                  size={44}
                  primaryColor={theme.primaryColor}
                  className="text-slate-200 shrink-0"
                />
                <div>
                  <span className="font-uni-display font-bold text-lg text-white block leading-tight">
                    {universityName}
                  </span>
                  <span className="text-xs text-slate-400">
                    {copy.footer.charterNote}
                  </span>
                </div>
              </div>

              <p className="text-sm text-slate-400 leading-relaxed max-w-sm">
                {copy.footer.tagline}
              </p>

              {/* Desktop & Quick Language / Theme / PWA Controls */}
              <div className="pt-2 flex flex-wrap items-center gap-2.5">
                <LanguageSelector />
                <ThemeDropdown />
                <PWAInstallButton lang={theme.language} />
              </div>
            </div>

            <div className="md:col-span-2">
              <h4 className="text-xs font-bold uppercase tracking-wider text-white mb-4">
                {copy.footer.explore}
              </h4>
              <ul className="space-y-2.5 text-sm text-slate-400">
                <li>
                  <button
                    type="button"
                    onClick={() => navigateTo('home')}
                    className="hover:text-white transition-colors cursor-pointer"
                  >
                    {copy.nav.home}
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => navigateTo('about')}
                    className="hover:text-white transition-colors cursor-pointer"
                  >
                    {copy.nav.about}
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => navigateTo('academics')}
                    className="hover:text-white transition-colors cursor-pointer"
                  >
                    {copy.nav.academics}
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => navigateTo('research')}
                    className="hover:text-white transition-colors cursor-pointer"
                  >
                    {copy.nav.research}
                  </button>
                </li>
              </ul>
            </div>

            <div className="md:col-span-2">
              <h4 className="text-xs font-bold uppercase tracking-wider text-white mb-4">
                {copy.footer.resources}
              </h4>
              <ul className="space-y-2.5 text-sm text-slate-400">
                <li>
                  <button
                    type="button"
                    onClick={() => navigateTo('admissions')}
                    className="hover:text-white transition-colors cursor-pointer"
                  >
                    {copy.nav.admissions}
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => navigateTo('news')}
                    className="hover:text-white transition-colors cursor-pointer"
                  >
                    {copy.nav.news}
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => openLookup('')}
                    className="hover:text-white transition-colors cursor-pointer"
                  >
                    {copy.footer.verifyRecord}
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={onLogin}
                    className="hover:text-white transition-colors cursor-pointer"
                  >
                    {copy.footer.portalLogin}
                  </button>
                </li>
              </ul>
            </div>

            <div className="md:col-span-3">
              <h4 className="text-xs font-bold uppercase tracking-wider text-white mb-4">
                {copy.footer.connect}
              </h4>
              <ul className="space-y-2.5 text-sm text-slate-400">
                <li>{universityInfo?.address || 'Main University Avenue'}</li>
                <li className="font-mono text-xs">{universityInfo?.phone || '+252 61 000 0000'}</li>
                <li className="font-mono text-xs">{universityInfo?.email || 'admissions@university.edu'}</li>
                <li>
                  <button
                    type="button"
                    onClick={() => navigateTo('contact')}
                    className="text-white font-semibold hover:underline cursor-pointer"
                  >
                    {copy.nav.contact}
                  </button>
                </li>
              </ul>
            </div>
          </div>

          <div className="pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500">
            <p>
              © {new Date().getFullYear()} {universityName}. {copy.footer.rights}
            </p>
            <p>{copy.footer.charterNote}</p>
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
