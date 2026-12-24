import {useMemo, useState} from 'react';
import {
  ArrowUpRight,
  Bookmark,
  BookmarkCheck,
  Eye,
  Link2,
  RefreshCw,
  Search,
  X,
} from 'lucide-react';
import type {ImageFilterMode, NormalizedStory, SortMode} from '../types/news';
import {
  formatRelativeTime,
  formatStoryDate,
  getStoryByline,
  sanitizeExternalUrl,
} from '../utils/format';
import {NewsImage} from './NewsImage';

interface DashboardPageProps {
  categories: string[];
  activeCategory: string;
  onSelectCategory: (category: string) => void;
  stories: NormalizedStory[];
  totalAvailable: number;
  isFallback: boolean;
  isRefreshing: boolean;
  lastUpdated: number | null;
  filterMode: ImageFilterMode;
  savedIds: Set<string>;
  readIds: Set<string>;
  onRefresh: () => void;
  onOpenExternal: (story: NormalizedStory) => void;
  onToggleSave: (story: NormalizedStory) => void;
  onCopyLink: (story: NormalizedStory) => void;
  onPreview: (story: NormalizedStory) => void;
}

type ReadFilter = 'all' | 'unread' | 'read' | 'saved';

export function DashboardPage({
  activeCategory,
  stories,
  totalAvailable,
  isFallback,
  isRefreshing,
  lastUpdated,
  filterMode,
  savedIds,
  readIds,
  onRefresh,
  onOpenExternal,
  onToggleSave,
  onCopyLink,
  onPreview,
}: DashboardPageProps) {
  const [query, setQuery] = useState('');
  const [selectedPublisher, setSelectedPublisher] = useState('all');
  const [readFilter, setReadFilter] = useState<ReadFilter>('all');
  const [sortMode, setSortMode] = useState<SortMode>('newest');

  const publishers = useMemo(() => {
    const set = new Set<string>();
    stories.forEach((s) => {
      if (s.primary.publisher) {
        set.add(s.primary.publisher);
      }
    });
    return Array.from(set).sort((a, b) => a.localeCompare(b));
  }, [stories]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = stories.filter((story) => {
      if (selectedPublisher !== 'all' && story.primary.publisher !== selectedPublisher) {
        return false;
      }
      if (readFilter === 'unread' && readIds.has(story.id)) {
        return false;
      }
      if (readFilter === 'read' && !readIds.has(story.id)) {
        return false;
      }
      if (readFilter === 'saved' && !savedIds.has(story.id)) {
        return false;
      }
      if (q) {
        const hay = `${story.headline} ${story.primary.author} ${story.primary.publisher} ${story.category}`.toLowerCase();
        if (!hay.includes(q)) {
          return false;
        }
      }
      return true;
    });

    const sorted = [...list];
    if (sortMode === 'oldest') {
      sorted.sort((a, b) => a.publishedTimestamp - b.publishedTimestamp);
    } else if (sortMode === 'title') {
      sorted.sort((a, b) => a.headline.localeCompare(b.headline));
    } else {
      sorted.sort((a, b) => b.publishedTimestamp - a.publishedTimestamp);
    }
    return sorted;
  }, [stories, query, selectedPublisher, readFilter, sortMode, readIds, savedIds]);

  const hasFilters = Boolean(query || selectedPublisher !== 'all' || readFilter !== 'all');

  return (
    <section className="mx-auto max-w-[1280px] px-4 py-6 sm:px-6 sm:py-8">
      {/* Compact Header Row */}
      <div className="flex flex-col gap-3 border-b border-base-content pb-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="font-mono text-[10.5px] uppercase tracking-[0.14em] text-base-content/55">
            {activeCategory} Edition ·{' '}
            <span className="tabular-nums">
              {filtered.length} of {totalAvailable || stories.length} Dispatches
            </span>
          </p>
          <h1 className="mt-1 font-display text-[clamp(1.85rem,3vw,2.45rem)] font-bold leading-tight text-base-content">
            News Dashboard
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <span className="font-mono text-[10.5px] uppercase tracking-[0.08em] text-base-content/55">
            {isFallback
              ? 'Archive Edition · Syncing Live'
              : lastUpdated
              ? `Updated ${formatRelativeTime(lastUpdated)}`
              : 'Live Feed'}
          </span>
          <button
            type="button"
            onClick={onRefresh}
            disabled={isRefreshing}
            className="btn btn-outline h-9 min-h-9 rounded-none border-base-content font-mono text-[11px] uppercase tracking-[0.1em] hover:bg-base-content hover:text-base-100"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${isRefreshing ? 'animate-spin' : ''}`} />
            {isRefreshing ? 'Syncing…' : 'Refresh'}
          </button>
        </div>
      </div>

      {/* Slim Search & Filter Toolbar */}
      <div className="flex flex-col gap-3 border-b border-base-300 py-4 md:flex-row md:items-center md:justify-between">
        <label className="relative flex flex-1 max-w-md items-center">
          <Search className="pointer-events-none absolute left-3 h-4 w-4 text-base-content/50" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={`Search ${activeCategory} headlines…`}
            className="input input-bordered h-9 w-full rounded-none border-base-300 bg-base-100 pl-9 pr-9 text-sm focus:border-base-content focus:outline-none"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery('')}
              aria-label="Clear search"
              className="absolute right-2 p-1 text-base-content/55 hover:text-base-content"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          )}
        </label>

        <div className="flex flex-wrap items-center gap-2">
          <div className="flex border border-base-300">
            {(['all', 'unread', 'read', 'saved'] as ReadFilter[]).map((status) => (
              <button
                key={status}
                type="button"
                onClick={() => setReadFilter(status)}
                className={`px-3 py-1.5 font-mono text-[10.5px] uppercase tracking-[0.08em] transition-colors ${
                  readFilter === status
                    ? 'bg-base-content text-base-100 font-semibold'
                    : 'bg-base-100 text-base-content/70 hover:bg-base-200'
                }`}
              >
                {status}
              </button>
            ))}
          </div>

          {publishers.length > 1 && (
            <select
              value={selectedPublisher}
              onChange={(e) => setSelectedPublisher(e.target.value)}
              aria-label="Filter by publisher"
              className="select select-bordered h-9 min-h-9 rounded-none border-base-300 bg-base-100 font-mono text-xs focus:border-base-content focus:outline-none"
            >
              <option value="all">All Publishers</option>
              {publishers.map((pub) => (
                <option key={pub} value={pub}>
                  {pub}
                </option>
              ))}
            </select>
          )}

          <select
            value={sortMode}
            onChange={(e) => setSortMode(e.target.value as SortMode)}
            aria-label="Sort dispatches"
            className="select select-bordered h-9 min-h-9 rounded-none border-base-300 bg-base-100 font-mono text-xs focus:border-base-content focus:outline-none"
          >
            <option value="newest">Newest First</option>
            <option value="oldest">Oldest First</option>
            <option value="title">Headline A–Z</option>
          </select>

          {hasFilters && (
            <button
              type="button"
              onClick={() => {
                setQuery('');
                setSelectedPublisher('all');
                setReadFilter('all');
              }}
              className="font-mono text-[10.5px] uppercase tracking-[0.08em] underline underline-offset-4 hover:text-base-content px-1"
            >
              Reset
            </button>
          )}
        </div>
      </div>

      {/* Card Grid Only */}
      {filtered.length === 0 ? (
        <div className="mt-8 border border-base-300 bg-base-200/40 p-12 text-center">
          <p className="font-display text-xl font-bold">No stories match your filters</p>
          <p className="mt-1 text-sm text-base-content/65">
            Try clearing your search or switching the filter selector.
          </p>
        </div>
      ) : (
        <div className="mt-6 grid grid-cols-1 gap-x-6 gap-y-8 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((story) => {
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
                  className="block w-full"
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
                  <span>{story.primary.publisher}</span>
                  {isRead && (
                    <>
                      <span aria-hidden="true">·</span>
                      <span>Read</span>
                    </>
                  )}
                </div>

                <h2 className="mt-1.5 flex-1 font-display text-[20px] font-bold leading-[1.24] text-base-content">
                  {safeUrl ? (
                    <a
                      href={safeUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={() => onOpenExternal(story)}
                      className={`hover:underline underline-offset-2 ${
                        isRead ? 'text-base-content/65' : ''
                      }`}
                    >
                      {story.headline}
                    </a>
                  ) : (
                    story.headline
                  )}
                </h2>

                <p className="mt-1.5 font-mono text-[10.5px] uppercase tracking-[0.06em] text-base-content/55">
                  By {getStoryByline(story)}
                </p>

                <div className="mt-3 flex items-center justify-between pt-1">
                  {safeUrl ? (
                    <a
                      href={safeUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={() => onOpenExternal(story)}
                      className="inline-flex items-center gap-1 font-mono text-[11px] font-medium uppercase tracking-[0.1em] text-base-content hover:underline underline-offset-4"
                    >
                      Read Article
                      <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </a>
                  ) : (
                    <span className="font-mono text-[11px] uppercase tracking-[0.1em] text-base-content/45">
                      Link Unavailable
                    </span>
                  )}

                  <div className="flex items-center gap-0.5">
                    <button
                      type="button"
                      onClick={() => onPreview(story)}
                      title="Quick preview"
                      aria-label={`Preview ${story.headline}`}
                      className="btn btn-ghost btn-xs h-8 min-h-8 w-8 rounded-none p-0 text-base-content/70 hover:text-base-content"
                    >
                      <Eye className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onCopyLink(story)}
                      title="Copy link"
                      aria-label={`Copy link for ${story.headline}`}
                      className="btn btn-ghost btn-xs h-8 min-h-8 w-8 rounded-none p-0 text-base-content/70 hover:text-base-content"
                    >
                      <Link2 className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onToggleSave(story)}
                      title={isSaved ? 'Remove clipping' : 'Save clipping'}
                      aria-label={isSaved ? `Unsave ${story.headline}` : `Save ${story.headline}`}
                      className="btn btn-ghost btn-xs h-8 min-h-8 w-8 rounded-none p-0 text-base-content/80 hover:text-base-content"
                    >
                      {isSaved ? (
                        <BookmarkCheck className="h-3.5 w-3.5 fill-current" />
                      ) : (
                        <Bookmark className="h-3.5 w-3.5" />
                      )}
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}
