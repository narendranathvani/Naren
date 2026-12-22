import { useState } from 'react';

interface AvatarPortraitProps {
  src: string;
  alt: string;
  name: string;
  accentColor: string;
  className?: string;
}

export function AvatarPortrait({
  src,
  alt,
  name,
  accentColor,
  className = '',
}: AvatarPortraitProps) {
  const [failed, setFailed] = useState(false);

  if (failed) {
    return (
      <div
        className={`flex items-center justify-center font-display font-extrabold text-white select-none ${className}`}
        style={{ backgroundColor: accentColor }}
        aria-label={alt}
      >
        {name.slice(0, 1).toUpperCase()}
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={`object-cover object-top ${className}`}
    />
  );
}
