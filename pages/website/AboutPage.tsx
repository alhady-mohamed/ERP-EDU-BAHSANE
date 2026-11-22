import React from 'react';
import { ArrowRight, Award, Landmark, Compass, ShieldCheck } from 'lucide-react';
import { Faculty } from '../../types';
import { UniversitySiteCopy, UniversityPageId, UNIVERSITY_MEDIA } from './universityContent';
import { UniversityImage } from './UniversityImage';
import { AcademicSeal } from './AcademicSeal';
import { SectionHeading } from './SectionHeading';

interface AboutPageProps {
  copy: UniversitySiteCopy['about'];
  primaryColor: string;
  isRTL: boolean;
  faculties: Faculty[];
  onNavigate: (page: UniversityPageId) => void;
}

export const AboutPage: React.FC<AboutPageProps> = ({
  copy,
  primaryColor,
  isRTL,
  faculties,
  onNavigate,
}) => {
  return (
    <div>
      {/* Page Intro */}
      <section className="pt-12 pb-14 border-b border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col items-center text-center">
          <AcademicSeal
            size={64}
            primaryColor={primaryColor}
            className="text-slate-800 dark:text-slate-200 mb-4"
          />
          <div className="w-full [&>div]:mb-0">
            <SectionHeading
              as="h1"
              align="center"
              kicker={copy.kicker}
              title={copy.title}
              description={copy.subtitle}
              primaryColor={primaryColor}
              icon={<Landmark size={14} />}
            />
          </div>
        </div>
      </section>

      {/* Rector / President's Message + Auditorium Visual */}
      <section className="py-16 lg:py-20 bg-slate-50 dark:bg-slate-900/60 border-b border-slate-200 dark:border-slate-800 text-start">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
            <div className="lg:col-span-6">
              <div className="h-full rounded-2xl overflow-hidden border border-slate-200 dark:border-slate-800">
                <UniversityImage
                  src={UNIVERSITY_MEDIA.convocationHall}
                  alt={copy.rectorTitle}
                  aspectClassName="aspect-[4/3] lg:aspect-auto lg:h-full lg:min-h-[380px]"
                  fallbackTitle={copy.rectorTitle}
                />
              </div>
            </div>

            <div className="lg:col-span-6 flex flex-col justify-center">
              <p
                className="text-xs font-semibold uppercase tracking-wider mb-2"
                style={{ color: primaryColor }}
              >
                {copy.rectorKicker}
              </p>
              <h2
                className="font-uni-display text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white tracking-tight mb-5"
                style={{ textWrap: 'balance' }}
              >
                {copy.rectorTitle}
              </h2>
              <div className="space-y-4 text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed mb-6">
                {copy.rectorMessage.map((para, idx) => (
                  <p key={idx}>{para}</p>
                ))}
              </div>
              <div className="pt-5 border-t border-slate-200 dark:border-slate-800 flex items-center gap-3">
                <AcademicSeal
                  size={36}
                  primaryColor={primaryColor}
                  className="text-slate-700 dark:text-slate-300 shrink-0"
                />
                <div>
                  <p className="text-sm font-bold text-slate-900 dark:text-white">
                    {copy.rectorName}
                  </p>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                    {copy.rectorRole}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Founding Pillars */}
      <section className="py-16 lg:py-20 bg-white dark:bg-slate-950 border-b border-slate-200 dark:border-slate-800 text-start">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <SectionHeading
            align="center"
            kicker={copy.kicker}
            title={copy.pillarsTitle}
            primaryColor={primaryColor}
            icon={<Compass size={14} />}
          />

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {copy.pillars.map((pillar, idx) => (
              <div
                key={idx}
                className="p-6 sm:p-7 rounded-2xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800"
              >
                <p
                  className="text-xs font-mono font-bold mb-2"
                  style={{ color: primaryColor }}
                >
                  {pillar.index}
                </p>
                <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-2">
                  {pillar.title}
                </h3>
                <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                  {pillar.desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Leadership & Academic Governance */}
      <section className="py-16 lg:py-20 bg-slate-50 dark:bg-slate-900/60 border-b border-slate-200 dark:border-slate-800 text-start">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <SectionHeading
            align="center"
            kicker={copy.kicker}
            title={copy.governanceTitle}
            description={copy.governanceDesc}
            primaryColor={primaryColor}
            icon={<ShieldCheck size={14} />}
          />

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-10">
            {copy.offices.map((item, idx) => (
              <div
                key={idx}
                className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800"
              >
                <p className="text-xs font-semibold mb-1" style={{ color: primaryColor }}>
                  {item.office}
                </p>
                <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-2">
                  {item.holder}
                </h3>
                <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                  {item.mandate}
                </p>
              </div>
            ))}
          </div>

          {faculties.length > 0 && (
            <div className="p-5 sm:p-8 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
              <div className="flex flex-wrap items-center justify-between gap-3 sm:gap-4 mb-5">
                <h3 className="text-base font-bold text-slate-900 dark:text-white">
                  {copy.facultyCouncilTitle}
                </h3>
                <button
                  type="button"
                  onClick={() => onNavigate('academics')}
                  className="text-xs font-semibold inline-flex items-center gap-1 hover:underline cursor-pointer"
                  style={{ color: primaryColor }}
                >
                  <span>{copy.academicsDirectoryBtn}</span>
                  <ArrowRight size={13} className={isRTL ? 'rotate-180' : ''} />
                </button>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {faculties.map((f) => (
                  <div
                    key={f.id}
                    className="py-3 border-t border-slate-100 dark:border-slate-800"
                  >
                    <p className="text-xs font-mono text-slate-500 dark:text-slate-400">{f.code}</p>
                    <p className="text-sm font-semibold text-slate-900 dark:text-white mt-0.5">
                      {f.name}
                    </p>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                      {f.dean || copy.defaultDean}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </section>

      {/* Accreditation & Benchmarks */}
      <section className="py-16 lg:py-20 bg-white dark:bg-slate-950 text-start">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <SectionHeading
            align="center"
            kicker={copy.kicker}
            title={copy.accreditationTitle}
            description={copy.accreditationBody}
            primaryColor={primaryColor}
            icon={<Award size={14} />}
          />

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {copy.benchmarks.map((b, idx) => (
              <div
                key={idx}
                className="p-6 rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900"
              >
                <p
                  className="text-3xl font-bold font-mono tabular-nums mb-2"
                  style={{ color: primaryColor }}
                >
                  {b.metric}
                </p>
                <p className="text-sm font-bold text-slate-900 dark:text-white">{b.label}</p>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">{b.context}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
};
