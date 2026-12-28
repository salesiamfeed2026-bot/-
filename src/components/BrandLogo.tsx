import { useState } from 'react';
import { BRAND_LOGO_URL } from '../data/recruitment';

interface BrandLogoProps {
  size?: 'sm' | 'md';
}

export function BrandLogo({ size = 'md' }: BrandLogoProps) {
  const [failed, setFailed] = useState(false);
  const dims = size === 'sm' ? 'w-10 h-10' : 'w-11 h-11 md:w-12 md:h-12';

  if (failed) {
    return (
      <div
        className={`${dims} rounded-full bg-light-primary border border-light-outline-variant shrink-0 flex items-center justify-center text-light-secondary-container`}
        role="img"
        aria-label="โลโก้ไก่นำโชค"
      >
        <svg viewBox="0 0 40 40" className="w-7 h-7" fill="none" aria-hidden="true">
          <circle cx="20" cy="20" r="18" stroke="currentColor" strokeWidth="1.5" strokeOpacity="0.4" />
          <path
            d="M20 9c2.8 0 4.5 2 4.5 4.2 0 1.3-.5 2.2-1.1 2.9 2.5 1.1 4.1 3.7 4.1 6.7 0 4.3-3.2 7.7-7.5 7.7s-7.5-3.4-7.5-7.7c0-3 1.6-5.6 4.1-6.7-.6-.7-1.1-1.6-1.1-2.9C15.5 11 17.2 9 20 9Z"
            fill="currentColor"
          />
          <path d="M18.2 14.5h3.6L20 17.5l-1.8-3Z" fill="#A1000C" />
          <circle cx="17.8" cy="12.6" r="1" fill="#A1000C" />
          <circle cx="22.2" cy="12.6" r="1" fill="#A1000C" />
        </svg>
      </div>
    );
  }

  return (
    <img
      src={BRAND_LOGO_URL}
      alt="โลโก้ไก่นำโชค"
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={`${dims} rounded-full object-cover border border-light-outline-variant shrink-0 bg-light-surface-container-low`}
    />
  );
}
