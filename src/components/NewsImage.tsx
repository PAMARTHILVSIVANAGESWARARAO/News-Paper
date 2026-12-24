import {useState} from 'react';
import {Newspaper} from 'lucide-react';
import type {ImageFilterMode} from '../types/news';
import {getImageFilterClass} from '../utils/format';

interface NewsImageProps {
  src?: string;
  alt: string;
  category: string;
  publisher?: string;
  aspectClass?: string;
  filterMode: ImageFilterMode;
  priority?: boolean;
}

export function NewsImage({
  src,
  alt,
  category,
  publisher,
  aspectClass = 'aspect-[16/10]',
  filterMode,
  priority = false,
}: NewsImageProps) {
  const [failed, setFailed] = useState(false);
  const [loaded, setLoaded] = useState(false);

  const showFallback = !src || failed;

  return (
    <div
      className={`relative w-full overflow-hidden bg-base-200 border border-base-300 ${aspectClass}`}
    >
      {showFallback ? (
        <div className="flex h-full w-full flex-col items-center justify-center gap-1.5 border-[6px] border-base-100 bg-base-200 p-4 text-center text-base-content/70 select-none">
          <div className="flex h-9 w-9 items-center justify-center border border-base-content/25">
            <Newspaper className="h-4 w-4 stroke-[1.5]" aria-hidden="true" />
          </div>
          <span className="mt-1 font-mono text-[10.5px] uppercase tracking-[0.16em]">
            {category || 'Dispatch'}
          </span>
          {publisher && (
            <span className="font-display text-sm italic text-base-content/55">
              {publisher}
            </span>
          )}
        </div>
      ) : (
        <>
          {!loaded && (
            <div
              className="skeleton absolute inset-0 h-full w-full rounded-none bg-base-200"
              aria-hidden="true"
            />
          )}
          <img
            src={src}
            alt={alt}
            loading={priority ? 'eager' : 'lazy'}
            decoding="async"
            referrerPolicy="no-referrer"
            onLoad={() => setLoaded(true)}
            onError={() => setFailed(true)}
            className={`h-full w-full object-cover object-center ${getImageFilterClass(
              filterMode,
            )} ${loaded ? 'opacity-100' : 'opacity-0'} group-hover:scale-[1.02]`}
          />
        </>
      )}
    </div>
  );
}
