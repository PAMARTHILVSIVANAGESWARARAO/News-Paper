import {useEffect, useState} from 'react';
import {
  ArrowUpRight,
  Download,
  Printer,
  Trash2,
  X,
} from 'lucide-react';
import type {BookmarkItem, HistoryItem, NormalizedStory} from '../types/news';
import {formatRelativeTime, sanitizeExternalUrl} from '../utils/format';

interface SavedDrawerProps {
  open: boolean;
  activeTab: 'saved' | 'history';
  onTabChange: (tab: 'saved' | 'history') => void;
  bookmarks: BookmarkItem[];
  history: HistoryItem[];
  onClose: () => void;
  onRemoveBookmark: (storyId: string) => void;
  onClearBookmarks: () => void;
  onClearHistory: () => void;
  onExportBookmarks: () => void;
  onOpenExternal: (story: NormalizedStory) => void;
}

export function SavedDrawer({
  open,
  activeTab,
  onTabChange,
  bookmarks,
  history,
  onClose,
  onRemoveBookmark,
  onClearBookmarks,
  onClearHistory,
  onExportBookmarks,
  onOpenExternal,
}: SavedDrawerProps) {
  const [filter, setFilter] = useState('');

  useEffect(() => {
    if (!open) {
      return;
    }
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [open, onClose]);

  if (!open) {
    return null;
  }

  const normalizedFilter = filter.trim().toLowerCase();
  const visibleBookmarks = normalizedFilter
    ? bookmarks.filter(
        (b) =>
          b.story.headline.toLowerCase().includes(normalizedFilter) ||
          b.story.category.toLowerCase().includes(normalizedFilter) ||
          b.story.primary.publisher.toLowerCase().includes(normalizedFilter),
      )
    : bookmarks;

  const visibleHistory = normalizedFilter
    ? history.filter(
        (h) =>
          h.story.headline.toLowerCase().includes(normalizedFilter) ||
          h.story.category.toLowerCase().includes(normalizedFilter) ||
          h.story.primary.publisher.toLowerCase().includes(normalizedFilter),
      )
    : history;

  return (
    <div
      className="fixed inset-0 z-[55] flex justify-end bg-black/50 no-print"
      role="dialog"
      aria-modal="true"
      aria-label="Clippings and Reading History"
      onClick={(e) => {
        if (e.target === e.currentTarget) {
          onClose();
        }
      }}
    >
      <div className="flex h-full w-full max-w-md flex-col border-l border-base-content bg-base-100 text-base-content">
        <div className="flex items-center justify-between border-b border-base-content px-5 py-4">
          <h2 className="font-display text-2xl font-bold leading-none">
            Reader Archive
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close reader archive"
            className="btn btn-ghost btn-sm h-8 min-h-8 w-8 rounded-none p-0"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="grid grid-cols-2 border-b border-base-300 font-mono text-[11px] uppercase tracking-[0.1em]">
          <button
            type="button"
            onClick={() => onTabChange('saved')}
            className={`py-3 text-center transition-colors ${
              activeTab === 'saved'
                ? 'border-b-2 border-base-content font-semibold text-base-content'
                : 'text-base-content/55 hover:text-base-content'
            }`}
          >
            Saved ({bookmarks.length})
          </button>
          <button
            type="button"
            onClick={() => onTabChange('history')}
            className={`py-3 text-center transition-colors ${
              activeTab === 'history'
                ? 'border-b-2 border-base-content font-semibold text-base-content'
                : 'text-base-content/55 hover:text-base-content'
            }`}
          >
            History ({history.length})
          </button>
        </div>

        <div className="border-b border-base-300 p-4">
          <input
            type="text"
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
            placeholder={`Filter ${activeTab === 'saved' ? 'saved clippings' : 'reading history'}…`}
            className="input input-bordered h-9 w-full rounded-none border-base-300 bg-base-100 text-sm focus:border-base-content focus:outline-none"
          />
          <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
            {activeTab === 'saved' ? (
              <>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    disabled={bookmarks.length === 0}
                    onClick={onExportBookmarks}
                    className="btn btn-ghost btn-xs h-8 min-h-8 rounded-none px-2 font-mono text-[10.5px] uppercase tracking-[0.08em]"
                  >
                    <Download className="h-3.5 w-3.5" />
                    Export JSON
                  </button>
                  <button
                    type="button"
                    disabled={bookmarks.length === 0}
                    onClick={() => window.print()}
                    className="btn btn-ghost btn-xs h-8 min-h-8 rounded-none px-2 font-mono text-[10.5px] uppercase tracking-[0.08em]"
                  >
                    <Printer className="h-3.5 w-3.5" />
                    Print
                  </button>
                </div>
                {bookmarks.length > 0 && (
                  <button
                    type="button"
                    onClick={onClearBookmarks}
                    className="font-mono text-[10.5px] uppercase tracking-[0.08em] text-base-content/60 underline underline-offset-2 hover:text-base-content"
                  >
                    Clear All
                  </button>
                )}
              </>
            ) : (
              <>
                <span className="font-mono text-[10.5px] uppercase tracking-[0.08em] text-base-content/55">
                  Stored locally in browser
                </span>
                {history.length > 0 && (
                  <button
                    type="button"
                    onClick={onClearHistory}
                    className="font-mono text-[10.5px] uppercase tracking-[0.08em] text-base-content/60 underline underline-offset-2 hover:text-base-content"
                  >
                    Clear History
                  </button>
                )}
              </>
            )}
          </div>
        </div>

        <div className="flex-1 overflow-y-auto px-5 py-3">
          {activeTab === 'saved' ? (
            visibleBookmarks.length === 0 ? (
              <div className="py-12 text-center">
                <p className="font-display text-lg font-semibold">No clippings yet</p>
                <p className="mt-1 text-sm text-base-content/65">
                  Click the bookmark icon on any dispatch to keep it here for offline reading reference.
                </p>
              </div>
            ) : (
              <ul className="divide-y divide-base-300">
                {visibleBookmarks.map(({story, savedAt}) => {
                  const safeUrl = sanitizeExternalUrl(story.primary.url);
                  return (
                    <li key={story.id} className="py-3.5">
                      <p className="font-mono text-[10px] uppercase tracking-[0.08em] text-base-content/55">
                        {story.category} · {story.primary.publisher} · Saved{' '}
                        {formatRelativeTime(savedAt)}
                      </p>
                      <div className="mt-1 flex items-start justify-between gap-3">
                        <a
                          href={safeUrl || '#'}
                          target="_blank"
                          rel="noopener noreferrer"
                          onClick={() => onOpenExternal(story)}
                          className="font-display text-[16px] font-semibold leading-snug text-base-content hover:underline underline-offset-2"
                        >
                          {story.headline}
                        </a>
                        <button
                          type="button"
                          onClick={() => onRemoveBookmark(story.id)}
                          aria-label={`Remove ${story.headline}`}
                          className="btn btn-ghost btn-xs h-7 min-h-7 w-7 shrink-0 rounded-none p-0 text-base-content/55 hover:text-base-content"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                      {safeUrl && (
                        <a
                          href={safeUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          onClick={() => onOpenExternal(story)}
                          className="mt-1.5 inline-flex items-center gap-1 font-mono text-[10.5px] uppercase tracking-[0.08em] text-base-content/75 hover:text-base-content hover:underline"
                        >
                          Open Source
                          <ArrowUpRight className="h-3 w-3" />
                        </a>
                      )}
                    </li>
                  );
                })}
              </ul>
            )
          ) : visibleHistory.length === 0 ? (
            <div className="py-12 text-center">
              <p className="font-display text-lg font-semibold">History is empty</p>
              <p className="mt-1 text-sm text-base-content/65">
                Articles you open will be logged here so you can revisit them anytime.
              </p>
            </div>
          ) : (
            <ul className="divide-y divide-base-300">
              {visibleHistory.map(({story, readAt}, idx) => {
                const safeUrl = sanitizeExternalUrl(story.primary.url);
                return (
                  <li key={`${story.id}-${idx}`} className="py-3.5">
                    <p className="font-mono text-[10px] uppercase tracking-[0.08em] text-base-content/55">
                      {story.category} · {story.primary.publisher} · Opened{' '}
                      {formatRelativeTime(readAt)}
                    </p>
                    <a
                      href={safeUrl || '#'}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={() => onOpenExternal(story)}
                      className="mt-1 block font-display text-[15.5px] font-semibold leading-snug text-base-content hover:underline underline-offset-2"
                    >
                      {story.headline}
                    </a>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}
