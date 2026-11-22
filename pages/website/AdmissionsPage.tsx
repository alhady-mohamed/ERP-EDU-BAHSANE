import React, { useState, useMemo, useRef, useEffect } from 'react';
import {
  CheckCircle2,
  AlertCircle,
  Search,
  Calculator,
  ChevronDown,
  GraduationCap,
  Award,
  FileText,
  Sparkles,
} from 'lucide-react';
import { Faculty } from '../../types';
import { UniversitySiteCopy, UNIVERSITY_MEDIA } from './universityContent';
import { UniversityImage } from './UniversityImage';
import { AcademicSeal } from './AcademicSeal';
import { SectionHeading } from './SectionHeading';

interface AdmissionsPageProps {
  copy: UniversitySiteCopy['admissions'];
  primaryColor: string;
  faculties: Faculty[];
  onOpenLookup: (query: string) => void;
}

export const AdmissionsPage: React.FC<AdmissionsPageProps> = ({
  copy,
  primaryColor,
  faculties,
  onOpenLookup,
}) => {
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [program, setProgram] = useState('');
  const [intake, setIntake] = useState(copy.intakeOptions[0] || '');
  const [statement, setStatement] = useState('');
  const [formError, setFormError] = useState('');
  const [submittedRef, setSubmittedRef] = useState<string | null>(null);

  const [selectedCalcBandId, setSelectedCalcBandId] = useState(
    copy.calculator.options[0]?.id || 'arts'
  );
  const [selectedMeritPct, setSelectedMeritPct] = useState<number>(25);
  const [openFaqIdx, setOpenFaqIdx] = useState<number | null>(0);
  const formRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (copy.intakeOptions.length > 0 && !copy.intakeOptions.includes(intake)) {
      setIntake(copy.intakeOptions[0]);
    }
  }, [copy.intakeOptions, intake]);

  const allProgramOptions = useMemo(() => {
    const seen = new Set<string>();
    const list: string[] = [];
    faculties.forEach((f) => {
      (f.programs || []).forEach((p) => {
        const label = `${p.name} (${f.code})`;
        const norm = label.trim().toLowerCase();
        if (!seen.has(norm)) {
          seen.add(norm);
          list.push(label);
        }
      });
    });
    if (list.length === 0) {
      return [
        'B.Sc. Computer Science',
        'Bachelor of Medicine & Surgery',
        'B.Sc. Civil Engineering',
        'Bachelor of Business Administration',
      ];
    }
    return list;
  }, [faculties]);

  const activeBand =
    copy.calculator.options.find((o) => o.id === selectedCalcBandId) ||
    copy.calculator.options[0];
  const baseSemester = activeBand?.baseSemesterUsd || 480;
  const waiverUsd = Math.round((baseSemester * selectedMeritPct) / 100);
  const netSemester = Math.max(0, baseSemester - waiverUsd);
  const netAnnual = netSemester * 2;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');

    if (fullName.trim().length < 3) {
      setFormError(copy.validation.nameRequired);
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setFormError(copy.validation.emailInvalid);
      return;
    }
    if (phone.trim().length < 6) {
      setFormError(copy.validation.phoneInvalid);
      return;
    }
    if (!program.trim()) {
      setFormError(copy.validation.programRequired);
      return;
    }

    const refCode = `ADM-${new Date().getFullYear()}-${Math.floor(10000 + Math.random() * 89999)}`;
    setSubmittedRef(refCode);
  };

  const resetForm = () => {
    setFullName('');
    setEmail('');
    setPhone('');
    setProgram('');
    setStatement('');
    setFormError('');
    setSubmittedRef(null);
  };

  const scrollToForm = () => {
    formRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <div>
      {/* Centered Editorial Header with Graduation Scholars Visual */}
      <section className="pt-12 pb-14 border-b border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col items-center text-center">
          <AcademicSeal
            size={60}
            primaryColor={primaryColor}
            className="text-slate-800 dark:text-slate-200 mb-4"
          />
          <div className="w-full [&>div]:mb-8">
            <SectionHeading
              as="h1"
              align="center"
              kicker={copy.kicker}
              title={copy.title}
              description={copy.subtitle}
              primaryColor={primaryColor}
              icon={<GraduationCap size={14} />}
            />
          </div>

          <div className="w-full max-w-4xl mx-auto rounded-2xl overflow-hidden border border-slate-200 dark:border-slate-800 bg-slate-100 dark:bg-slate-900">
            <UniversityImage
              src={UNIVERSITY_MEDIA.graduationScholars}
              alt={copy.title}
              aspectClassName="aspect-[16/9] sm:aspect-[16/7]"
              fallbackTitle={copy.title}
            />
            <div className="p-3.5 bg-white/95 dark:bg-slate-900/95 border-t border-slate-200 dark:border-slate-800 flex items-center justify-center gap-3 text-center">
              <span className="text-xs font-medium text-slate-600 dark:text-slate-300">
                {copy.tuitionDesc}
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* 01. Admission Tracks */}
      <section className="py-16 bg-slate-50 dark:bg-slate-900/60 border-b border-slate-200 dark:border-slate-800 text-start">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <SectionHeading
            align="center"
            kicker={copy.kicker}
            title={copy.tracksTitle}
            primaryColor={primaryColor}
            icon={<FileText size={14} />}
          />

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {copy.tracks.map((track, idx) => (
              <div
                key={idx}
                className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6 sm:p-7 flex flex-col justify-between"
              >
                <div>
                  <p
                    className="text-xs font-mono font-bold uppercase tracking-wider mb-2"
                    style={{ color: primaryColor }}
                  >
                    {track.code}
                  </p>
                  <h3 className="text-xl font-bold text-slate-900 dark:text-white mb-3">
                    {track.title}
                  </h3>
                  <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed mb-5">
                    {track.requirement}
                  </p>
                  <ul className="space-y-2.5 pt-4 border-t border-slate-100 dark:border-slate-800">
                    {track.documents.map((doc, dIdx) => (
                      <li
                        key={dIdx}
                        className="flex items-start gap-2 text-xs sm:text-sm text-slate-700 dark:text-slate-300"
                      >
                        <CheckCircle2
                          size={15}
                          style={{ color: primaryColor }}
                          className="shrink-0 mt-0.5"
                        />
                        <span>{doc}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 02. Four-Step Roadmap */}
      <section className="py-16 bg-white dark:bg-slate-950 border-b border-slate-200 dark:border-slate-800 text-start">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <SectionHeading
            align="center"
            kicker={copy.kicker}
            title={copy.stepsTitle}
            primaryColor={primaryColor}
            icon={<Sparkles size={14} />}
          />
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {copy.steps.map((s) => (
              <div
                key={s.step}
                className="p-6 rounded-2xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800"
              >
                <p
                  className="text-2xl font-bold font-mono tabular-nums mb-3"
                  style={{ color: primaryColor }}
                >
                  {s.step}
                </p>
                <h3 className="text-base font-bold text-slate-900 dark:text-white mb-2">
                  {s.title}
                </h3>
                <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                  {s.desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 03. Tuition Schedule & Interactive Scholarship Calculator */}
      <section className="py-16 bg-slate-50 dark:bg-slate-900/60 border-b border-slate-200 dark:border-slate-800 text-start">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
          <SectionHeading
            align="center"
            kicker={copy.kicker}
            title={copy.tuitionTitle}
            description={copy.tuitionDesc}
            primaryColor={primaryColor}
            icon={<Award size={14} />}
          />

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-8 items-start">
            {/* Official Tuition Matrix — Mobile Card View */}
            <div className="sm:hidden space-y-3">
              {copy.tuitionRows.map((row, idx) => (
                <div
                  key={idx}
                  className="p-4 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 space-y-2"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="text-sm font-bold text-slate-900 dark:text-white leading-snug">
                        {row[0]}
                      </p>
                      <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">{row[1]}</p>
                    </div>
                    <span
                      className="text-xs font-mono tabular-nums font-bold shrink-0"
                      style={{ color: primaryColor }}
                    >
                      {row[2]}
                    </span>
                  </div>
                  <div className="pt-2 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between gap-2 text-xs">
                    <span className="text-slate-500 dark:text-slate-400">{copy.tuitionHeaders[3]}</span>
                    <span className="font-semibold text-emerald-700 dark:text-emerald-400">
                      {row[3]}
                    </span>
                  </div>
                </div>
              ))}
            </div>

            {/* Official Tuition Matrix — Desktop Table */}
            <div className="hidden sm:block lg:col-span-7 overflow-x-auto rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900">
              <table className="w-full text-sm">
                <thead className="bg-slate-100/80 dark:bg-slate-800/70 border-b border-slate-200 dark:border-slate-800">
                  <tr>
                    {copy.tuitionHeaders.map((h, i) => (
                      <th
                        key={i}
                        className="py-3.5 px-5 text-start font-semibold text-slate-800 dark:text-slate-200"
                      >
                        {h}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {copy.tuitionRows.map((row, idx) => (
                    <tr key={idx}>
                      <td className="py-3.5 px-5 font-semibold text-slate-900 dark:text-white">
                        {row[0]}
                      </td>
                      <td className="py-3.5 px-5 text-slate-600 dark:text-slate-300">{row[1]}</td>
                      <td className="py-3.5 px-5 font-mono tabular-nums font-semibold text-slate-900 dark:text-white">
                        {row[2]}
                      </td>
                      <td className="py-3.5 px-5 text-slate-600 dark:text-slate-300">{row[3]}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Interactive Tuition & Scholarship Calculator */}
            <div className="lg:col-span-5 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5 sm:p-7 space-y-5">
              <div className="flex items-start gap-3">
                <div
                  className="w-9 h-9 rounded-xl flex items-center justify-center shrink-0"
                  style={{ backgroundColor: `${primaryColor}15`, color: primaryColor }}
                >
                  <Calculator size={18} />
                </div>
                <div>
                  <h3 className="text-lg font-bold text-slate-900 dark:text-white">
                    {copy.calculator.title}
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                    {copy.calculator.desc}
                  </p>
                </div>
              </div>

              <div className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                    {copy.calculator.facultyLabel}
                  </label>
                  <select
                    value={selectedCalcBandId}
                    onChange={(e) => setSelectedCalcBandId(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 text-xs sm:text-sm text-slate-900 dark:text-white focus:outline-none focus:border-[var(--color-primary)]"
                  >
                    {copy.calculator.options.map((opt) => (
                      <option key={opt.id} value={opt.id}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-2">
                    {copy.calculator.scholarshipLabel}
                  </label>
                  <div className="flex flex-wrap gap-1.5">
                    {copy.calculator.tiers.map((tier) => {
                      const active = selectedMeritPct === tier.pct;
                      return (
                        <button
                          key={tier.pct}
                          type="button"
                          onClick={() => setSelectedMeritPct(tier.pct)}
                          className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                            active
                              ? 'text-white'
                              : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
                          }`}
                          style={active ? { backgroundColor: primaryColor } : undefined}
                        >
                          {tier.label}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="pt-4 border-t border-slate-100 dark:border-slate-800 space-y-2.5 text-sm">
                  <div className="flex items-center justify-between text-slate-600 dark:text-slate-300">
                    <span>{copy.calculator.semesterFeeLabel}</span>
                    <span className="font-mono tabular-nums font-semibold">
                      ${baseSemester.toLocaleString()}
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-emerald-700 dark:text-emerald-400">
                    <span>{copy.calculator.waiverLabel}</span>
                    <span className="font-mono tabular-nums font-semibold">
                      -${waiverUsd.toLocaleString()}
                    </span>
                  </div>
                  <div className="pt-2 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between">
                    <span className="font-bold text-slate-900 dark:text-white">
                      {copy.calculator.netSemesterLabel}
                    </span>
                    <span
                      className="text-xl font-bold font-mono tabular-nums"
                      style={{ color: primaryColor }}
                    >
                      ${netSemester.toLocaleString()}
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
                    <span>{copy.calculator.netAnnualLabel}</span>
                    <span className="font-mono tabular-nums font-semibold">
                      ${netAnnual.toLocaleString()}
                    </span>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={scrollToForm}
                  className="w-full py-2.5 rounded-xl text-white text-xs sm:text-sm font-semibold hover:opacity-95 transition-opacity cursor-pointer"
                  style={{ backgroundColor: primaryColor }}
                >
                  {copy.calculator.applyWithTrackBtn}
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 04. Interactive Pre-Application Inquiry Form + Student Lookup */}
      <section
        ref={formRef}
        className="py-16 lg:py-20 bg-white dark:bg-slate-950 border-b border-slate-200 dark:border-slate-800 text-start"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
            <div className="lg:col-span-7 bg-slate-50 dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6 sm:p-8">
              <h2 className="font-uni-display text-2xl font-bold text-slate-900 dark:text-white mb-2">
                {copy.formTitle}
              </h2>
              <p className="text-sm text-slate-600 dark:text-slate-300 mb-6">{copy.formDesc}</p>

              {submittedRef ? (
                <div className="p-6 rounded-xl bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 space-y-4">
                  <div className="flex items-center gap-2.5 text-emerald-700 dark:text-emerald-400">
                    <CheckCircle2 size={20} />
                    <h3 className="text-lg font-bold">{copy.successTitle}</h3>
                  </div>
                  <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                    {copy.successDesc}
                  </p>
                  <div className="py-3 px-4 rounded-lg bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 flex items-center justify-between">
                    <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                      {copy.referenceLabel}
                    </span>
                    <span className="font-mono tabular-nums text-sm font-bold text-slate-900 dark:text-white">
                      {submittedRef}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={resetForm}
                    className="px-4 py-2.5 rounded-xl text-white text-xs font-semibold cursor-pointer"
                    style={{ backgroundColor: primaryColor }}
                  >
                    {copy.submitAnother}
                  </button>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                        {copy.fields.fullName}
                      </label>
                      <input
                        type="text"
                        value={fullName}
                        onChange={(e) => setFullName(e.target.value)}
                        className="w-full px-3.5 py-2.5 rounded-xl bg-white dark:bg-slate-950 border border-slate-300 dark:border-slate-700 text-sm text-slate-900 dark:text-white focus:outline-none focus:border-[var(--color-primary)]"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                        {copy.fields.email}
                      </label>
                      <input
                        type="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        className="w-full px-3.5 py-2.5 rounded-xl bg-white dark:bg-slate-950 border border-slate-300 dark:border-slate-700 text-sm text-slate-900 dark:text-white focus:outline-none focus:border-[var(--color-primary)]"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                        {copy.fields.phone}
                      </label>
                      <input
                        type="tel"
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        className="w-full px-3.5 py-2.5 rounded-xl bg-white dark:bg-slate-950 border border-slate-300 dark:border-slate-700 text-sm text-slate-900 dark:text-white focus:outline-none focus:border-[var(--color-primary)]"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                        {copy.fields.intake}
                      </label>
                      <select
                        value={intake}
                        onChange={(e) => setIntake(e.target.value)}
                        className="w-full px-3.5 py-2.5 rounded-xl bg-white dark:bg-slate-950 border border-slate-300 dark:border-slate-700 text-sm text-slate-900 dark:text-white focus:outline-none focus:border-[var(--color-primary)]"
                      >
                        {copy.intakeOptions.map((opt) => (
                          <option key={opt} value={opt}>
                            {opt}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                      {copy.fields.program}
                    </label>
                    <select
                      value={program}
                      onChange={(e) => setProgram(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl bg-white dark:bg-slate-950 border border-slate-300 dark:border-slate-700 text-sm text-slate-900 dark:text-white focus:outline-none focus:border-[var(--color-primary)]"
                    >
                      <option value="">{copy.fields.selectProgram}</option>
                      {allProgramOptions.map((opt, idx) => (
                        <option key={`${opt}-${idx}`} value={opt}>
                          {opt}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                      {copy.fields.statement}
                    </label>
                    <textarea
                      rows={3}
                      value={statement}
                      onChange={(e) => setStatement(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl bg-white dark:bg-slate-950 border border-slate-300 dark:border-slate-700 text-sm text-slate-900 dark:text-white focus:outline-none focus:border-[var(--color-primary)]"
                    />
                  </div>

                  {formError && (
                    <p className="text-xs font-medium text-rose-600 dark:text-rose-400 flex items-center gap-1.5">
                      <AlertCircle size={14} />
                      <span>{formError}</span>
                    </p>
                  )}

                  <button
                    type="submit"
                    className="w-full sm:w-auto px-6 py-3 rounded-xl text-white text-sm font-semibold hover:opacity-95 transition-opacity cursor-pointer"
                    style={{ backgroundColor: primaryColor }}
                  >
                    {copy.fields.submit}
                  </button>
                </form>
              )}
            </div>

            <div className="lg:col-span-5 p-5 sm:p-8 rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 space-y-5">
              <div className="flex items-center gap-3">
                <AcademicSeal
                  size={40}
                  primaryColor={primaryColor}
                  className="text-slate-800 dark:text-slate-200 shrink-0"
                />
                <h3 className="font-uni-display text-lg sm:text-xl font-bold text-slate-900 dark:text-white">
                  {copy.verifyBoxTitle}
                </h3>
              </div>
              <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                {copy.verifyBoxDesc}
              </p>
              <button
                type="button"
                onClick={() => onOpenLookup('')}
                className="w-full sm:w-auto px-5 py-3 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm font-semibold text-slate-800 dark:text-slate-100 hover:border-[var(--color-primary)] transition-colors cursor-pointer inline-flex items-center justify-center gap-2"
              >
                <Search size={15} style={{ color: primaryColor }} />
                <span>{copy.verifyBoxBtn}</span>
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* 05. Interactive Admissions FAQ Accordion */}
      <section className="py-16 bg-slate-50 dark:bg-slate-900/60 text-start">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <SectionHeading
            align="center"
            kicker={copy.kicker}
            title={copy.faqTitle}
            primaryColor={primaryColor}
            icon={<GraduationCap size={14} />}
          />

          <div className="space-y-3">
            {copy.faqs.map((item, idx) => {
              const isOpen = openFaqIdx === idx;
              return (
                <div
                  key={idx}
                  className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 overflow-hidden"
                >
                  <button
                    type="button"
                    onClick={() => setOpenFaqIdx(isOpen ? null : idx)}
                    aria-expanded={isOpen}
                    className="w-full px-6 py-4 text-start flex items-center justify-between gap-4 cursor-pointer hover:bg-slate-50/80 dark:hover:bg-slate-800/40 transition-colors"
                  >
                    <span className="text-sm sm:text-base font-bold text-slate-900 dark:text-white">
                      {item.q}
                    </span>
                    <ChevronDown
                      size={18}
                      className={`text-slate-500 shrink-0 transition-transform ${
                        isOpen ? 'rotate-180' : ''
                      }`}
                    />
                  </button>
                  {isOpen && (
                    <div className="px-6 pb-5 pt-1 text-sm text-slate-600 dark:text-slate-300 leading-relaxed border-t border-slate-100 dark:border-slate-800">
                      {item.a}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </section>
    </div>
  );
};
