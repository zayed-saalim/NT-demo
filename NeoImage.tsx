import React, { useState } from 'react';
import { Package } from 'lucide-react';

interface NeoImageProps {
  src?: string;
  alt: string;
  className?: string;
  fallbackLabel?: string;
  dark?: boolean;
}

export const NeoImage: React.FC<NeoImageProps> = ({
  src,
  alt,
  className = '',
  fallbackLabel,
  dark = false,
}) => {
  const [failed, setFailed] = useState(false);

  if (!src || failed) {
    return (
      <div
        className={`flex flex-col items-center justify-center gap-2 select-none ${
          dark ? 'bg-[#23262C] text-[#AEB5BF]' : 'bg-[#EAECEF] text-[#616773]'
        } ${className}`}
        role="img"
        aria-label={alt}
      >
        <Package className="w-7 h-7 opacity-50" strokeWidth={1.5} />
        <span className="text-xs font-medium tracking-wide px-4 text-center truncate max-w-full">
          {fallbackLabel || alt}
        </span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={className}
    />
  );
};
