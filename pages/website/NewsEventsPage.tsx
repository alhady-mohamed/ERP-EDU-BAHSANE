import React, { useState, useMemo } from 'react';
import { ArrowRight, Newspaper } from 'lucide-react';
import { UniversitySiteCopy, UniversityNewsItem } from './universityContent';
import { UniversityImage } from './UniversityImage';
import { SectionHeading } from './SectionHeading';

interface NewsEventsPageProps {
  copy: UniversitySiteCopy['news'];
  primaryColor: string;
  isRTL: boolean;
  onOpenNewsItem: (item: UniversityNewsItem) => void;
}

type NewsFilter = 'all' | 'announcements' | 'research' | 'events' | 'calendar';

export const NewsEventsPage: React.FC<NewsEventsPageProps> = ({
  copy,
  primaryColor,
  isRTL,
  onOpenNewsItem,
}) => {
  const [filter, setFilter] = useState<NewsFilter>('all');

  const filteredItems = useMemo(() => {
    if (filter === 'all') return copy.items;
    return copy.items.filter((item) => item.category === filter);
  }, [copy.items, filter]);

  return (
    <div>
      {/* Header & Category Filters */}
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
              icon={<Newspaper size={14} />}
            />
          </div>

          <div className="max-w-full inline-flex flex-wrap justify-center gap-1 p-1 rounded-xl bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
            {(
              [
                { id: 'all', label: copy.filters.all },
                { id: 'announcements', label: copy.filters.announcements },
                { id: 'research', label: copy.filters.research },
                { id: 'events', label: copy.filters.events },
                { id: 'calendar', label: copy.filters.calendar },
              ] as const
            ).map((btn) => {
              const active = filter === btn.id;
              return (
                <button
                  key={btn.id}
                  type="button"
                  onClick={() => setFilter(btn.id)}
                  className={`px-3.5 py-2 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    active
                      ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-xs'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  {btn.label}
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* Gazette Articles Grid */}
      <section className="py-16 bg-slate-50 dark:bg-slate-900/60 text-start">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {filteredItems.map((item) => (
              <article
                key={item.id}
                onClick={() => onOpenNewsItem(item)}
                className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 overflow-hidden flex flex-col cursor-pointer hover:border-slate-300 dark:hover:border-slate-700 transition-colors"
              >
                <UniversityImage
                  src={item.image}
                  alt={item.imageAlt}
                  aspectClassName="aspect-[16/9]"
                  fallbackTitle={item.title}
                />
                <div className="p-6 sm:p-7 flex-1 flex flex-col justify-between">
                  <div>
                    <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400 mb-2.5">
                      <span className="font-semibold" style={{ color: primaryColor }}>
                        {item.categoryLabel}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span>{item.date}</span>
                      <span aria-hidden="true">·</span>
                      <span>{item.office}</span>
                    </div>
                    <h2 className="font-uni-display text-xl sm:text-2xl font-bold text-slate-900 dark:text-white leading-snug mb-3">
                      {item.title}
                    </h2>
                    <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed mb-5">
                      {item.excerpt}
                    </p>
                  </div>

                  <div className="pt-4 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs">
                    <span className="text-slate-500 dark:text-slate-400">
                      {item.location || item.office}
                    </span>
                    <span
                      className="font-semibold inline-flex items-center gap-1 shrink-0"
                      style={{ color: primaryColor }}
                    >
                      <span>{copy.readBtn}</span>
                      <ArrowRight size={13} className={isRTL ? 'rotate-180' : ''} />
                    </span>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
};
