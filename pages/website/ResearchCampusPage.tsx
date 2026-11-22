import React, { useState } from 'react';
import { Microscope, BookOpen, Compass } from 'lucide-react';
import { UniversitySiteCopy, UNIVERSITY_MEDIA } from './universityContent';
import { UniversityImage } from './UniversityImage';
import { SectionHeading } from './SectionHeading';

interface ResearchCampusPageProps {
  copy: UniversitySiteCopy['research'];
  primaryColor: string;
}

type ResearchTab = 'institutes' | 'library' | 'campusLife';

export const ResearchCampusPage: React.FC<ResearchCampusPageProps> = ({ copy, primaryColor }) => {
  const [activeTab, setActiveTab] = useState<ResearchTab>('institutes');

  return (
    <div>
      {/* Header + Sub-tabs */}
      <section className="pt-12 pb-10 border-b border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col items-center text-center">
          <div className="w-full [&>div]:mb-6">
            <SectionHeading
              as="h1"
              align="center"
              kicker={copy.kicker}
              title={copy.title}
              description={copy.subtitle}
              primaryColor={primaryColor}
              icon={<Microscope size={14} />}
            />
          </div>

          <div className="w-full sm:w-auto inline-flex flex-wrap justify-center gap-1 p-1 rounded-xl bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
            {(
              [
                { id: 'institutes', label: copy.tabs.institutes, icon: <Microscope size={14} /> },
                { id: 'library', label: copy.tabs.library, icon: <BookOpen size={14} /> },
                { id: 'campusLife', label: copy.tabs.campusLife, icon: <Compass size={14} /> },
              ] as const
            ).map((tab) => {
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex-1 sm:flex-initial px-3 sm:px-4 py-2 rounded-lg text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer inline-flex items-center justify-center gap-1.5 sm:gap-2 ${
                    active
                      ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-xs'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  <span style={active ? { color: primaryColor } : undefined}>{tab.icon}</span>
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* Active Tab Content */}
      {activeTab === 'institutes' && (
        <section className="py-16 bg-slate-50 dark:bg-slate-900/60 text-start">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
              <div className="lg:col-span-6 grid grid-cols-1 gap-4">
                <div className="rounded-2xl overflow-hidden border border-slate-200 dark:border-slate-800">
                  <UniversityImage
                    src={UNIVERSITY_MEDIA.researchLab}
                    alt={copy.tabs.institutes}
                    aspectClassName="aspect-[16/10]"
                    fallbackTitle={copy.tabs.institutes}
                  />
                </div>
                <div className="grid grid-cols-2 gap-3 sm:gap-4">
                  <div className="rounded-xl overflow-hidden border border-slate-200 dark:border-slate-800">
                    <UniversityImage
                      src={UNIVERSITY_MEDIA.medicalTraining}
                      alt={copy.institutes[1]?.name || copy.tabs.institutes}
                      aspectClassName="aspect-[4/3]"
                      fallbackTitle={copy.institutes[1]?.name || copy.tabs.institutes}
                    />
                  </div>
                  <div className="rounded-xl overflow-hidden border border-slate-200 dark:border-slate-800">
                    <UniversityImage
                      src={UNIVERSITY_MEDIA.engineeringStudio}
                      alt={copy.institutes[2]?.name || copy.tabs.institutes}
                      aspectClassName="aspect-[4/3]"
                      fallbackTitle={copy.institutes[2]?.name || copy.tabs.institutes}
                    />
                  </div>
                </div>
              </div>

              <div className="lg:col-span-6 grid grid-cols-1 gap-4">
                {copy.institutes.map((inst) => (
                  <div
                    key={inst.code}
                    className="p-4 sm:p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800"
                  >
                    <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400 mb-1.5">
                      <span className="font-mono font-bold" style={{ color: primaryColor }}>
                        {inst.code}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span>{inst.publications}</span>
                    </div>
                    <h2 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white mb-1.5">
                      {inst.name}
                    </h2>
                    <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed mb-2">
                      {inst.focus}
                    </p>
                    <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                      {copy.directorLabel}: <span className="text-slate-800 dark:text-slate-200">{inst.lead}</span>
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>
      )}

      {activeTab === 'library' && (
        <section className="py-16 bg-slate-50 dark:bg-slate-900/60 text-start">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-stretch">
              <div className="lg:col-span-6 flex flex-col justify-center">
                <h2 className="font-uni-display text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white mb-4">
                  {copy.libraryTitle}
                </h2>
                <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed mb-8">
                  {copy.libraryDesc}
                </p>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {copy.libraryHighlights.map((item, idx) => (
                    <div
                      key={idx}
                      className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800"
                    >
                      <p
                        className="text-2xl font-bold font-mono tabular-nums mb-1"
                        style={{ color: primaryColor }}
                      >
                        {item.value}
                      </p>
                      <p className="text-sm font-bold text-slate-900 dark:text-white">{item.label}</p>
                      <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">{item.detail}</p>
                    </div>
                  ))}
                </div>
              </div>

              <div className="lg:col-span-6 rounded-2xl overflow-hidden border border-slate-200 dark:border-slate-800">
                <UniversityImage
                  src={UNIVERSITY_MEDIA.libraryHall}
                  alt={copy.libraryTitle}
                  aspectClassName="aspect-[4/3] lg:aspect-auto lg:h-full"
                  fallbackTitle={copy.libraryTitle}
                />
              </div>
            </div>
          </div>
        </section>
      )}

      {activeTab === 'campusLife' && (
        <section className="py-16 bg-slate-50 dark:bg-slate-900/60 text-start">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-stretch">
              <div className="lg:col-span-6 rounded-2xl overflow-hidden border border-slate-200 dark:border-slate-800">
                <UniversityImage
                  src={UNIVERSITY_MEDIA.campusStudents}
                  alt={copy.campusTitle}
                  aspectClassName="aspect-[4/3] lg:aspect-auto lg:h-full"
                  fallbackTitle={copy.campusTitle}
                />
              </div>

              <div className="lg:col-span-6 flex flex-col justify-center">
                <h2 className="font-uni-display text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white mb-3">
                  {copy.campusTitle}
                </h2>
                <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed mb-6">
                  {copy.campusDesc}
                </p>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {copy.societies.map((soc, idx) => (
                    <div
                      key={idx}
                      className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800"
                    >
                      <p className="text-xs font-semibold mb-1" style={{ color: primaryColor }}>
                        {soc.category}
                      </p>
                      <h3 className="text-base font-bold text-slate-900 dark:text-white mb-1.5">
                        {soc.title}
                      </h3>
                      <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                        {soc.desc}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </section>
      )}
    </div>
  );
};
