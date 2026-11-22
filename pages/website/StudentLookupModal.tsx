import React, { useState, useEffect } from 'react';
import { Search, X, ShieldCheck, AlertCircle, Printer, FileText, CheckCircle2 } from 'lucide-react';
import { Student, Exam, ExamResult, BehaviorRecord } from '../../types';
import { UniversitySiteCopy } from './universityContent';

interface StudentLookupModalProps {
  isOpen: boolean;
  initialQuery?: string;
  onClose: () => void;
  students: Student[];
  exams: Exam[];
  examResults: ExamResult[];
  behaviorRecords: BehaviorRecord[];
  copy: UniversitySiteCopy['lookup'];
  universityName: string;
  primaryColor: string;
  isRTL: boolean;
}

export const StudentLookupModal: React.FC<StudentLookupModalProps> = ({
  isOpen,
  initialQuery = '',
  onClose,
  students,
  exams,
  examResults,
  behaviorRecords,
  copy,
  universityName,
  primaryColor,
  isRTL,
}) => {
  const [query, setQuery] = useState(initialQuery);
  const [error, setError] = useState('');
  const [matchedStudent, setMatchedStudent] = useState<Student | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    setQuery(initialQuery);
    setError('');
    if (initialQuery.trim()) {
      const found = students.find(
        (s) => s.studentId.toLowerCase() === initialQuery.trim().toLowerCase()
      );
      if (found) {
        setMatchedStudent(found);
      } else {
        setMatchedStudent(null);
        setError(copy.notFound);
      }
    } else {
      setMatchedStudent(null);
    }
  }, [isOpen, initialQuery, students, copy.notFound]);

  if (!isOpen) return null;

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    const trimmed = query.trim();
    if (!trimmed) {
      setMatchedStudent(null);
      setError(copy.notFound);
      return;
    }
    const found = students.find((s) => s.studentId.toLowerCase() === trimmed.toLowerCase());
    if (found) {
      setMatchedStudent(found);
    } else {
      setMatchedStudent(null);
      setError(copy.notFound);
    }
  };

  const getStudentExams = (id: string) => examResults.filter((r) => r.studentId === id).slice(0, 6);
  const getStudentBehavior = (id: string) => behaviorRecords.filter((r) => r.studentId === id).slice(0, 5);

  const getStudentGPA = (id: string) => {
    const results = examResults.filter((e) => e.studentId === id);
    if (results.length === 0) return '0.00';
    let totalGP = 0;
    results.forEach((r) => {
      const examDef = exams.find((e) => e.id === r.examId);
      const total = examDef?.totalMarks || 100;
      const pct = (r.score / total) * 100;
      if (pct >= 90) totalGP += 4.0;
      else if (pct >= 80) totalGP += 3.5;
      else if (pct >= 70) totalGP += 3.0;
      else if (pct >= 60) totalGP += 2.5;
      else if (pct >= 50) totalGP += 2.0;
    });
    return (totalGP / results.length).toFixed(2);
  };

  const handleClose = () => {
    setQuery('');
    setError('');
    setMatchedStudent(null);
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center p-3 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-label={copy.title}
      dir={isRTL ? 'rtl' : 'ltr'}
    >
      <div
        className="absolute inset-0 bg-slate-950/65 backdrop-blur-sm"
        onClick={handleClose}
      />

      {!matchedStudent ? (
        <div className="relative z-10 w-full max-w-md bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-2xl p-5 sm:p-8 text-start">
          <button
            type="button"
            onClick={handleClose}
            aria-label={copy.close}
            className="absolute top-4 end-4 p-2 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
          >
            <X size={18} />
          </button>

          <div className="flex items-center gap-3 mb-4">
            <div
              className="w-11 h-11 rounded-xl flex items-center justify-center text-white shrink-0"
              style={{ backgroundColor: primaryColor }}
            >
              <ShieldCheck size={22} />
            </div>
            <div>
              <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                {universityName}
              </p>
              <h3 className="text-xl font-bold text-slate-900 dark:text-white tracking-tight">
                {copy.title}
              </h3>
            </div>
          </div>

          <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed mb-6">
            {copy.subtitle}
          </p>

          <form onSubmit={handleSearch} className="space-y-4">
            <div>
              <div className="relative">
                <Search
                  size={17}
                  className="absolute start-3.5 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none"
                />
                <input
                  type="text"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder={copy.placeholder}
                  autoFocus
                  className="w-full ps-10 pe-4 py-3 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 text-sm font-semibold text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[var(--color-primary)]/30 focus:border-[var(--color-primary)] font-mono uppercase"
                />
              </div>
              {error && (
                <p className="mt-2.5 text-xs font-medium text-rose-600 dark:text-rose-400 flex items-center gap-1.5">
                  <AlertCircle size={14} className="shrink-0" />
                  <span>{error}</span>
                </p>
              )}
            </div>

            <button
              type="submit"
              className="w-full py-3 px-4 rounded-xl text-white text-sm font-semibold transition-opacity hover:opacity-95 cursor-pointer flex items-center justify-center gap-2"
              style={{ backgroundColor: primaryColor }}
            >
              <Search size={16} />
              <span>{copy.searchBtn}</span>
            </button>
          </form>
        </div>
      ) : (
        <div className="relative z-10 w-full max-w-3xl max-h-[90vh] bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-2xl flex flex-col overflow-hidden text-start">
          {/* Header */}
          <div className="p-4 sm:p-7 border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/60 flex flex-wrap items-start justify-between gap-3 sm:gap-4">
            <div className="flex items-center gap-3 sm:gap-4 min-w-0 flex-1">
              <div
                className="w-12 h-12 sm:w-14 sm:h-14 rounded-xl flex items-center justify-center text-white text-lg sm:text-xl font-bold shrink-0"
                style={{ backgroundColor: primaryColor }}
              >
                {matchedStudent.firstName?.[0]}
                {matchedStudent.lastName?.[0]}
              </div>
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400 mb-1">
                  <span className="font-mono font-semibold text-slate-700 dark:text-slate-200">
                    #{matchedStudent.studentId}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span className="inline-flex items-center gap-1 text-emerald-700 dark:text-emerald-400 font-semibold">
                    <CheckCircle2 size={13} />
                    {matchedStudent.status || copy.activeStatus}
                  </span>
                </div>
                <h2 className="text-lg sm:text-2xl font-bold text-slate-900 dark:text-white truncate">
                  {matchedStudent.firstName} {matchedStudent.lastName}
                </h2>
                <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 truncate">
                  {matchedStudent.program} · {matchedStudent.faculty}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => window.print()}
                className="px-3 sm:px-3.5 py-2 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer flex items-center gap-1.5"
              >
                <Printer size={14} />
                <span className="hidden sm:inline">{copy.printRecord}</span>
              </button>
              <button
                type="button"
                onClick={handleClose}
                aria-label={copy.close}
                className="p-2 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-500 hover:text-slate-800 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
              >
                <X size={16} />
              </button>
            </div>
          </div>

          {/* Body */}
          <div className="flex-1 overflow-y-auto p-4 sm:p-7 space-y-6">
            {/* Academic Summary Row */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 pb-6 border-b border-slate-200 dark:border-slate-800">
              <div>
                <p className="text-xs text-slate-500 dark:text-slate-400">{copy.gpa}</p>
                <p className="text-xl sm:text-2xl font-bold font-mono tabular-nums text-slate-900 dark:text-white mt-1">
                  {getStudentGPA(matchedStudent.id)}
                </p>
              </div>
              <div>
                <p className="text-xs text-slate-500 dark:text-slate-400">{copy.level}</p>
                <p className="text-xl sm:text-2xl font-bold font-mono tabular-nums text-slate-900 dark:text-white mt-1">
                  {copy.yearShortPrefix}{matchedStudent.year} {copy.semShortPrefix}{matchedStudent.semester}
                </p>
              </div>
              <div>
                <p className="text-xs text-slate-500 dark:text-slate-400">{copy.faculty}</p>
                <p className="text-sm font-semibold text-slate-900 dark:text-white mt-1.5">
                  {matchedStudent.faculty}
                </p>
              </div>
              <div>
                <p className="text-xs text-slate-500 dark:text-slate-400">{copy.program}</p>
                <p className="text-sm font-semibold text-slate-900 dark:text-white mt-1.5">
                  {matchedStudent.program}
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <h4 className="text-sm font-bold text-slate-900 dark:text-white mb-3 flex items-center gap-2">
                  <FileText size={15} style={{ color: primaryColor }} />
                  <span>{copy.examsTitle}</span>
                </h4>
                <div className="border border-slate-200 dark:border-slate-800 rounded-xl divide-y divide-slate-100 dark:divide-slate-800">
                  {getStudentExams(matchedStudent.id).length > 0 ? (
                    getStudentExams(matchedStudent.id).map((res, idx) => {
                      const examInfo = exams.find((ex) => ex.id === res.examId);
                      return (
                        <div key={idx} className="p-3.5 flex items-center justify-between gap-3">
                          <div className="min-w-0">
                            <p className="text-sm font-semibold text-slate-900 dark:text-white truncate">
                              {examInfo?.subject || `${copy.examPrefix} ${res.examId.slice(0, 6)}`}
                            </p>
                            <p className="text-xs text-slate-500 dark:text-slate-400 font-mono tabular-nums">
                              {res.date}
                            </p>
                          </div>
                          <span className="font-mono tabular-nums text-sm font-bold text-slate-900 dark:text-white shrink-0">
                            {res.score}/{examInfo?.totalMarks || 100}
                          </span>
                        </div>
                      );
                    })
                  ) : (
                    <p className="p-5 text-sm text-slate-500 dark:text-slate-400">{copy.noExams}</p>
                  )}
                </div>
              </div>

              <div>
                <h4 className="text-sm font-bold text-slate-900 dark:text-white mb-3 flex items-center gap-2">
                  <ShieldCheck size={15} style={{ color: primaryColor }} />
                  <span>{copy.conductTitle}</span>
                </h4>
                <div className="border border-slate-200 dark:border-slate-800 rounded-xl divide-y divide-slate-100 dark:divide-slate-800">
                  {getStudentBehavior(matchedStudent.id).length > 0 ? (
                    getStudentBehavior(matchedStudent.id).map((beh, idx) => (
                      <div key={idx} className="p-3.5">
                        <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400 mb-1">
                          <span className="font-semibold text-slate-700 dark:text-slate-300">{beh.type}</span>
                          <span className="font-mono tabular-nums">{beh.date}</span>
                        </div>
                        <p className="text-sm text-slate-700 dark:text-slate-300">{beh.description}</p>
                      </div>
                    ))
                  ) : (
                    <p className="p-5 text-sm text-slate-500 dark:text-slate-400">{copy.noConduct}</p>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
