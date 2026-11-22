import React, { useState, useEffect } from 'react';
import {
  ArrowRight,
  Search,
  CheckCircle2,
  BookOpen,
  GraduationCap,
  Award,
  Compass,
  Newspaper,
  ChevronLeft,
  ChevronRight,
  LayoutGrid,
  Sparkles,
} from 'lucide-react';
import { Faculty, Instructor, Student } from '../../types';
import {
  UniversitySiteCopy,
  UniversityPageId,
  UniversityNewsItem,
} from './universityContent';
import { UniversityImage } from './UniversityImage';
import { AcademicSeal } from './AcademicSeal';
import { SectionHeading } from './SectionHeading';

interface HomePageProps {
  copy: UniversitySiteCopy;
  primaryColor: string;
  isRTL: boolean;
  faculties: Faculty[];
  students: Student[];
  instructors: Instructor[];
  onNavigate: (page: UniversityPageId, facultyId?: string) => void;
  onOpenLookup: (query: string) => void;
  onLogin: () => void;
  onOpenNewsItem: (item: UniversityNewsItem) => void;
}

export const HomePage: React.FC<HomePageProps> = ({
  copy,
  primaryColor,
  isRTL,
  faculties,
  students,
  instructors,
  onNavigate,
  onOpenLookup,
  onLogin,
  onOpenNewsItem,
}) => {
  const [quickId, setQuickId] = useState('');
  const [activeSlideIdx, setActiveSlideIdx] = useState(0);
  const [isSlideshowPaused, setIsSlideshowPaused] = useState(false);
  const [selectedFacultyId, setSelectedFacultyId] = useState<string>(
    faculties[0]?.id || ''
  );
  const [showAllFacultiesGrid, setShowAllFacultiesGrid] = useState(false);

  const slides = copy.hero.gallerySlides;
  const activeSlide = slides[activeSlideIdx] || slides[0];

  useEffect(() => {
    if (slides.length <= 1 || isSlideshowPaused) return;
    const timer = window.setInterval(() => {
      setActiveSlideIdx((prev) => (prev + 1) % slides.length);
    }, 5500);
    return () => window.clearInterval(timer);
  }, [slides.length, isSlideshowPaused]);

  useEffect(() => {
    if (faculties.length > 0 && !faculties.some((f) => f.id === selectedFacultyId)) {
      setSelectedFacultyId(faculties[0].id);
    }
  }, [faculties, selectedFacultyId]);

  const activeFaculty =
    faculties.find((f) => f.id === selectedFacultyId) || faculties[0] || null;

  const totalPrograms = faculties.reduce((sum, f) => sum + (f.programs?.length || 0), 0);
  const displayStudentsCount =
    students.length > 0 ? `${students.length.toLocaleString()}+` : '2,400+';
  const displayFacultiesCount = faculties.length > 0 ? String(faculties.length) : '6';
  const displayProgramsCount = totalPrograms > 0 ? `${totalPrograms}+` : '24+';
  const displayInstructorsCount =
    instructors.length > 0 ? `${instructors.length}+` : '140+';

  const handleVerifySubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onOpenLookup(quickId);
  };

  const handlePrevSlide = () => {
    setActiveSlideIdx((prev) => (prev - 1 + slides.length) % slides.length);
  };

  const handleNextSlide = () => {
    setActiveSlideIdx((prev) => (prev + 1) % slides.length);
  };

  return (
    <div>
      {/* Hero Section: Full-Bleed Background Slideshow & Centered Editorial Content */}
      <section
        onMouseEnter={() => setIsSlideshowPaused(true)}
        onMouseLeave={() => setIsSlideshowPaused(false)}
        className="relative overflow-hidden bg-slate-950 text-white border-b border-slate-800"
      >
        {/* Background Slideshow Layers with Smooth Crossfade & Subtle Zoom */}
        <div className="absolute inset-0 pointer-events-none select-none" aria-hidden="true">
          {slides.map((slide, idx) => {
            const isActive = idx === activeSlideIdx;
            return (
              <img
                key={slide.id}
                src={slide.image}
                alt={slide.caption}
                referrerPolicy="no-referrer"
                className={`absolute inset-0 w-full h-full object-cover transition-all duration-[1200ms] ease-in-out ${
                  isActive ? 'opacity-100 scale-100' : 'opacity-0 scale-105'
                }`}
              />
            );
          })}
          {/* Deep Editorial Contrast Scrim */}
          <div className="absolute inset-0 bg-gradient-to-b from-slate-950/80 via-slate-950/65 to-slate-950/95" />
          <div
            className="absolute inset-0 opacity-25 mix-blend-multiply"
            style={{ backgroundColor: primaryColor }}
          />
        </div>

        {/* Centered Hero Content */}
        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-16 pb-12 lg:pt-24 lg:pb-16">
          <div className="max-w-4xl mx-auto flex flex-col items-center text-center">
            <AcademicSeal
              size={58}
              primaryColor={primaryColor}
              className="text-white mb-4 drop-shadow-sm"
            />

            <p className="text-xs sm:text-sm font-semibold uppercase tracking-[0.16em] text-slate-200 mb-4 max-w-2xl">
              {copy.hero.kicker}
            </p>

            <h1
              className="font-uni-display font-bold text-white tracking-tight leading-[1.08] mb-5 max-w-4xl drop-shadow-sm"
              style={{ fontSize: 'clamp(2.35rem, 4.4vw, 3.85rem)', textWrap: 'balance' }}
            >
              {copy.hero.headline}
            </h1>

            <p className="text-base sm:text-lg text-slate-200/95 leading-relaxed mb-9 max-w-2xl">
              {copy.hero.subheadline}
            </p>

            {/* Centered CTA Buttons */}
            <div className="flex flex-wrap items-center justify-center gap-4">
              <button
                type="button"
                onClick={() => onNavigate('admissions')}
                className="px-7 py-3.5 rounded-xl text-white text-sm font-semibold shadow-lg transition-all hover:opacity-95 hover:-translate-y-0.5 cursor-pointer inline-flex items-center gap-2 whitespace-nowrap shrink-0"
                style={{ backgroundColor: primaryColor }}
              >
                <span>{copy.hero.primaryCta}</span>
                <ArrowRight size={16} className={isRTL ? 'rotate-180' : ''} />
              </button>

              <button
                type="button"
                onClick={() => onNavigate('academics')}
                className="px-6 py-3.5 rounded-xl bg-white/10 hover:bg-white/20 backdrop-blur-md border border-white/25 text-sm font-semibold text-white transition-all cursor-pointer inline-flex items-center gap-2 whitespace-nowrap shrink-0"
              >
                <BookOpen size={16} />
                <span>{copy.hero.secondaryCta}</span>
              </button>
            </div>

            {/* Slideshow Interactive Controls & Active Slide Caption */}
            <div className="mt-10 flex flex-col items-center gap-3 w-full max-w-2xl">
              <div className="flex flex-wrap items-center justify-center gap-2">
                <button
                  type="button"
                  onClick={handlePrevSlide}
                  aria-label="Previous campus slide"
                  className="w-8 h-8 rounded-lg bg-white/10 hover:bg-white/20 border border-white/15 text-white flex items-center justify-center cursor-pointer transition-colors"
                >
                  <ChevronLeft size={15} className={isRTL ? 'rotate-180' : ''} />
                </button>

                {slides.map((slide, idx) => {
                  const isActive = idx === activeSlideIdx;
                  return (
                    <button
                      key={slide.id}
                      type="button"
                      onClick={() => setActiveSlideIdx(idx)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                        isActive
                          ? 'bg-white text-slate-950 shadow-sm'
                          : 'bg-white/10 text-slate-200 hover:bg-white/20 border border-white/10'
                      }`}
                    >
                      {slide.shortLabel}
                    </button>
                  );
                })}

                <button
                  type="button"
                  onClick={handleNextSlide}
                  aria-label="Next campus slide"
                  className="w-8 h-8 rounded-lg bg-white/10 hover:bg-white/20 border border-white/15 text-white flex items-center justify-center cursor-pointer transition-colors"
                >
                  <ChevronRight size={15} className={isRTL ? 'rotate-180' : ''} />
                </button>
              </div>

              <p className="text-xs text-slate-300/90 min-h-[1rem] transition-opacity duration-500">
                {activeSlide.caption}
              </p>
            </div>
          </div>
        </div>

        {/* Bottom Glass Institutional Metrics & Credential Verification Bar */}
        <div className="relative z-10 bg-slate-950/75 backdrop-blur-md border-t border-white/15">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-7 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-7 grid grid-cols-2 sm:grid-cols-4 gap-6 text-start">
              <div>
                <p className="text-2xl sm:text-3xl font-bold font-mono tabular-nums text-white">
                  {displayStudentsCount}
                </p>
                <p className="text-xs font-semibold text-slate-100 mt-1">
                  {copy.hero.metrics.scholarsLabel}
                </p>
                <p className="text-xs text-slate-400">
                  {copy.hero.metrics.scholarsSub}
                </p>
              </div>

              <div>
                <p className="text-2xl sm:text-3xl font-bold font-mono tabular-nums text-white">
                  {displayFacultiesCount}
                </p>
                <p className="text-xs font-semibold text-slate-100 mt-1">
                  {copy.hero.metrics.facultiesLabel}
                </p>
                <p className="text-xs text-slate-400">
                  {copy.hero.metrics.facultiesSub}
                </p>
              </div>

              <div>
                <p className="text-2xl sm:text-3xl font-bold font-mono tabular-nums text-white">
                  {displayProgramsCount}
                </p>
                <p className="text-xs font-semibold text-slate-100 mt-1">
                  {copy.hero.metrics.programsLabel}
                </p>
                <p className="text-xs text-slate-400">
                  {copy.hero.metrics.programsSub}
                </p>
              </div>

              <div>
                <p className="text-2xl sm:text-3xl font-bold font-mono tabular-nums text-white">
                  {displayInstructorsCount}
                </p>
                <p className="text-xs font-semibold text-slate-100 mt-1">
                  {copy.hero.metrics.facultyLabel}
                </p>
                <p className="text-xs text-slate-400">
                  {copy.hero.metrics.facultySub}
                </p>
              </div>
            </div>

            {/* Public Student Credential Lookup Bar */}
            <div className="lg:col-span-5 text-start">
              <p className="text-xs font-semibold text-slate-200 mb-2">
                {copy.hero.verifyBarTitle}
              </p>
              <form
                onSubmit={handleVerifySubmit}
                className="flex items-center gap-2 p-1.5 rounded-xl border border-white/20 bg-white/10 focus-within:border-white/50 focus-within:bg-white/15 transition-colors"
              >
                <Search size={16} className="ms-2.5 text-slate-300 shrink-0" />
                <input
                  type="text"
                  value={quickId}
                  onChange={(e) => setQuickId(e.target.value)}
                  placeholder={copy.hero.verifyPlaceholder}
                  className="flex-1 min-w-0 bg-transparent py-2 px-1 text-xs sm:text-sm text-white placeholder:text-slate-300/80 focus:outline-none"
                />
                <button
                  type="submit"
                  className="px-4 py-2 rounded-lg text-white text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer hover:opacity-95 transition-opacity"
                  style={{ backgroundColor: primaryColor }}
                >
                  {copy.hero.verifyButton}
                </button>
              </form>
            </div>
          </div>
        </div>
      </section>

      {/* Section 01: Interactive Academic Faculties Explorer */}
      <section className="py-16 lg:py-24 bg-slate-50 dark:bg-slate-900/60 border-b border-slate-200 dark:border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <SectionHeading
            kicker={copy.homeSections.facultiesKicker}
            title={copy.homeSections.facultiesTitle}
            description={copy.homeSections.facultiesDesc}
            primaryColor={primaryColor}
            icon={<GraduationCap size={14} />}
            action={
              <div className="flex flex-wrap items-center gap-2">
                {faculties.length > 1 && (
                  <button
                    type="button"
                    onClick={() => setShowAllFacultiesGrid((prev) => !prev)}
                    className="px-4 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs sm:text-sm font-semibold text-slate-700 dark:text-slate-200 hover:border-slate-400 transition-colors cursor-pointer inline-flex items-center gap-1.5 whitespace-nowrap shrink-0"
                  >
                    <LayoutGrid size={14} />
                    <span>{copy.homeSections.viewAllFaculties}</span>
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => onNavigate('academics')}
                  className="px-5 py-2.5 rounded-xl text-white text-xs sm:text-sm font-semibold hover:opacity-95 transition-opacity cursor-pointer inline-flex items-center gap-2 whitespace-nowrap shrink-0"
                  style={{ backgroundColor: primaryColor }}
                >
                  <span>{copy.homeSections.exploreCatalog}</span>
                  <ArrowRight size={15} className={isRTL ? 'rotate-180' : ''} />
                </button>
              </div>
            }
          />

          {!showAllFacultiesGrid && activeFaculty ? (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
              {/* Interactive School Selector List */}
              <div className="lg:col-span-5 flex flex-col gap-2.5 text-start">
                {faculties.map((fac) => {
                  const isSelected = fac.id === activeFaculty.id;
                  return (
                    <button
                      key={fac.id}
                      type="button"
                      onClick={() => setSelectedFacultyId(fac.id)}
                      className={`w-full text-start p-4 rounded-xl border transition-all cursor-pointer flex items-center justify-between gap-4 ${
                        isSelected
                          ? 'bg-white dark:bg-slate-900 border-transparent shadow-sm ring-2'
                          : 'bg-white/70 dark:bg-slate-900/60 border-slate-200 dark:border-slate-800 hover:bg-white dark:hover:bg-slate-900'
                      }`}
                      style={
                        isSelected
                          ? ({
                              '--tw-ring-color': primaryColor,
                            } as React.CSSProperties)
                          : undefined
                      }
                    >
                      <div className="min-w-0">
                        <p
                          className="text-xs font-mono font-bold mb-0.5"
                          style={isSelected ? { color: primaryColor } : undefined}
                        >
                          {fac.code}
                        </p>
                        <p className="text-sm sm:text-base font-bold text-slate-900 dark:text-white truncate">
                          {fac.name}
                        </p>
                      </div>
                      <span className="text-xs font-mono tabular-nums text-slate-500 dark:text-slate-400 shrink-0">
                        {(fac.programs || []).length} {copy.homeSections.programsCountSuffix}
                      </span>
                    </button>
                  );
                })}
              </div>

              {/* Active School Inspection Panel */}
              <div className="lg:col-span-7 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6 sm:p-8 flex flex-col justify-between text-start">
                <div>
                  <div className="flex flex-wrap items-center justify-between gap-4 pb-5 mb-5 border-b border-slate-100 dark:border-slate-800">
                    <div>
                      <p
                        className="text-xs font-mono font-bold uppercase tracking-wider mb-1"
                        style={{ color: primaryColor }}
                      >
                        {activeFaculty.code}
                      </p>
                      <h3 className="font-uni-display text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white">
                        {activeFaculty.name}
                      </h3>
                    </div>
                    <AcademicSeal
                      size={44}
                      primaryColor={primaryColor}
                      className="text-slate-700 dark:text-slate-300 shrink-0"
                    />
                  </div>

                  <p className="text-sm text-slate-600 dark:text-slate-300 mb-6">
                    {copy.homeSections.deanPrefix}{' '}
                    <span className="font-semibold text-slate-900 dark:text-white">
                      {activeFaculty.dean || 'Academic Senate'}
                    </span>
                  </p>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-6">
                    {(activeFaculty.programs || []).map((prog, idx) => (
                      <div
                        key={`${prog.name}-${idx}`}
                        className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-950/60 border border-slate-200 dark:border-slate-800 flex items-center justify-between gap-3"
                      >
                        <div className="flex items-center gap-2.5 min-w-0">
                          <BookOpen
                            size={15}
                            style={{ color: primaryColor }}
                            className="shrink-0"
                          />
                          <span className="text-sm font-semibold text-slate-900 dark:text-white truncate">
                            {prog.name}
                          </span>
                        </div>
                        <span className="text-xs font-mono tabular-nums text-slate-500 dark:text-slate-400 shrink-0">
                          {prog.durationYears || 4}y
                        </span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="pt-4 border-t border-slate-100 dark:border-slate-800 flex flex-wrap items-center justify-between gap-3">
                  <span className="text-xs font-mono tabular-nums text-slate-500 dark:text-slate-400">
                    {(activeFaculty.programs || []).length} {copy.homeSections.programsCountSuffix}
                  </span>
                  <button
                    type="button"
                    onClick={() => onNavigate('academics', activeFaculty.id)}
                    className="px-5 py-2.5 rounded-xl text-white text-xs sm:text-sm font-semibold inline-flex items-center gap-2 hover:opacity-95 transition-opacity cursor-pointer"
                    style={{ backgroundColor: primaryColor }}
                  >
                    <span>{copy.homeSections.viewFacultyPrograms}</span>
                    <ArrowRight size={14} className={isRTL ? 'rotate-180' : ''} />
                  </button>
                </div>
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {faculties.map((fac) => {
                const programs = fac.programs || [];
                return (
                  <div
                    key={fac.id}
                    className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6 sm:p-7 flex flex-col justify-between text-start hover:border-slate-300 dark:hover:border-slate-700 transition-colors"
                  >
                    <div>
                      <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400 mb-3">
                        <span className="font-mono font-semibold text-slate-700 dark:text-slate-300">
                          {fac.code}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span className="tabular-nums">
                          {programs.length} {copy.homeSections.programsCountSuffix}
                        </span>
                      </div>

                      <h3 className="text-xl font-bold text-slate-900 dark:text-white leading-snug mb-2">
                        {fac.name}
                      </h3>

                      <p className="text-xs text-slate-500 dark:text-slate-400 mb-5">
                        {copy.homeSections.deanPrefix}{' '}
                        <span className="text-slate-700 dark:text-slate-300 font-medium">
                          {fac.dean || 'Academic Senate'}
                        </span>
                      </p>

                      <ul className="space-y-2 border-t border-slate-100 dark:border-slate-800 pt-4 mb-6">
                        {programs.slice(0, 3).map((prog, idx) => (
                          <li
                            key={`${prog.name}-${idx}`}
                            className="text-sm text-slate-700 dark:text-slate-300 flex items-center justify-between gap-2"
                          >
                            <span className="truncate">{prog.name}</span>
                            <span className="text-xs font-mono tabular-nums text-slate-400 shrink-0">
                              {prog.durationYears || 4}y
                            </span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    <button
                      type="button"
                      onClick={() => onNavigate('academics', fac.id)}
                      className="inline-flex items-center gap-1.5 text-sm font-semibold hover:underline cursor-pointer self-start"
                      style={{ color: primaryColor }}
                    >
                      <span>{copy.homeSections.viewFacultyPrograms}</span>
                      <ArrowRight size={14} className={isRTL ? 'rotate-180' : ''} />
                    </button>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </section>

      {/* Section 02: Scholarship & Education in Action (New Education Photography Showcase) */}
      <section className="py-16 lg:py-24 bg-white dark:bg-slate-950 border-b border-slate-200 dark:border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <SectionHeading
            kicker={copy.homeSections.knowledgeKicker}
            title={copy.homeSections.knowledgeTitle}
            description={copy.homeSections.knowledgeDesc}
            primaryColor={primaryColor}
            icon={<Sparkles size={14} />}
          />

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {copy.homeSections.knowledgePillars.map((pillar, idx) => (
              <article
                key={idx}
                onClick={() => onNavigate(pillar.targetPage)}
                className="group bg-slate-50 dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 overflow-hidden flex flex-col justify-between text-start cursor-pointer hover:border-slate-300 dark:hover:border-slate-700 transition-colors"
              >
                <div>
                  <div className="overflow-hidden border-b border-slate-200 dark:border-slate-800">
                    <UniversityImage
                      src={pillar.image}
                      alt={pillar.imageAlt}
                      aspectClassName="aspect-[4/3]"
                      className="transition-transform duration-300 group-hover:scale-[1.03]"
                      fallbackTitle={pillar.title}
                    />
                  </div>
                  <div className="p-5">
                    <p
                      className="text-[11px] font-mono font-bold tracking-wider uppercase mb-1.5"
                      style={{ color: primaryColor }}
                    >
                      {pillar.code}
                    </p>
                    <h3 className="text-base font-bold text-slate-900 dark:text-white leading-snug mb-2">
                      {pillar.title}
                    </h3>
                    <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                      {pillar.desc}
                    </p>
                  </div>
                </div>

                <div className="px-5 pb-5 pt-2">
                  <span
                    className="inline-flex items-center gap-1.5 text-xs font-semibold group-hover:underline"
                    style={{ color: primaryColor }}
                  >
                    <span>{pillar.ctaLabel}</span>
                    <ArrowRight size={13} className={isRTL ? 'rotate-180' : ''} />
                  </span>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* Section 03: Research, Library & Campus Community */}
      <section className="py-16 lg:py-24 bg-slate-50 dark:bg-slate-900/60 border-b border-slate-200 dark:border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <SectionHeading
            kicker={copy.homeSections.campusKicker}
            title={copy.homeSections.campusTitle}
            description={copy.homeSections.campusDesc}
            primaryColor={primaryColor}
            icon={<Compass size={14} />}
            action={
              <button
                type="button"
                onClick={() => onNavigate('research')}
                className="px-5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm font-semibold text-slate-800 dark:text-slate-100 hover:border-[var(--color-primary)] transition-colors cursor-pointer inline-flex items-center gap-2 whitespace-nowrap shrink-0"
              >
                <span>{copy.homeSections.exploreResearchCampus}</span>
                <ArrowRight size={15} className={isRTL ? 'rotate-180' : ''} />
              </button>
            }
          />

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {copy.homeSections.triptych.map((card, idx) => (
              <article
                key={idx}
                className="flex flex-col text-start group cursor-pointer"
                onClick={() => onNavigate(card.targetPage)}
              >
                <div className="rounded-2xl overflow-hidden border border-slate-200 dark:border-slate-800 mb-4">
                  <UniversityImage
                    src={card.image}
                    alt={card.imageAlt}
                    aspectClassName="aspect-[4/3]"
                    className="transition-transform duration-300 group-hover:scale-[1.02]"
                    fallbackTitle={card.title}
                  />
                </div>
                <p className="text-xs font-medium text-slate-500 dark:text-slate-400 mb-1">
                  {card.index}
                </p>
                <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-2 group-hover:underline">
                  {card.title}
                </h3>
                <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed mb-3 flex-1">
                  {card.summary}
                </p>
                <p className="text-xs text-slate-500 dark:text-slate-400">{card.meta}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* Section 04: University News & Academic Announcements */}
      <section className="py-16 lg:py-24 bg-white dark:bg-slate-950 border-b border-slate-200 dark:border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <SectionHeading
            kicker={copy.homeSections.newsKicker}
            title={copy.homeSections.newsTitle}
            description={copy.homeSections.newsDesc}
            primaryColor={primaryColor}
            icon={<Newspaper size={14} />}
            action={
              <button
                type="button"
                onClick={() => onNavigate('news')}
                className="px-5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm font-semibold text-slate-800 dark:text-slate-100 hover:border-[var(--color-primary)] transition-colors cursor-pointer inline-flex items-center gap-2 whitespace-nowrap shrink-0"
              >
                <span>{copy.homeSections.allNewsBtn}</span>
                <ArrowRight size={15} className={isRTL ? 'rotate-180' : ''} />
              </button>
            }
          />

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {copy.news.items.slice(0, 4).map((item) => (
              <div
                key={item.id}
                onClick={() => onOpenNewsItem(item)}
                className="bg-slate-50 dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6 flex flex-col sm:flex-row gap-5 text-start cursor-pointer hover:border-slate-300 dark:hover:border-slate-700 transition-colors"
              >
                <div className="sm:w-40 shrink-0 rounded-xl overflow-hidden border border-slate-200 dark:border-slate-800">
                  <UniversityImage
                    src={item.image}
                    alt={item.imageAlt}
                    aspectClassName="aspect-[4/3] sm:h-full"
                    fallbackTitle={item.title}
                  />
                </div>
                <div className="flex flex-col justify-between min-w-0 flex-1">
                  <div>
                    <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400 mb-2">
                      <span className="font-semibold text-slate-700 dark:text-slate-300">
                        {item.categoryLabel}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span>{item.date}</span>
                    </div>
                    <h3 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white leading-snug mb-2">
                      {item.title}
                    </h3>
                    <p className="text-sm text-slate-600 dark:text-slate-400 line-clamp-2">
                      {item.excerpt}
                    </p>
                  </div>
                  <span
                    className="mt-4 inline-flex items-center gap-1.5 text-xs font-semibold"
                    style={{ color: primaryColor }}
                  >
                    <span>{copy.homeSections.readArticle}</span>
                    <ArrowRight size={13} className={isRTL ? 'rotate-180' : ''} />
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Section 05: Institutional Recognition & Charter */}
      <section className="py-16 lg:py-24 bg-slate-50 dark:bg-slate-900/60 border-b border-slate-200 dark:border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
            <div className="lg:col-span-5 text-start">
              <div className="flex items-center gap-2.5 text-xs font-semibold tracking-wider uppercase text-slate-500 dark:text-slate-400 mb-3">
                <span
                  className="w-6 h-6 rounded-md flex items-center justify-center"
                  style={{ backgroundColor: `${primaryColor}14`, color: primaryColor }}
                >
                  <Award size={14} />
                </span>
                <span>{copy.homeSections.voicesKicker}</span>
              </div>
              <h2
                className="font-uni-display text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white tracking-tight mb-4"
                style={{ textWrap: 'balance' }}
              >
                {copy.homeSections.voicesTitle}
              </h2>
              <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed mb-6">
                {copy.homeSections.voicesDesc}
              </p>
              <ul className="space-y-3">
                {copy.homeSections.accreditationPoints.map((point, idx) => (
                  <li
                    key={idx}
                    className="flex items-start gap-2.5 text-sm text-slate-700 dark:text-slate-300"
                  >
                    <CheckCircle2
                      size={17}
                      style={{ color: primaryColor }}
                      className="shrink-0 mt-0.5"
                    />
                    <span>{point}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-6 items-stretch">
              {copy.homeSections.quotes.map((q, idx) => (
                <blockquote
                  key={idx}
                  className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6 sm:p-7 flex flex-col justify-between text-start"
                >
                  <p className="text-sm sm:text-base text-slate-700 dark:text-slate-200 leading-relaxed mb-6">
                    “{q.quote}”
                  </p>
                  <footer className="pt-4 border-t border-slate-100 dark:border-slate-800">
                    <p className="text-sm font-bold text-slate-900 dark:text-white">{q.name}</p>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">{q.role}</p>
                  </footer>
                </blockquote>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Closing Admissions Banner */}
      <section className="py-16 bg-slate-900 dark:bg-slate-900 text-white border-b border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col lg:flex-row lg:items-center justify-between gap-8 text-start">
          <div className="flex items-start gap-4 max-w-2xl">
            <AcademicSeal
              size={52}
              primaryColor={primaryColor}
              className="text-slate-200 shrink-0 hidden sm:block"
            />
            <div>
              <h2
                className="font-uni-display text-2xl sm:text-3xl font-bold text-white tracking-tight mb-2"
                style={{ textWrap: 'balance' }}
              >
                {copy.homeSections.closingBannerTitle}
              </h2>
              <p className="text-sm sm:text-base text-slate-300 leading-relaxed">
                {copy.homeSections.closingBannerDesc}
              </p>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => onNavigate('admissions')}
              className="px-6 py-3 rounded-xl text-white text-sm font-semibold hover:opacity-95 transition-opacity cursor-pointer whitespace-nowrap shrink-0"
              style={{ backgroundColor: primaryColor }}
            >
              {copy.homeSections.closingPrimaryBtn}
            </button>
            <button
              type="button"
              onClick={onLogin}
              className="px-6 py-3 rounded-xl border border-slate-600 text-slate-100 hover:bg-slate-800 text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              {copy.homeSections.closingSecondaryBtn}
            </button>
          </div>
        </div>
      </section>
    </div>
  );
};
