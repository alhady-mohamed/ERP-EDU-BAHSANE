import React from 'react';

interface AcademicSealProps {
  size?: number;
  primaryColor?: string;
  className?: string;
}

export const AcademicSeal: React.FC<AcademicSealProps> = ({
  size = 56,
  primaryColor = '#1e3a8a',
  className = '',
}) => {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 120 120"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      className={className}
    >
      {/* Outer Charter Ring */}
      <circle
        cx="60"
        cy="60"
        r="55"
        stroke="currentColor"
        strokeOpacity="0.22"
        strokeWidth="1.5"
      />
      <circle
        cx="60"
        cy="60"
        r="49"
        stroke={primaryColor}
        strokeWidth="1.5"
        strokeDasharray="3 3"
      />

      {/* Crest Shield */}
      <path
        d="M34 32H86V62C86 79 60 91 60 91C60 91 34 79 34 62V32Z"
        fill={primaryColor}
        fillOpacity="0.1"
        stroke={primaryColor}
        strokeWidth="2"
        strokeLinejoin="round"
      />

      {/* Left & Right Laurel Branches */}
      <path
        d="M25 80C17 69 16 54 22 41M25 80C30 85 37 89 44 92M20 59C23 58 26 59 28 62M21 49C24 49 27 50 28 53M23 69C26 68 29 70 31 73"
        stroke={primaryColor}
        strokeWidth="1.75"
        strokeLinecap="round"
      />
      <path
        d="M95 80C103 69 104 54 98 41M95 80C90 85 83 89 76 92M100 59C97 58 94 59 92 62M99 49C96 49 93 50 92 53M97 69C94 68 91 70 89 73"
        stroke={primaryColor}
        strokeWidth="1.75"
        strokeLinecap="round"
      />

      {/* Classical Academic Torch / Pillars Star */}
      <path
        d="M60 22L62.2 27.2L67.8 27.6L63.4 31.2L64.8 36.6L60 33.6L55.2 36.6L56.6 31.2L52.2 27.6L57.8 27.2L60 22Z"
        fill={primaryColor}
      />

      {/* Open Tome / Book Inside Crest */}
      <path
        d="M44 50C49 48 55 49 60 52C65 49 71 48 76 50V71C71 69 65 70 60 73C55 70 49 69 44 71V50Z"
        fill="currentColor"
        fillOpacity="0.06"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinejoin="round"
      />
      <line
        x1="60"
        y1="52"
        x2="60"
        y2="73"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinecap="round"
      />

      {/* Bottom Scroll Year Marker */}
      <path
        d="M42 98H78"
        stroke="currentColor"
        strokeOpacity="0.4"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
    </svg>
  );
};
