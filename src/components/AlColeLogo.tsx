import React from 'react';

interface AlColeLogoProps {
  size?: 'sm' | 'md' | 'lg';
}

export const AlColeLogo: React.FC<AlColeLogoProps> = ({ size = 'md' }) => {
  const dimensions =
    size === 'sm'
      ? 'w-10 h-10 rounded-[13px]'
      : size === 'lg'
        ? 'w-[74px] h-[74px] rounded-[24px]'
        : 'w-11 h-11 rounded-[15px]';

  const iconSize = size === 'sm' ? 'w-5 h-5' : size === 'lg' ? 'w-9 h-9' : 'w-6 h-6';

  const dotSize =
    size === 'lg'
      ? '-top-1.5 -right-1.5 w-5 h-5 border-[3px] ring-4 ring-rose-100/75'
      : '-top-1 -right-1 w-3 h-3 border-2';

  return (
    <div
      className={`alcole-squircle relative -rotate-6 flex items-center justify-center shrink-0 ${dimensions}`}
      aria-hidden="true"
    >
      <span
        className={`absolute rounded-full bg-[#E11D48] border-white shadow-xs ${dotSize}`}
      />
      <svg
        className={`${iconSize} text-white rotate-6`}
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.35"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M12 3.2l7.2 3.1v5.6c0 4.8-3.1 8.4-7.2 9.7-4.1-1.3-7.2-4.9-7.2-9.7V6.3L12 3.2z" />
        <line x1="12" y1="8.7" x2="12" y2="12.7" />
        <circle cx="12" cy="15.9" r="1.15" fill="currentColor" stroke="none" />
      </svg>
    </div>
  );
};
