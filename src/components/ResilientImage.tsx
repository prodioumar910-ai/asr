import { useState } from 'react';
import { CarFront } from 'lucide-react';

interface ResilientImageProps {
  src: string;
  alt: string;
  className?: string;
  loading?: 'lazy' | 'eager';
  fallbackLabel?: string;
}

export function ResilientImage({
  src,
  alt,
  className = '',
  loading = 'lazy',
  fallbackLabel = 'ASR Automobile',
}: ResilientImageProps) {
  const [hasError, setHasError] = useState(false);

  if (hasError || !src) {
    return (
      <div
        role="img"
        aria-label={alt}
        className={`flex flex-col items-center justify-center bg-gradient-to-br from-[#F5F7F9] via-white to-[#E8EDF1] text-[#18212B] p-6 ${className}`}
      >
        <div className="w-12 h-12 flex items-center justify-center border border-[#65B9F2]/40 bg-white mb-3">
          <CarFront className="w-6 h-6 text-[#1675C5]" strokeWidth={1.5} aria-hidden="true" />
        </div>
        <span className="font-display text-xs tracking-[0.2em] text-[#12518A] text-center">
          {fallbackLabel}
        </span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      loading={loading}
      referrerPolicy="no-referrer"
      onError={() => setHasError(true)}
      className={className}
    />
  );
}
