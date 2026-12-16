import { useState } from 'react';
import { Compass } from 'lucide-react';

interface MediaImageProps {
  src?: string | null;
  alt: string;
  className?: string;
  fallbackLabel?: string;
  fallbackSubtitle?: string;
  aspectClass?: string;
}

export function MediaImage({
  src,
  alt,
  className = '',
  fallbackLabel,
  fallbackSubtitle,
  aspectClass = 'aspect-[4/3]',
}: MediaImageProps) {
  const [failed, setFailed] = useState(false);

  if (!src || failed) {
    return (
      <div
        className={`${aspectClass} ${className} relative flex flex-col justify-between overflow-hidden bg-[#183153] p-6 text-white`}
        role="img"
        aria-label={alt}
      >
        <div className="flex items-center justify-between text-xs tracking-wide text-white/70">
          <span>Cultural Bridge Global</span>
          <Compass className="h-4 w-4 text-white/60" aria-hidden="true" />
        </div>
        <div className="mt-auto">
          {fallbackSubtitle && (
            <p className="mb-1.5 text-xs text-white/75">{fallbackSubtitle}</p>
          )}
          <p className="font-display text-lg leading-snug text-white">
            {fallbackLabel || alt}
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className={`${aspectClass} ${className} overflow-hidden bg-[#EAE7E0]`}>
      <img
        src={src}
        alt={alt}
        referrerPolicy="no-referrer"
        onError={() => setFailed(true)}
        className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.02]"
      />
    </div>
  );
}
