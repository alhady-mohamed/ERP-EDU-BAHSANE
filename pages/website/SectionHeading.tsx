import React from 'react';

interface SectionHeadingProps {
  kicker: string;
  title: string;
  description?: string;
  primaryColor: string;
  icon?: React.ReactNode;
  action?: React.ReactNode;
  as?: 'h1' | 'h2';
  align?: 'start' | 'center';
}

export const SectionHeading: React.FC<SectionHeadingProps> = ({
  kicker,
  title,
  description,
  primaryColor,
  icon,
  action,
  as = 'h2',
  align = 'start',
}) => {
  const HeadingTag = as;
  const isCentered = align === 'center';

  if (isCentered) {
    return (
      <div className="flex flex-col items-center text-center mb-8 sm:mb-10 lg:mb-12">
        <div className="max-w-3xl mx-auto flex flex-col items-center">
          {/* Symmetrical Academic Kicker */}
          <div className="inline-flex flex-wrap items-center justify-center gap-2 text-[11px] sm:text-xs font-bold tracking-[0.14em] sm:tracking-[0.16em] uppercase text-slate-600 dark:text-slate-300 mb-3">
            <span
              className="hidden sm:inline-block h-px w-6 opacity-60"
              style={{ backgroundColor: primaryColor }}
              aria-hidden="true"
            />
            {icon && (
              <span
                className="w-6 h-6 rounded-md flex items-center justify-center shrink-0"
                style={{
                  backgroundColor: `${primaryColor}16`,
                  color: primaryColor,
                }}
              >
                {icon}
              </span>
            )}
            <span>{kicker}</span>
            <span
              className="hidden sm:inline-block h-px w-6 opacity-60"
              style={{ backgroundColor: primaryColor }}
              aria-hidden="true"
            />
          </div>

          <HeadingTag
            className={`font-uni-display font-bold text-slate-900 dark:text-white tracking-tight ${
              as === 'h1'
                ? 'text-3xl sm:text-4xl lg:text-5xl leading-[1.1]'
                : 'text-2xl sm:text-3xl lg:text-[2.5rem] leading-[1.15]'
            }`}
            style={{ textWrap: 'balance' }}
          >
            {title}
          </HeadingTag>

          {/* Centered Classical Architectural Flourish */}
          <div className="mt-4 flex items-center justify-center gap-2" aria-hidden="true">
            <span className="h-px w-12 bg-slate-300 dark:bg-slate-700" />
            <span
              className="h-1 w-10 rounded-full"
              style={{ backgroundColor: primaryColor }}
            />
            <span className="h-px w-12 bg-slate-300 dark:bg-slate-700" />
          </div>

          {description && (
            <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 mt-4 leading-relaxed max-w-2xl mx-auto">
              {description}
            </p>
          )}
        </div>

        {action && <div className="mt-6 shrink-0">{action}</div>}
      </div>
    );
  }

  return (
    <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10 lg:mb-12 text-start">
      <div className="max-w-3xl">
        <div className="inline-flex items-center gap-2 text-xs font-semibold tracking-wider uppercase text-slate-600 dark:text-slate-400 mb-3">
          {icon && (
            <span
              className="w-6 h-6 rounded-md flex items-center justify-center shrink-0"
              style={{
                backgroundColor: `${primaryColor}14`,
                color: primaryColor,
              }}
            >
              {icon}
            </span>
          )}
          <span>{kicker}</span>
        </div>

        <HeadingTag
          className={`font-uni-display font-bold text-slate-900 dark:text-white tracking-tight ${
            as === 'h1'
              ? 'text-3xl sm:text-4xl lg:text-5xl leading-[1.1]'
              : 'text-2xl sm:text-3xl lg:text-4xl leading-[1.15]'
          }`}
          style={{ textWrap: 'balance' }}
        >
          {title}
        </HeadingTag>

        {/* Subtle Architectural Rule */}
        <div className="mt-4 flex items-center gap-2" aria-hidden="true">
          <span
            className="h-0.5 w-12 rounded-full"
            style={{ backgroundColor: primaryColor }}
          />
          <span className="h-px w-20 bg-slate-200 dark:bg-slate-800" />
        </div>

        {description && (
          <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 mt-4 leading-relaxed max-w-2xl">
            {description}
          </p>
        )}
      </div>

      {action && <div className="self-start md:self-auto shrink-0">{action}</div>}
    </div>
  );
};
