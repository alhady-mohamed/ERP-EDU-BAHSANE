import React, { useState, useMemo, useEffect } from 'react';
import {
  Search,
  X,
  ArrowRight,
  Clock,
  BookOpen,
  Calendar,
  GraduationCap,
} from 'lucide-react';
import { Faculty, Course, Program } from '../../types';
import { UniversitySiteCopy, UniversityPageId, UNIVERSITY_MEDIA } from './universityContent';
import { UniversityImage } from './UniversityImage';
import { AcademicSeal } from './AcademicSeal';
import { SectionHeading } from './SectionHeading';

interface AcademicsPageProps {
  copy: UniversitySiteCopy['academics'];
  primaryColor: string;
  isRTL: boolean;
  faculties: Faculty[];
  courses: Course[];
  initialFacultyId?: string;
  onNavigate: (page: UniversityPageId) => void;
}

interface SelectedProgramModalData {
  program: Program;
  facultyName: string;
  facultyCode: string;
  dean: string;
}

export const AcademicsPage: React.FC<AcademicsPageProps> = ({
  copy,
  primaryColor,
  isRTL,
  faculties,
  courses,
  initialFacultyId = 'all',
  onNavigate,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedFacultyId, setSelectedFacultyId] = useState<string>(initialFacultyId || 'all');
  const [selectedProgram, setSelectedProgram] = useState<SelectedProgramModalData | null>(null);

  useEffect(() => {
    if (initialFacultyId) {
      setSelectedFacultyId(initialFacultyId);
    }
  }, [initialFacultyId]);

  const filteredFaculties = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return faculties
      .filter((f) => selectedFacultyId === 'all' || f.id === selectedFacultyId)
      .map((fac) => {
        const progs = (fac.programs || []).filter((p) => {
          if (!q) return true;
          return (
            p.name.toLowerCase().includes(q) ||
            fac.name.toLowerCase().includes(q) ||
            fac.code.toLowerCase().includes(q)
          );
        });
        return { ...fac, programs: progs };
      })
      .filter((fac) => fac.programs.length > 0 || !q);
  }, [faculties, selectedFacultyId, searchQuery]);

  const programCourses = useMemo(() => {
    if (!selectedProgram) return [];
    const pName = selectedProgram.program.name.trim().toLowerCase();
    const fName = selectedProgram.facultyName.trim().toLowerCase();
    const fCode = selectedProgram.facultyCode.trim().toLowerCase();

    return courses
      .filter((c) => {
        const courseProg = (c.program || '').trim().toLowerCase();
        const courseFac = (c.faculty || '').trim().toLowerCase();
        const matchesProg = courseProg === pName;
        const matchesFac = courseFac === fName || courseFac === fCode;
        return matchesProg || (matchesFac && c.isGeneral);
      })
      .sort((a, b) => a.year - b.year || a.semester - b.semester);
  }, [selectedProgram, courses]);

  return (
    <div>
      {/* Header & Search */}
      <section className="pt-12 pb-12 border-b border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 text-start">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center mb-8">
            <div className="lg:col-span-7">
              <SectionHeading
                as="h1"
                kicker={copy.kicker}
                title={copy.title}
                description={copy.subtitle}
                primaryColor={primaryColor}
                icon={<BookOpen size={14} />}
              />
            </div>
            <div className="lg:col-span-5">
              <div className="rounded-2xl overflow-hidden border border-slate-200 dark:border-slate-800">
                <UniversityImage
                  src={UNIVERSITY_MEDIA.lectureSeminar}
                  alt={copy.title}
                  aspectClassName="aspect-[16/10]"
                  fallbackTitle={copy.title}
                />
              </div>
            </div>
          </div>

          {/* Search Bar & Faculty Segmented Filter */}
          <div className="space-y-4">
            <div className="relative max-w-xl">
              <Search
                size={17}
                className="absolute start-3.5 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none"
              />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={copy.searchPlaceholder}
                className="w-full ps-10 pe-10 py-3 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-sm text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:border-[var(--color-primary)]"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  aria-label="Clear search"
                  className="absolute end-3 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 cursor-pointer"
                >
                  <X size={15} />
                </button>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => setSelectedFacultyId('all')}
                className={`px-3.5 py-2 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  selectedFacultyId === 'all'
                    ? 'text-white'
                    : 'bg-slate-100 dark:bg-slate-900 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-800 hover:border-slate-300'
                }`}
                style={selectedFacultyId === 'all' ? { backgroundColor: primaryColor } : undefined}
              >
                {copy.allFaculties} ({faculties.length})
              </button>

              {faculties.map((fac) => {
                const active = selectedFacultyId === fac.id;
                return (
                  <button
                    key={fac.id}
                    type="button"
                    onClick={() => setSelectedFacultyId(fac.id)}
                    className={`px-3.5 py-2 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      active
                        ? 'text-white'
                        : 'bg-slate-100 dark:bg-slate-900 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-800 hover:border-slate-300'
                    }`}
                    style={active ? { backgroundColor: primaryColor } : undefined}
                  >
                    {fac.code} · {fac.name}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* Faculties & Degree Programs Catalog */}
      <section className="py-14 lg:py-20 bg-slate-50 dark:bg-slate-900/60 border-b border-slate-200 dark:border-slate-800 text-start">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {filteredFaculties.length === 0 ? (
            <div className="p-10 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-center max-w-lg mx-auto">
              <p className="text-sm text-slate-600 dark:text-slate-300 mb-5">{copy.noResults}</p>
              <button
                type="button"
                onClick={() => {
                  setSearchQuery('');
                  setSelectedFacultyId('all');
                }}
                className="px-5 py-2.5 rounded-xl text-white text-xs font-semibold cursor-pointer"
                style={{ backgroundColor: primaryColor }}
              >
                {copy.resetFilter}
              </button>
            </div>
          ) : (
            <div className="space-y-14">
              {filteredFaculties.map((fac) => (
                <div key={fac.id}>
                  <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-5 mb-6 border-b border-slate-200 dark:border-slate-800">
                    <div className="flex items-center gap-3.5">
                      <div
                        className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0"
                        style={{ backgroundColor: `${primaryColor}14`, color: primaryColor }}
                      >
                        <GraduationCap size={20} />
                      </div>
                      <div>
                        <p className="text-xs font-mono text-slate-500 dark:text-slate-400 mb-0.5">
                          {fac.code} · {fac.dean || 'Office of the Dean'}
                        </p>
                        <h2 className="font-uni-display text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white">
                          {fac.name}
                        </h2>
                      </div>
                    </div>
                    <p className="text-xs font-semibold text-slate-600 dark:text-slate-300 font-mono tabular-nums">
                      {(fac.programs || []).length} {copy.programsAvailable}
                    </p>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {(fac.programs || []).map((prog, idx) => {
                      const totalSems = (prog.durationYears || 4) * (prog.semestersPerYear || 2);
                      return (
                        <div
                          key={`${prog.name}-${idx}`}
                          className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6 flex flex-col justify-between"
                        >
                          <div>
                            <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400 mb-2">
                              <span className="font-mono">{fac.code}</span>
                              <span aria-hidden="true">·</span>
                              <span className="tabular-nums">
                                {prog.durationYears || 4} {copy.yearsLabel}
                              </span>
                              <span aria-hidden="true">·</span>
                              <span className="tabular-nums">
                                {totalSems} {copy.semestersLabel}
                              </span>
                            </div>

                            <h3 className="text-lg font-bold text-slate-900 dark:text-white leading-snug mb-3">
                              {prog.name}
                            </h3>
                          </div>

                          <div className="pt-4 mt-4 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between gap-3">
                            <button
                              type="button"
                              onClick={() =>
                                setSelectedProgram({
                                  program: prog,
                                  facultyName: fac.name,
                                  facultyCode: fac.code,
                                  dean: fac.dean || 'Faculty Senate',
                                })
                              }
                              className="text-xs font-semibold inline-flex items-center gap-1.5 hover:underline cursor-pointer"
                              style={{ color: primaryColor }}
                            >
                              <BookOpen size={14} />
                              <span>{copy.viewCurriculum}</span>
                            </button>

                            <button
                              type="button"
                              onClick={() => onNavigate('admissions')}
                              className="px-3.5 py-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 text-xs font-semibold text-slate-800 dark:text-slate-200 hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors cursor-pointer whitespace-nowrap shrink-0"
                            >
                              {copy.applyProgram}
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Academic Calendar */}
      <section className="py-16 bg-white dark:bg-slate-950 text-start">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <SectionHeading
            kicker={copy.calendarKicker}
            title={copy.calendarTitle}
            description={copy.calendarDesc}
            primaryColor={primaryColor}
            icon={<Calendar size={14} />}
          />

          <div className="overflow-x-auto rounded-2xl border border-slate-200 dark:border-slate-800">
            <table className="w-full text-sm">
              <thead className="bg-slate-50 dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800">
                <tr>
                  <th className="py-3.5 px-5 text-start font-semibold text-slate-700 dark:text-slate-200">
                    Academic Term
                  </th>
                  <th className="py-3.5 px-5 text-start font-semibold text-slate-700 dark:text-slate-200">
                    Dates
                  </th>
                  <th className="py-3.5 px-5 text-start font-semibold text-slate-700 dark:text-slate-200">
                    Key Milestone
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {copy.calendarRows.map((row, idx) => (
                  <tr key={idx} className="bg-white dark:bg-slate-950">
                    <td className="py-3.5 px-5 font-semibold text-slate-900 dark:text-white">
                      {row.term}
                    </td>
                    <td className="py-3.5 px-5 font-mono tabular-nums text-slate-600 dark:text-slate-300">
                      {row.dates}
                    </td>
                    <td className="py-3.5 px-5 text-slate-600 dark:text-slate-400">
                      {row.milestone}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* Curriculum Matrix Modal */}
      {selectedProgram && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          dir={isRTL ? 'rtl' : 'ltr'}
        >
          <div
            className="absolute inset-0 bg-slate-950/65 backdrop-blur-sm"
            onClick={() => setSelectedProgram(null)}
          />
          <div className="relative z-10 w-full max-w-2xl max-h-[90vh] bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-2xl flex flex-col overflow-hidden text-start">
            <div className="p-6 border-b border-slate-200 dark:border-slate-800 flex items-start justify-between gap-4">
              <div className="flex items-center gap-3.5">
                <AcademicSeal
                  size={40}
                  primaryColor={primaryColor}
                  className="text-slate-800 dark:text-slate-200 shrink-0"
                />
                <div>
                  <p className="text-xs font-medium text-slate-500 dark:text-slate-400 mb-1">
                    {selectedProgram.facultyCode} · {selectedProgram.facultyName}
                  </p>
                  <h3 className="font-uni-display text-2xl font-bold text-slate-900 dark:text-white">
                    {selectedProgram.program.name}
                  </h3>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setSelectedProgram(null)}
                aria-label={copy.modal.close}
                className="p-2 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
              >
                <X size={18} />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-6 space-y-6">
              <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                {copy.modal.overview}
              </p>

              <div className="grid grid-cols-3 gap-4 py-4 border-y border-slate-200 dark:border-slate-800">
                <div>
                  <p className="text-xs text-slate-500 dark:text-slate-400 flex items-center gap-1">
                    <Clock size={12} /> {copy.modal.duration}
                  </p>
                  <p className="text-sm font-bold font-mono tabular-nums text-slate-900 dark:text-white mt-1">
                    {selectedProgram.program.durationYears || 4} {copy.yearsLabel}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-slate-500 dark:text-slate-400 flex items-center gap-1">
                    <Calendar size={12} /> {copy.modal.semesters}
                  </p>
                  <p className="text-sm font-bold font-mono tabular-nums text-slate-900 dark:text-white mt-1">
                    {(selectedProgram.program.durationYears || 4) *
                      (selectedProgram.program.semestersPerYear || 2)}{' '}
                    {copy.semestersLabel}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-slate-500 dark:text-slate-400">{copy.modal.dean}</p>
                  <p className="text-sm font-semibold text-slate-900 dark:text-white mt-1 truncate">
                    {selectedProgram.dean}
                  </p>
                </div>
              </div>

              <div>
                <h4 className="text-sm font-bold text-slate-900 dark:text-white mb-3">
                  {copy.modal.coursesTitle} ({programCourses.length})
                </h4>
                {programCourses.length > 0 ? (
                  <div className="border border-slate-200 dark:border-slate-800 rounded-xl divide-y divide-slate-100 dark:divide-slate-800">
                    {programCourses.map((course) => (
                      <div
                        key={course.id}
                        className="p-3.5 flex items-center justify-between gap-4"
                      >
                        <div className="min-w-0">
                          <p className="text-xs font-mono text-slate-500 dark:text-slate-400">
                            {course.code} ·{' '}
                            {copy.modal.yearSem
                              .replace('{y}', String(course.year))
                              .replace('{s}', String(course.semester))}
                          </p>
                          <p className="text-sm font-semibold text-slate-900 dark:text-white truncate">
                            {course.name}
                          </p>
                        </div>
                        <span className="text-xs font-mono tabular-nums font-semibold text-slate-600 dark:text-slate-300 shrink-0">
                          {course.credits} {copy.modal.credits}
                        </span>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-sm text-slate-500 dark:text-slate-400 p-4 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-800">
                    {copy.modal.noCoursesListed}
                  </p>
                )}
              </div>
            </div>

            <div className="p-5 border-t border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/60 flex items-center justify-end gap-3">
              <button
                type="button"
                onClick={() => setSelectedProgram(null)}
                className="px-4 py-2 rounded-xl border border-slate-300 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200 cursor-pointer"
              >
                {copy.modal.close}
              </button>
              <button
                type="button"
                onClick={() => {
                  setSelectedProgram(null);
                  onNavigate('admissions');
                }}
                className="px-5 py-2 rounded-xl text-white text-xs font-semibold cursor-pointer inline-flex items-center gap-1.5"
                style={{ backgroundColor: primaryColor }}
              >
                <span>{copy.modal.applyNow}</span>
                <ArrowRight size={13} className={isRTL ? 'rotate-180' : ''} />
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
