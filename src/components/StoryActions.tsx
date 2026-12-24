import {Bookmark, BookmarkCheck, Eye, Link2, ArrowUpRight} from 'lucide-react';
import type {NormalizedStory} from '../types/news';
import {sanitizeExternalUrl} from '../utils/format';

interface StoryActionsProps {
  story: NormalizedStory;
  isSaved: boolean;
  compact?: boolean;
  onOpenExternal: (story: NormalizedStory) => void;
  onToggleSave: (story: NormalizedStory) => void;
  onCopyLink: (story: NormalizedStory) => void;
  onPreview: (story: NormalizedStory) => void;
}

export function StoryActions({
  story,
  isSaved,
  compact = false,
  onOpenExternal,
  onToggleSave,
  onCopyLink,
  onPreview,
}: StoryActionsProps) {
  const safeUrl = sanitizeExternalUrl(story.primary.url);

  return (
    <div className="flex flex-wrap items-center justify-between gap-2 pt-2">
      {safeUrl ? (
        <a
          href={safeUrl}
          target="_blank"
          rel="noopener noreferrer"
          onClick={() => onOpenExternal(story)}
          className="inline-flex items-center gap-1 font-mono text-[11px] font-medium uppercase tracking-[0.12em] text-base-content underline-offset-4 hover:underline whitespace-nowrap shrink-0"
        >
          Read More
          <ArrowUpRight className="h-3 w-3" aria-hidden="true" />
        </a>
      ) : (
        <span className="font-mono text-[11px] uppercase tracking-[0.12em] text-base-content/45">
          Link Unavailable
        </span>
      )}

      <div className="flex items-center gap-0.5">
        <button
          type="button"
          onClick={() => onPreview(story)}
          className={`btn btn-ghost rounded-none px-2 text-base-content/70 hover:text-base-content ${
            compact ? 'btn-xs h-8 min-h-8' : 'btn-xs h-9 min-h-9'
          }`}
          title="Quick preview"
          aria-label={`Preview ${story.headline}`}
        >
          <Eye className="h-3.5 w-3.5" aria-hidden="true" />
        </button>

        <button
          type="button"
          onClick={() => onCopyLink(story)}
          className={`btn btn-ghost rounded-none px-2 text-base-content/70 hover:text-base-content ${
            compact ? 'btn-xs h-8 min-h-8' : 'btn-xs h-9 min-h-9'
          }`}
          title="Copy article link"
          aria-label={`Copy link for ${story.headline}`}
        >
          <Link2 className="h-3.5 w-3.5" aria-hidden="true" />
        </button>

        <button
          type="button"
          onClick={() => onToggleSave(story)}
          className={`btn btn-ghost rounded-none px-2 ${
            isSaved ? 'text-base-content' : 'text-base-content/70 hover:text-base-content'
          } ${compact ? 'btn-xs h-8 min-h-8' : 'btn-xs h-9 min-h-9'}`}
          title={isSaved ? 'Remove from saved clippings' : 'Save clipping'}
          aria-label={isSaved ? `Unsave ${story.headline}` : `Save ${story.headline}`}
          aria-pressed={isSaved}
        >
          {isSaved ? (
            <BookmarkCheck className="h-3.5 w-3.5 fill-current" aria-hidden="true" />
          ) : (
            <Bookmark className="h-3.5 w-3.5" aria-hidden="true" />
          )}
        </button>
      </div>
    </div>
  );
}
