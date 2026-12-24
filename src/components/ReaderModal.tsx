import {useEffect} from 'react';
import {
  ArrowUpRight,
  Bookmark,
  BookmarkCheck,
  Link2,
  X,
} from 'lucide-react';
import type {ImageFilterMode, NormalizedStory} from '../types/news';
import {
  formatDeckSummary,
  formatStoryDateTime,
  getStoryByline,
  sanitizeExternalUrl,
} from '../utils/format';
import {NewsImage} from './NewsImage';

interface ReaderModalProps {
  story: NormalizedStory | null;
  isSaved: boolean;
  filterMode: ImageFilterMode;
  onClose: () => void;
  onOpenExternal: (story: NormalizedStory, overrideUrl?: string) => void;
  onToggleSave: (story: NormalizedStory) => void;
  onCopyLink: (story: NormalizedStory) => void;
}

export function ReaderModal({
  story,
  isSaved,
  filterMode,
  onClose,
  onOpenExternal,
  onToggleSave,
  onCopyLink,
}: ReaderModalProps) {
  useEffect(() => {
    if (!story) {
      return;
    }
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [story, onClose]);

  if (!story) {
    return null;
  }

  const safeUrl = sanitizeExternalUrl(story.primary.url);

  return (
    <div
      className="modal modal-open z-[60] bg-black/55 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="reader-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) {
          onClose();
        }
      }}
    >
      <div className="modal-box max-w-2xl rounded-none border border-base-content bg-base-100 p-0 text-base-content shadow-none">
        <div className="flex items-center justify-between border-b border-base-300 px-5 py-3">
          <div className="flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.12em] text-base-content/65">
            <span>{story.category}</span>
            <span aria-hidden="true">·</span>
            <span>Dispatch Preview</span>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close preview"
            className="btn btn-ghost btn-sm h-8 min-h-8 w-8 rounded-none p-0"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="max-h-[75vh] overflow-y-auto p-5 sm:p-7">
          <NewsImage
            src={story.primary.image_url}
            alt={story.headline}
            category={story.category}
            publisher={story.primary.publisher}
            aspectClass="aspect-[16/9]"
            filterMode={filterMode}
            priority
          />

          <p className="mt-4 font-mono text-[11px] uppercase tracking-[0.08em] text-base-content/60">
            {formatStoryDateTime(story.primary.published_ist)}
          </p>

          <h2
            id="reader-modal-title"
            className="mt-2 font-display text-[28px] font-bold leading-[1.18] text-base-content sm:text-[32px]"
          >
            {story.headline}
          </h2>

          <p className="mt-3 text-[16px] leading-[1.6] text-base-content/80">
            {formatDeckSummary(story)}
          </p>

          <dl className="mt-5 grid grid-cols-1 gap-2 border-y border-base-300 py-3.5 text-sm sm:grid-cols-2">
            <div>
              <dt className="font-mono text-[10.5px] uppercase tracking-[0.1em] text-base-content/55">
                Publisher
              </dt>
              <dd className="mt-0.5 flex items-center gap-2 font-medium text-base-content">
                {story.primary.source_icon && (
                  <img
                    src={story.primary.source_icon}
                    alt=""
                    referrerPolicy="no-referrer"
                    className="h-3.5 w-3.5 object-contain grayscale"
                    onError={(e) => {
                      (e.currentTarget as HTMLImageElement).style.display = 'none';
                    }}
                  />
                )}
                <span>{story.primary.publisher}</span>
              </dd>
            </div>
            <div>
              <dt className="font-mono text-[10.5px] uppercase tracking-[0.1em] text-base-content/55">
                Byline
              </dt>
              <dd className="mt-0.5 font-medium text-base-content">
                {getStoryByline(story)}
              </dd>
            </div>
          </dl>

          {story.articles.length > 1 && (
            <div className="mt-5">
              <h3 className="font-mono text-[11px] font-semibold uppercase tracking-[0.12em] text-base-content/75">
                Additional Coverage ({story.articles.length - 1})
              </h3>
              <ul className="mt-2 divide-y divide-base-300/80 border-t border-base-300/80">
                {story.articles.slice(1).map((altArticle, idx) => {
                  const altUrl = sanitizeExternalUrl(altArticle.url);
                  if (!altUrl) {
                    return null;
                  }
                  return (
                    <li key={`${altUrl}-${idx}`} className="py-2.5">
                      <a
                        href={altUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        onClick={() => onOpenExternal(story, altUrl)}
                        className="group flex items-start justify-between gap-3 text-sm hover:underline underline-offset-2"
                      >
                        <span>
                          <span className="font-medium text-base-content">
                            {altArticle.title || story.headline}
                          </span>
                          <span className="mt-0.5 block font-mono text-[10.5px] uppercase tracking-[0.06em] text-base-content/55">
                            {altArticle.publisher}
                          </span>
                        </span>
                        <ArrowUpRight className="mt-0.5 h-3.5 w-3.5 shrink-0 text-base-content/60" />
                      </a>
                    </li>
                  );
                })}
              </ul>
            </div>
          )}

          <div className="mt-6 flex flex-wrap items-center gap-2.5">
            {safeUrl && (
              <a
                href={safeUrl}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => onOpenExternal(story)}
                className="btn btn-primary h-10 min-h-10 rounded-none px-5 font-mono text-[11px] uppercase tracking-[0.12em]"
              >
                Open Original Article
                <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
              </a>
            )}

            <button
              type="button"
              onClick={() => onToggleSave(story)}
              className="btn btn-outline h-10 min-h-10 rounded-none border-base-content font-mono text-[11px] uppercase tracking-[0.1em]"
            >
              {isSaved ? (
                <>
                  <BookmarkCheck className="h-3.5 w-3.5 fill-current" />
                  Saved
                </>
              ) : (
                <>
                  <Bookmark className="h-3.5 w-3.5" />
                  Save Clipping
                </>
              )}
            </button>

            <button
              type="button"
              onClick={() => onCopyLink(story)}
              className="btn btn-ghost h-10 min-h-10 rounded-none font-mono text-[11px] uppercase tracking-[0.1em]"
            >
              <Link2 className="h-3.5 w-3.5" />
              Copy Link
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
