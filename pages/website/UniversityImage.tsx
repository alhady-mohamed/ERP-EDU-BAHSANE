import React, { useState } from 'react';
import { GraduationCap } from 'lucide-react';

interface UniversityImageProps {
  src: string;
  alt: string;
  className?: string;
  aspectClassName?: string;
  fallbackTitle?: string;
}

export const UniversityImage: React.FC<UniversityImageProps> = ({
  src,
  alt,
  className = '',
  aspectClassName = 'aspect-[4/3]',
  fallbackTitle,
}) => {
  const [hasError, setHasError] = useState(false);

  if (hasError || !src) {
    return (
      <div
        className={`${aspectClassName} w-full bg-gradient-to-br from-slate-100 via-slate-200/70 to-slate-100 dark:from-slate-800 dark:via-slate-900 dark:to-slate-800 flex flex-col items-center justify-center p-6 text-center border border-slate-200 dark:border-slate-800 ${className}`}
        role="img"
        aria-label={alt}
      >
        <div className="w-12 h-12 rounded-xl bg-white/90 dark:bg-slate-800/90 border border-slate-200 dark:border-slate-700 flex items-center justify-center text-[var(--color-primary)] mb-3">
          <GraduationCap size={24} />
        </div>
        <p className="text-xs font-semibold text-slate-600 dark:text-slate-300 max-w-xs">
          {fallbackTitle || alt}
        </p>
      </div>
    );
  }

  return (
    <div className={`${aspectClassName} w-full overflow-hidden bg-slate-100 dark:bg-slate-900 ${className}`}>
      <img
        src={src}
        alt={alt}
        referrerPolicy="no-referrer"
        onError={() => setHasError(true)}
        className="w-full h-full object-cover"
      />
    </div>
  );
};
