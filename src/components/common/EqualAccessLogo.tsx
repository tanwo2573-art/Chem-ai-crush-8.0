/* © 2026 CHEM AI CRUSH 8.0 — Автор: Нұрахмет Таңшолпан Серікқызы. Барлық құқықтар қорғалған. */

import { useId } from 'react';

interface EqualAccessLogoProps {
  className?: string;
}

/**
 * «Тең мүмкіндіктер» инклюзивті білім беру орталығының түпнұсқа векторлық логотипі:
 * күлгін-көгілдір градиентті қолдаушы алақан және өзара байланысқан үш тұлға.
 */
export function EqualAccessLogo({ className = 'w-6 h-6' }: EqualAccessLogoProps) {
  const gradId = useId();

  return (
    <svg
      viewBox="0 0 48 48"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={gradId} x1="4" y1="42" x2="44" y2="6" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#4C1D95" />
          <stop offset="55%" stopColor="#0891B2" />
          <stop offset="100%" stopColor="#22D3EE" />
        </linearGradient>
      </defs>

      {/* Outer unity arc connecting learners */}
      <path
        d="M9.5 23.5C9.5 14.9 16 8 24 8C32 8 38.5 14.9 38.5 23.5"
        stroke={`url(#${gradId})`}
        strokeWidth="2.4"
        strokeLinecap="round"
        strokeDasharray="3.5 3.5"
        opacity="0.7"
      />

      {/* Left stylized figure */}
      <circle cx="13.5" cy="17" r="3" fill={`url(#${gradId})`} />
      <path
        d="M8.5 28.5C8.5 24.8 10.7 22.5 13.5 22.5C15.9 22.5 17.7 24.1 18.2 26.8"
        stroke={`url(#${gradId})`}
        strokeWidth="2.8"
        strokeLinecap="round"
      />

      {/* Right stylized figure */}
      <circle cx="34.5" cy="17" r="3" fill={`url(#${gradId})`} />
      <path
        d="M29.8 26.8C30.3 24.1 32.1 22.5 34.5 22.5C37.3 22.5 39.5 24.8 39.5 28.5"
        stroke={`url(#${gradId})`}
        strokeWidth="2.8"
        strokeLinecap="round"
      />

      {/* Center elevated stylized figure */}
      <circle cx="24" cy="13.5" r="3.6" fill={`url(#${gradId})`} />
      <path
        d="M17.5 27.5C17.8 23.2 20.4 20.5 24 20.5C27.6 20.5 30.2 23.2 30.5 27.5"
        stroke={`url(#${gradId})`}
        strokeWidth="3"
        strokeLinecap="round"
      />

      {/* Open supportive hand / cradling arc beneath */}
      <path
        d="M6.5 32.5C10.5 37.8 17.5 40.5 25.2 40.5C32.2 40.5 38.2 37.6 41.8 32.8C42.6 31.7 41.4 30.1 40 30.7L30.8 34.2C26.4 35.8 21.5 35.8 17.1 34.2L8.4 30.8C7 30.3 5.7 31.4 6.5 32.5Z"
        fill={`url(#${gradId})`}
      />
    </svg>
  );
}
