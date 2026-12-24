import type {ImageFilterMode, NormalizedStory} from '../types/news';
import {
  formatDeckSummary,
  formatStoryDate,
  getStoryByline,
  sanitizeExternalUrl,
} from '../utils/format';
import {NewsImage} from './NewsImage';
import {StoryActions} from './StoryActions';

interface FeaturedGridProps {
  stories: NormalizedStory[];
  totalAvailable: number;
  canLoadMore: boolean;
  onLoadMore: () => void;
  filterMode: ImageFilterMode;
  savedIds: Set<string>;
  readIds: Set<string>;
  onOpenExternal: (story: NormalizedStory) => void;
  onToggleSave: (story: NormalizedStory) => void;
  onCopyLink: (story: NormalizedStory) => void;
  onPreview: (story: NormalizedStory) => void;
}

export function FeaturedGrid({
  stories,
  totalAvailable,
  canLoadMore,
  onLoadMore,
  filterMode,
  savedIds,
  readIds,
  onOpenExternal,
  onToggleSave,
  onCopyLink,
  onPreview,
}: FeaturedGridProps) {
  if (stories.length === 0) {
    return null;
  }

  return (
    <section className="mt-10 pt-6 section-rule-heavy">
      <div className="mb-6 flex items-baseline justify-between gap-4 border-b border-base-300 pb-2.5">
        <h2 className="font-display text-[26px] font-semibold italic leading-tight text-base-content">
          Featured Stories
        </h2>
        <span className="font-mono text-[11px] uppercase tracking-[0.1em] text-base-content/55 tabular-nums">
          {stories.length} of {totalAvailable}
        </span>
      </div>

      <div className="grid grid-cols-1 gap-x-6 gap-y-8 sm:grid-cols-2 lg:grid-cols-3">
        {stories.map((story) => {
          const safeUrl = sanitizeExternalUrl(story.primary.url);
          const isSaved = savedIds.has(story.id);
          const isRead = readIds.has(story.id);

          return (
            <article
              key={story.id}
              className="group flex flex-col border-b border-base-300 pb-5"
            >
              <a
                href={safeUrl || '#'}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => onOpenExternal(story)}
                className="block"
              >
                <NewsImage
                  src={story.primary.image_url}
                  alt={story.headline}
                  category={story.category}
                  publisher={story.primary.publisher}
                  aspectClass="aspect-[16/10]"
                  filterMode={filterMode}
                />
              </a>

              <div className="mt-3 flex flex-wrap items-center gap-x-1.5 gap-y-0.5 font-mono text-[10.5px] uppercase tracking-[0.06em] text-base-content/55">
                <span>{formatStoryDate(story.primary.published_ist)}</span>
                <span aria-hidden="true">·</span>
                <span>{story.category}</span>
                {isRead && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span>Read</span>
                  </>
                )}
              </div>

              <h3 className="mt-1.5 font-display text-[19px] font-bold leading-[1.24] text-base-content">
                {safeUrl ? (
                  <a
                    href={safeUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() => onOpenExternal(story)}
                    className={`hover:underline underline-offset-2 ${
                      isRead ? 'text-base-content/70' : ''
                    }`}
                  >
                    {story.headline}
                  </a>
                ) : (
                  story.headline
                )}
              </h3>

              <p className="mt-2 flex-1 text-[13.5px] leading-[1.52] text-base-content/75">
                {formatDeckSummary(story)}
              </p>

              <p className="mt-2 font-mono text-[10.5px] uppercase tracking-[0.06em] text-base-content/55">
                By {getStoryByline(story)}
              </p>

              <StoryActions
                story={story}
                isSaved={isSaved}
                compact
                onOpenExternal={onOpenExternal}
                onToggleSave={onToggleSave}
                onCopyLink={onCopyLink}
                onPreview={onPreview}
              />
            </article>
          );
        })}
      </div>

      {canLoadMore && (
        <div className="mt-8 flex justify-start">
          <button
            type="button"
            onClick={onLoadMore}
            className="btn btn-outline h-10 min-h-10 rounded-none border-base-content px-6 font-mono text-[11px] uppercase tracking-[0.12em] hover:bg-base-content hover:text-base-100"
          >
            View More Posts
          </button>
        </div>
      )}
    </section>
  );
}
