import React from 'react';

interface BrandLogoProps {
  size?: number;
  className?: string;
}

/**
 * Emblème géométrique Atlas Carbone (Énergies & Mécatronique) :
 * couronne dentée mécatronique à 6 lobes (#f6cd82), noyau de précision (#cfe3b2)
 * et impulsion énergétique centrale (#1d1b18), avec ombre tactile encre.
 */
export const GEAR_PATH =
  'M 11.91 5.41 L 12.66 2.09 L 18.14 2.09 L 18.89 5.41 ' +
  'A 10.2 10.2 0 0 1 21.96 7.19 L 25.21 6.17 L 27.95 10.92 L 25.44 13.23 ' +
  'A 10.2 10.2 0 0 1 25.44 16.77 L 27.95 19.08 L 25.21 23.83 L 21.96 22.81 ' +
  'A 10.2 10.2 0 0 1 18.89 24.59 L 18.14 27.91 L 12.66 27.91 L 11.91 24.59 ' +
  'A 10.2 10.2 0 0 1 8.84 22.81 L 5.59 23.83 L 2.85 19.08 L 5.36 16.77 ' +
  'A 10.2 10.2 0 0 1 5.36 13.23 L 2.85 10.92 L 5.59 6.17 L 8.84 7.19 ' +
  'A 10.2 10.2 0 0 1 11.91 5.41 Z';

export const BOLT_PATH =
  'M 16.65 9.2 L 11.35 15.65 L 15.05 15.65 L 14.15 20.8 L 19.45 14.35 L 15.75 14.35 Z';

export const BrandLogo: React.FC<BrandLogoProps> = ({ size = 28, className = '' }) => {
  return (
    <svg
      viewBox="0 0 32 32"
      width={size}
      height={size}
      aria-hidden="true"
      className={`shrink-0 ${className}`}
    >
      {/* Ombre tactile signature */}
      <path d={GEAR_PATH} transform="translate(1.4 1.8)" fill="var(--shadow-color)" />

      {/* Couronne mécatronique à 6 dents */}
      <path
        d={GEAR_PATH}
        fill="#f6cd82"
        stroke="#1d1b18"
        strokeWidth={1.6}
        strokeLinejoin="round"
      />

      {/* Noyau énergétique / durabilité */}
      <circle
        cx={15.4}
        cy={15.0}
        r={7.1}
        fill="#cfe3b2"
        stroke="#1d1b18"
        strokeWidth={1.45}
      />

      {/* Impulsion énergétique */}
      <path d={BOLT_PATH} fill="#1d1b18" strokeLinejoin="round" />
    </svg>
  );
};
