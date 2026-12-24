import {ChevronLeft, ChevronRight} from 'lucide-react';
import type {ImageFilterMode, NormalizedStory} from '../types/news';
import {formatRelativeTime, sanitizeExternalUrl} from '../utils/format';
import {NewsImage} from './NewsImage';

interface LeftRailProps {
  latestStories: NormalizedStory[];
  recommendedStories: NormalizedStory[];
  recommendedIndex: number;
  onChangeRecommendedIndex: (nextIndex: number) => void;
  popularStories: Array<{story: NormalizedStory; reads: number}>;
  topics: Array<{term: string; count: number}>;
  activeTopic: string | null;
  onSelectTopic: (term: string) => void;
  filterMode: ImageFilterMode;
  readIds: Set<string>;
  savedCount: number;
  historyCount: number;
  publisherCount: number;
  onOpenExternal: (story: NormalizedStory) => void;
  onOpenSaved: (tab: 'saved' | 'history') => void;
}

export function LeftRail({
  latestStories,
  recommendedStories,
  recommendedIndex,
  onChangeRecommendedIndex,
  popularStories,
  topics,
  activeTopic,
  onSelectTopic,
  filterMode,
  readIds,
  savedCount,
  historyCount,
  publisherCount,
  onOpenExternal,
  onOpenSaved,
}: LeftRailProps) {
  const recommended =
    recommendedStories.length > 0
      ? recommendedStories[recommendedIndex % recommendedStories.length]
      : null;

  return (
    <aside className="flex flex-col gap-8 lg:border-r lg:border-base-300 lg:pr-6">
      {/* Latest Articles Bullet Index */}
      <section>
        <h2 className="border-b border-base-300 pb-2 font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-base-content/80">
          Latest Articles
        </h2>
        <ul className="mt-3 space-y-3">
          {latestStories.map((story) => {
            const safeUrl = sanitizeExternalUrl(story.primary.url);
            const isRead = readIds.has(story.id);
            return (
              <li
                key={story.id}
                className="flex items-start gap-2.5 text-[13.5px] leading-[1.42]"
              >
                <span
                  className="mt-[7px] h-1 w-1 shrink-0 bg-base-content/70"
                  aria-hidden="true"
                />
                {safeUrl ? (
                  <a
                    href={safeUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() => onOpenExternal(story)}
                    className={`font-body transition-colors hover:underline underline-offset-2 ${
                      isRead ? 'text-base-content/55' : 'text-base-content/90 hover:text-base-content'
                    }`}
                  >
                    {story.headline}
                  </a>
                ) : (
                  <span className="text-base-content/70">{story.headline}</span>
                )}
              </li>
            );
          })}
        </ul>
      </section>

      {/* Recommended Single Thumbnail Carousel */}
      {recommended && (
        <section>
          <div className="flex items-center justify-between border-b border-base-300 pb-2">
            <h2 className="font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-base-content/80">
              Recommended
            </h2>
            {recommendedStories.length > 1 && (
              <div className="flex items-center gap-0.5">
                <button
                  type="button"
                  onClick={() =>
                    onChangeRecommendedIndex(
                      (recommendedIndex - 1 + recommendedStories.length) %
                        recommendedStories.length,
                    )
                  }
                  aria-label="Previous recommended story"
                  className="btn btn-ghost btn-xs h-7 min-h-7 w-7 rounded-none p-0 text-base-content/70 hover:text-base-content"
                >
                  <ChevronLeft className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() =>
                    onChangeRecommendedIndex(
                      (recommendedIndex + 1) % recommendedStories.length,
                    )
                  }
                  aria-label="Next recommended story"
                  className="btn btn-ghost btn-xs h-7 min-h-7 w-7 rounded-none p-0 text-base-content/70 hover:text-base-content"
                >
                  <ChevronRight className="h-3.5 w-3.5" />
                </button>
              </div>
            )}
          </div>

          <article className="group mt-3">
            <a
              href={sanitizeExternalUrl(recommended.primary.url) || '#'}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => onOpenExternal(recommended)}
              className="block"
            >
              <NewsImage
                src={recommended.primary.image_url}
                alt={recommended.headline}
                category={recommended.category}
                publisher={recommended.primary.publisher}
                aspectClass="aspect-[4/3]"
                filterMode={filterMode}
              />
              <h3 className="mt-2.5 font-display text-[15px] font-semibold leading-[1.32] text-base-content group-hover:underline underline-offset-2">
                {recommended.headline}
              </h3>
            </a>
            <p className="mt-1 font-mono text-[10.5px] uppercase tracking-[0.06em] text-base-content/55">
              {recommended.primary.publisher}
              {recommended.publishedTimestamp
                ? ` · ${formatRelativeTime(recommended.publishedTimestamp)}`
                : ''}
            </p>
          </article>
        </section>
      )}

      {/* Most Popular Numbered List */}
      <section>
        <h2 className="border-b border-base-300 pb-2 font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-base-content/80">
          Most Popular
        </h2>
        <ol className="mt-3 divide-y divide-base-300/80">
          {popularStories.map(({story, reads}, idx) => {
            const safeUrl = sanitizeExternalUrl(story.primary.url);
            return (
              <li key={story.id} className="flex items-start gap-3.5 py-3 first:pt-1">
                <span className="font-display text-[32px] font-bold leading-none text-base-content tabular-nums select-none">
                  {idx + 1}
                </span>
                <div className="min-w-0 flex-1">
                  {safeUrl ? (
                    <a
                      href={safeUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={() => onOpenExternal(story)}
                      className="block text-[13px] leading-[1.38] text-base-content/90 hover:text-base-content hover:underline underline-offset-2"
                    >
                      {story.headline}
                    </a>
                  ) : (
                    <span className="text-[13px] leading-[1.38] text-base-content/75">
                      {story.headline}
                    </span>
                  )}
                  {reads > 0 && (
                    <p className="mt-1 font-mono text-[10px] uppercase tracking-[0.08em] text-base-content/50 tabular-nums">
                      Opened {reads} {reads === 1 ? 'time' : 'times'}
                    </p>
                  )}
                </div>
              </li>
            );
          })}
        </ol>
      </section>

      {/* Reader Folio Summary Box (clean monochrome broadsheet box replacing placeholder ad) */}
      <section className="border border-base-300 bg-base-200/55 p-5 text-center">
        <p className="font-mono text-[10.5px] uppercase tracking-[0.14em] text-base-content/60">
          Reader Folio
        </p>
        <div className="mt-4 grid grid-cols-3 divide-x divide-base-300">
          <div className="px-1">
            <p className="font-display text-2xl font-bold leading-none tabular-nums">
              {savedCount}
            </p>
            <p className="mt-1 font-mono text-[10px] uppercase tracking-[0.06em] text-base-content/60">
              Saved
            </p>
          </div>
          <div className="px-1">
            <p className="font-display text-2xl font-bold leading-none tabular-nums">
              {historyCount}
            </p>
            <p className="mt-1 font-mono text-[10px] uppercase tracking-[0.06em] text-base-content/60">
              Read
            </p>
          </div>
          <div className="px-1">
            <p className="font-display text-2xl font-bold leading-none tabular-nums">
              {publisherCount}
            </p>
            <p className="mt-1 font-mono text-[10px] uppercase tracking-[0.06em] text-base-content/60">
              Sources
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={() => onOpenSaved('saved')}
          className="btn btn-outline btn-sm mt-4 h-9 min-h-9 w-full rounded-none border-base-content font-mono text-[11px] uppercase tracking-[0.1em] hover:bg-base-content hover:text-base-100"
        >
          Open Clippings
        </button>
      </section>

      {/* Top Searches / Dynamic Headline Index */}
      {topics.length > 0 && (
        <section>
          <div className="flex items-center justify-between border-b border-base-300 pb-2">
            <h2 className="font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-base-content/80">
              Top Searches
            </h2>
            {activeTopic && (
              <button
                type="button"
                onClick={() => onSelectTopic(activeTopic)}
                className="font-mono text-[10px] uppercase tracking-[0.08em] text-base-content/60 underline underline-offset-2 hover:text-base-content"
              >
                Clear
              </button>
            )}
          </div>
          <div className="mt-3 flex flex-wrap items-baseline gap-x-2.5 gap-y-1.5">
            {topics.map(({term, count}) => {
              const isSelected = activeTopic?.toLowerCase() === term.toLowerCase();
              const sizeClass =
                count >= 5
                  ? 'text-[17px] font-semibold'
                  : count >= 3
                  ? 'text-[14.5px] font-medium'
                  : 'text-[12.5px]';
              return (
                <button
                  key={term}
                  type="button"
                  onClick={() => onSelectTopic(term)}
                  className={`font-display leading-tight transition-colors cursor-pointer ${sizeClass} ${
                    isSelected
                      ? 'text-base-content underline decoration-2 underline-offset-4'
                      : 'text-base-content/70 hover:text-base-content hover:underline underline-offset-4'
                  }`}
                  title={`Filter by "${term}" (${count} stories)`}
                >
                  {term}
                </button>
              );
            })}
          </div>
        </section>
      )}
    </aside>
  );
}
