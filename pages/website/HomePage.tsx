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
  Sparkles,
  Users,
  Building2,
  ShieldCheck,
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
  onLogin: _onLogin,
  onOpenNewsItem,
}) => {
  const [quickId, setQuickId] = useState('');
  const [activeSlideIdx, setActiveSlideIdx] = useState(0);
  const [isSlideshowPaused, setIsSlideshowPaused] = useState(false);
  const [selectedFacultyId, setSelectedFacultyId] = useState<string>(
    faculties[0]?.id || ''
  );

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
  const studentsTarget = students.length > 0 ? students.length : 2400;
  const facultiesTarget = faculties.length > 0 ? faculties.length : 6;
  const programsTarget = totalPrograms > 0 ? totalPrograms : 24;
  const instructorsTarget = instructors.length > 0 ? instructors.length : 140;

  const [countProgress, setCountProgress] = useState(0);

  useEffect(() => {
    let rafId = 0;
    const duration = 1100;
    const start = performance.now();

    const tick = (now: number) => {
      const elapsed = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - elapsed, 3);
      setCountProgress(eased);
      if (elapsed < 1) {
        rafId = window.requestAnimationFrame(tick);
      }
    };

    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, [studentsTarget, facultiesTarget, programsTarget, instructorsTarget]);

  const displayStudentsCount = `${Math.round(studentsTarget * countProgress).toLocaleString()}+`;
  const displayFacultiesCount = String(Math.round(facultiesTarget * countProgress));
  const displayProgramsCount = `${Math.round(programsTarget * countProgress)}+`;
  const displayInstructorsCount = `${Math.round(instructorsTarget * countProgress).toLocaleString()}+`;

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
        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-10 pb-8 sm:pt-16 sm:pb-12 lg:pt-24 lg:pb-16">
          <div className="max-w-4xl mx-auto flex flex-col items-center text-center">
            <AcademicSeal
              size={52}
              primaryColor={primaryColor}
              className="text-white mb-3.5 sm:mb-4 drop-shadow-sm"
            />

            <p className="text-[11px] sm:text-sm font-semibold uppercase tracking-[0.12em] sm:tracking-[0.16em] text-slate-200 mb-3 sm:mb-4 max-w-2xl">
              {copy.hero.kicker}
            </p>

            <h1
              className="font-uni-display font-bold text-white tracking-tight leading-[1.1] mb-4 sm:mb-5 max-w-4xl drop-shadow-sm"
              style={{ fontSize: 'clamp(1.85rem, 4.4vw, 3.85rem)', textWrap: 'balance' }}
            >
              {copy.hero.headline}
            </h1>

            <p className="text-sm sm:text-lg text-slate-200/95 leading-relaxed mb-7 sm:mb-9 max-w-2xl">
              {copy.hero.subheadline}
            </p>

            {/* Centered CTA Buttons */}
            <div className="w-full sm:w-auto flex flex-col sm:flex-row items-stretch sm:items-center justify-center gap-3 sm:gap-4">
              <button
                type="button"
                onClick={() => onNavigate('admissions')}
                className="w-full sm:w-auto px-6 sm:px-7 py-3.5 rounded-xl text-white text-sm font-semibold shadow-lg transition-all hover:opacity-95 hover:-translate-y-0.5 cursor-pointer inline-flex items-center justify-center gap-2 whitespace-nowrap shrink-0"
                style={{ backgroundColor: primaryColor }}
              >
                <span>{copy.hero.primaryCta}</span>
                <ArrowRight size={16} className={isRTL ? 'rotate-180' : ''} />
              </button>

              <button
                type="button"
                onClick={() => onNavigate('academics')}
                className="w-full sm:w-auto px-6 py-3.5 rounded-xl bg-white/10 hover:bg-white/20 backdrop-blur-md border border-white/25 text-sm font-semibold text-white transition-all cursor-pointer inline-flex items-center justify-center gap-2 whitespace-nowrap shrink-0"
              >
                <BookOpen size={16} />
                <span>{copy.hero.secondaryCta}</span>
              </button>
            </div>

            {/* Slideshow Interactive Controls & Active Slide Caption */}
            <div className="mt-8 sm:mt-10 flex flex-col items-center gap-2.5 sm:gap-3 w-full max-w-2xl">
              <div className="flex flex-wrap items-center justify-center gap-1.5 sm:gap-2">
                <button
                  type="button"
                  onClick={handlePrevSlide}
                  aria-label={copy.hero.prevSlideLabel}
                  className="w-8 h-8 rounded-lg bg-white/10 hover:bg-white/20 border border-white/15 text-white flex items-center justify-center cursor-pointer transition-colors shrink-0"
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
                      className={`px-2.5 sm:px-3 py-1.5 rounded-lg text-[11px] sm:text-xs font-semibold transition-all cursor-pointer ${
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
                  aria-label={copy.hero.nextSlideLabel}
                  className="w-8 h-8 rounded-lg bg-white/10 hover:bg-white/20 border border-white/15 text-white flex items-center justify-center cursor-pointer transition-colors shrink-0"
                >
                  <ChevronRight size={15} className={isRTL ? 'rotate-180' : ''} />
                </button>
              </div>

              <p className="text-[11px] sm:text-xs text-slate-300/90 min-h-[1rem] transition-opacity duration-500 px-2">
                {activeSlide.caption}
              </p>
            </div>
          </div>
        </div>

        {/* Bottom Glass Student Credential Verification & Aligned Institutional Metrics Bar */}
        <div className="relative z-10 bg-slate-950/80 backdrop-blur-md border-t border-white/15">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 flex flex-col items-center gap-6 sm:gap-7">
            {/* Top Row: Public Student Credential Lookup Bar */}
            <div className="w-full max-w-2xl mx-auto text-center">
              <div className="inline-flex items-center justify-center gap-2 text-[11px] sm:text-xs font-semibold uppercase tracking-wider text-slate-200 mb-3">
                <ShieldCheck size={15} style={{ color: primaryColor }} className="shrink-0" />
                <span>{copy.hero.verifyBarTitle}</span>
              </div>
              <form
                onSubmit={handleVerifySubmit}
                className="flex flex-col sm:flex-row sm:items-center gap-2 p-2 sm:p-1.5 rounded-2xl border border-white/20 bg-white/10 shadow-lg focus-within:border-white/50 focus-within:bg-white/15 focus-within:shadow-xl transition-all duration-300"
              >
                <div className="flex items-center gap-2 flex-1 min-w-0">
                  <Search size={17} className="ms-2 sm:ms-3 text-slate-300 shrink-0" />
                  <input
                    type="text"
                    value={quickId}
                    onChange={(e) => setQuickId(e.target.value)}
                    placeholder={copy.hero.verifyPlaceholder}
                    className="flex-1 min-w-0 bg-transparent py-2 sm:py-2.5 px-1 text-xs sm:text-sm text-white placeholder:text-slate-300/80 focus:outline-none text-start"
                  />
                </div>
                <button
                  type="submit"
                  className="w-full sm:w-auto px-5 py-2.5 rounded-xl text-white text-xs sm:text-sm font-semibold whitespace-nowrap shrink-0 cursor-pointer hover:opacity-95 active:scale-[0.98] transition-all duration-200"
                  style={{ backgroundColor: primaryColor }}
                >
                  {copy.hero.verifyButton}
                </button>
              </form>
            </div>

            {/* Bottom Row: Centered & Animated 4-Column Institutional Metrics */}
            <div className="w-full max-w-5xl mx-auto grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-5 pt-2 border-t border-white/10">
              {[
                {
                  value: displayStudentsCount,
                  label: copy.hero.metrics.scholarsLabel,
                  sub: copy.hero.metrics.scholarsSub,
                  icon: <Users size={16} />,
                },
                {
                  value: displayFacultiesCount,
                  label: copy.hero.metrics.facultiesLabel,
                  sub: copy.hero.metrics.facultiesSub,
                  icon: <Building2 size={16} />,
                },
                {
                  value: displayProgramsCount,
                  label: copy.hero.metrics.programsLabel,
                  sub: copy.hero.metrics.programsSub,
                  icon: <BookOpen size={16} />,
                },
                {
                  value: displayInstructorsCount,
                  label: copy.hero.metrics.facultyLabel,
                  sub: copy.hero.metrics.facultySub,
                  icon: <GraduationCap size={16} />,
                },
              ].map((stat, idx) => (
                <div
                  key={idx}
                  className="group rounded-2xl px-4 py-4 bg-white/[0.04] hover:bg-white/[0.09] border border-white/10 hover:border-white/25 text-center flex flex-col items-center justify-center transition-all duration-300 hover:-translate-y-1"
                >
                  <div
                    className="w-8 h-8 rounded-lg flex items-center justify-center mb-2.5 bg-white/10 text-white group-hover:scale-110 transition-transform duration-300"
                    style={{ borderBottom: `2px solid ${primaryColor}` }}
                  >
                    {stat.icon}
                  </div>
                  <p className="text-2xl sm:text-3xl font-bold font-mono tabular-nums text-white tracking-tight">
                    {stat.value}
                  </p>
                  <p className="text-xs sm:text-sm font-semibold text-slate-100 mt-1">
                    {stat.label}
                  </p>
                  <p className="text-[11px] sm:text-xs text-slate-400 mt-0.5">
                    {stat.sub}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Section 01: Concise Academic Faculties Overview */}
      <section className="py-12 lg:py-16 bg-slate-50 dark:bg-slate-900/60 border-b border-slate-200 dark:border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <SectionHeading
            align="center"
            kicker={copy.homeSections.facultiesKicker}
            title={copy.homeSections.facultiesTitle}
            description={copy.homeSections.facultiesDesc}
            primaryColor={primaryColor}
            icon={<GraduationCap size={14} />}
            action={
              <button
                type="button"
                onClick={() => onNavigate('academics')}
                className="px-5 py-2.5 rounded-xl text-white text-xs sm:text-sm font-semibold hover:opacity-95 transition-opacity cursor-pointer inline-flex items-center gap-2 whitespace-nowrap shrink-0"
                style={{ backgroundColor: primaryColor }}
              >
                <span>{copy.homeSections.exploreCatalog}</span>
                <ArrowRight size={15} className={isRTL ? 'rotate-180' : ''} />
              </button>
            }
          />

          {activeFaculty && (
            <div className="space-y-4">
              {/* Compact Horizontal Faculty Tabs (scrollable swipe strip on mobile, centered wrap on sm+) */}
              <div className="flex sm:flex-wrap items-center sm:justify-center gap-2 overflow-x-auto sm:overflow-visible pb-2 sm:pb-0 -mx-4 px-4 sm:mx-0 sm:px-0">
                {faculties.map((fac) => {
                  const isSelected = fac.id === activeFaculty.id;
                  return (
                    <button
                      key={fac.id}
                      type="button"
                      onClick={() => setSelectedFacultyId(fac.id)}
                      className={`px-3.5 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-all cursor-pointer inline-flex items-center gap-2 border whitespace-nowrap shrink-0 ${
                        isSelected
                          ? 'text-white border-transparent shadow-sm'
                          : 'bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700'
                      }`}
                      style={isSelected ? { backgroundColor: primaryColor } : undefined}
                    >
                      <span className="font-mono text-[11px] opacity-85">{fac.code}</span>
                      <span>{fac.name}</span>
                    </button>
                  );
                })}
              </div>

              {/* Compact Active Faculty Preview Card */}
              <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-4 sm:p-6 text-start">
                <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 sm:gap-5 pb-4 sm:pb-5 border-b border-slate-100 dark:border-slate-800">
                  <div className="flex items-center gap-3.5 min-w-0">
                    <AcademicSeal
                      size={42}
                      primaryColor={primaryColor}
                      className="text-slate-700 dark:text-slate-300 shrink-0"
                    />
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                        <span
                          className="font-mono font-bold uppercase tracking-wider"
                          style={{ color: primaryColor }}
                        >
                          {activeFaculty.code}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span className="font-mono tabular-nums">
                          {(activeFaculty.programs || []).length} {copy.homeSections.programsCountSuffix}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span className="truncate">
                          {copy.homeSections.deanPrefix}{' '}
                          <strong className="font-medium text-slate-800 dark:text-slate-200">
                            {activeFaculty.dean || copy.homeSections.defaultDean}
                          </strong>
                        </span>
                      </div>
                      <h3 className="font-uni-display text-lg sm:text-2xl font-bold text-slate-900 dark:text-white mt-0.5 truncate">
                        {activeFaculty.name}
                      </h3>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => onNavigate('academics', activeFaculty.id)}
                    className="w-full sm:w-auto self-start lg:self-auto px-4 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 hover:border-[var(--color-primary)] text-xs sm:text-sm font-semibold text-slate-900 dark:text-white inline-flex items-center justify-center gap-2 transition-colors cursor-pointer whitespace-nowrap shrink-0"
                  >
                    <span>{copy.homeSections.viewFacultyPrograms}</span>
                    <ArrowRight size={14} className={isRTL ? 'rotate-180' : ''} />
                  </button>
                </div>

                {/* Compact 3-Program Summary Strip */}
                <div className="pt-4 grid grid-cols-1 md:grid-cols-3 gap-3">
                  {(activeFaculty.programs || []).slice(0, 3).map((prog, idx) => (
                    <button
                      key={`${prog.name}-${idx}`}
                      type="button"
                      onClick={() => onNavigate('academics', activeFaculty.id)}
                      className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-950/60 border border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700 flex items-center justify-between gap-3 text-start transition-colors cursor-pointer"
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
                        {prog.durationYears || 4}{copy.homeSections.yearShortSuffix}
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
      </section>

      {/* Section 02: Scholarship & Education in Action (New Education Photography Showcase) */}
      <section className="py-16 lg:py-24 bg-white dark:bg-slate-950 border-b border-slate-200 dark:border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <SectionHeading
            align="center"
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
            align="center"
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
            align="center"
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
      <section className="py-12 sm:py-16 lg:py-20 bg-white dark:bg-slate-950 border-b border-slate-200 dark:border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="relative overflow-hidden rounded-2xl sm:rounded-3xl bg-slate-950 text-white border border-slate-800 p-6 sm:p-10 lg:p-14 shadow-xl">
            {/* Subtle Architectural Accent */}
            <div
              className="pointer-events-none absolute -top-24 -end-24 w-80 h-80 rounded-full opacity-20 blur-3xl"
              style={{ backgroundColor: primaryColor }}
              aria-hidden="true"
            />
            <div
              className="absolute inset-x-0 top-0 h-1 opacity-90"
              style={{ backgroundColor: primaryColor }}
              aria-hidden="true"
            />

            <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6 sm:gap-8 lg:gap-12 text-start">
              <div className="flex flex-col sm:flex-row items-start gap-4 sm:gap-5 max-w-2xl">
                <div className="p-2.5 sm:p-3 rounded-2xl bg-white/[0.06] border border-white/10 shrink-0">
                  <AcademicSeal
                    size={48}
                    primaryColor={primaryColor}
                    className="text-white"
                  />
                </div>
                <div>
                  <p
                    className="text-[11px] sm:text-xs font-semibold uppercase tracking-[0.14em] mb-2"
                    style={{ color: primaryColor }}
                  >
                    {copy.admissions.kicker}
                  </p>
                  <h2
                    className="font-uni-display text-2xl sm:text-3xl lg:text-4xl font-bold text-white tracking-tight leading-[1.15] mb-3"
                    style={{ textWrap: 'balance' }}
                  >
                    {copy.homeSections.closingBannerTitle}
                  </h2>
                  <p className="text-sm sm:text-base text-slate-300 leading-relaxed max-w-xl">
                    {copy.homeSections.closingBannerDesc}
                  </p>
                </div>
              </div>

              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 w-full lg:w-auto shrink-0">
                <button
                  type="button"
                  onClick={() => onNavigate('admissions')}
                  className="w-full sm:w-auto px-6 sm:px-7 py-3.5 rounded-xl text-white text-sm font-semibold shadow-lg hover:opacity-95 hover:-translate-y-0.5 transition-all duration-200 cursor-pointer inline-flex items-center justify-center gap-2 whitespace-nowrap shrink-0"
                  style={{ backgroundColor: primaryColor }}
                >
                  <span>{copy.homeSections.closingPrimaryBtn}</span>
                  <ArrowRight size={16} className={isRTL ? 'rotate-180' : ''} />
                </button>
                <button
                  type="button"
                  onClick={() => onNavigate('academics')}
                  className="w-full sm:w-auto px-6 py-3.5 rounded-xl bg-white/10 hover:bg-white/15 border border-white/20 text-slate-100 text-sm font-semibold transition-colors cursor-pointer inline-flex items-center justify-center gap-2 whitespace-nowrap shrink-0"
                >
                  <BookOpen size={15} />
                  <span>{copy.hero.secondaryCta}</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
