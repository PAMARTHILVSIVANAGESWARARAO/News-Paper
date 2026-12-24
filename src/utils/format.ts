import type {NormalizedStory, Story} from '../types/news';

const STOP_WORDS = new Set([
  'the',
  'and',
  'for',
  'with',
  'from',
  'that',
  'this',
  'into',
  'over',
  'after',
  'amid',
  'says',
  'said',
  'will',
  'what',
  'when',
  'where',
  'more',
  'than',
  'have',
  'has',
  'had',
  'its',
  'are',
  'was',
  'were',
  'not',
  'but',
  'about',
  'year',
  'years',
  'new',
  'news',
  'how',
  'why',
  'could',
  'would',
  'should',
  'their',
  'they',
  'them',
  'some',
  'been',
  'being',
  'also',
  'just',
  'only',
  'first',
  'next',
  'last',
  'under',
  'calls',
  'report',
  'reports',
  'review',
  'explained',
  'launches',
  'launch',
  'says:',
  'india’s',
  'us',
  'u.s.',
  '2026',
  '2027',
]);

export function sanitizeExternalUrl(raw?: string): string | null {
  if (!raw || typeof raw !== 'string') {
    return null;
  }
  try {
    const parsed = new URL(raw.trim());
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
      return parsed.toString();
    }
    return null;
  } catch {
    return null;
  }
}

export function normalizeStories(rawStories: Story[], fallbackCategory: string): NormalizedStory[] {
  const seen = new Set<string>();
  const normalized: NormalizedStory[] = [];

  for (const item of rawStories) {
    const validArticles = (item.articles || []).filter((a) => sanitizeExternalUrl(a.url) !== null);
    if (validArticles.length === 0) {
      continue;
    }
    const primary = validArticles[0];
    const stableId = primary.story_id || primary.url || `${item.headline}-${primary.published_ist}`;
    if (seen.has(stableId)) {
      continue;
    }
    seen.add(stableId);

    const parsedTime = Date.parse(primary.published_ist || '');
    normalized.push({
      id: stableId,
      headline: (item.headline || primary.title || 'Untitled Dispatch').trim(),
      category: (primary.category || fallbackCategory).trim(),
      primary: {
        ...primary,
        author: (primary.author || '').trim(),
        publisher: (primary.publisher || extractDomainName(primary.url)).trim(),
        title: (primary.title || item.headline || '').trim(),
      },
      articles: validArticles,
      publishedTimestamp: Number.isFinite(parsedTime) ? parsedTime : 0,
    });
  }

  return normalized;
}

export function extractDomainName(url: string): string {
  try {
    const host = new URL(url).hostname.replace(/^www\./, '');
    return host.split('.')[0].charAt(0).toUpperCase() + host.split('.')[0].slice(1);
  } catch {
    return 'Press Wire';
  }
}

export function formatMastheadDate(date: Date = new Date()): string {
  return date.toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  });
}

export function formatStoryDate(iso?: string): string {
  if (!iso) {
    return 'Latest Edition';
  }
  const ts = Date.parse(iso);
  if (!Number.isFinite(ts)) {
    return 'Latest Edition';
  }
  return new Date(ts)
    .toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    })
    .toUpperCase();
}

export function formatStoryDateTime(iso?: string): string {
  if (!iso) {
    return 'Time unavailable';
  }
  const ts = Date.parse(iso);
  if (!Number.isFinite(ts)) {
    return iso;
  }
  return new Date(ts).toLocaleString('en-IN', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    hour12: true,
    timeZone: 'Asia/Kolkata',
  }) + ' IST';
}

export function formatRelativeTime(timestamp: number): string {
  if (!timestamp) {
    return '';
  }
  const diffMs = Date.now() - timestamp;
  const diffMin = Math.floor(diffMs / 60000);
  if (diffMin < 1) {
    return 'Just now';
  }
  if (diffMin < 60) {
    return `${diffMin}m ago`;
  }
  const diffHrs = Math.floor(diffMin / 60);
  if (diffHrs < 24) {
    return `${diffHrs}h ago`;
  }
  const diffDays = Math.floor(diffHrs / 24);
  if (diffDays === 1) {
    return '1d ago';
  }
  if (diffDays < 14) {
    return `${diffDays}d ago`;
  }
  return new Date(timestamp).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
  });
}

export function formatDeckSummary(story: NormalizedStory): string {
  const parts: string[] = [];
  if (story.primary.publisher) {
    parts.push(`Published by ${story.primary.publisher}`);
  }
  if (story.primary.author && story.primary.author.toLowerCase() !== story.primary.publisher.toLowerCase()) {
    parts.push(`reporting by ${story.primary.author}`);
  }
  if (story.articles.length > 1) {
    parts.push(`${story.articles.length} related dispatches compiled`);
  } else {
    parts.push(`filed under ${story.category}`);
  }
  const rel = formatRelativeTime(story.publishedTimestamp);
  return `${parts.join(' · ')}${rel ? ` (${rel}).` : '.'}`;
}

export function extractTopTopics(stories: NormalizedStory[], max = 14): Array<{term: string; count: number}> {
  const counts = new Map<string, number>();

  for (const story of stories) {
    const tokens = story.headline
      .replace(/[’‘"“”(),.:;!?|—–[\]{}]/g, ' ')
      .split(/\s+/)
      .map((t) => t.trim())
      .filter((t) => t.length >= 3 && !/^\d+$/.test(t));

    const seenInHeadline = new Set<string>();
    for (const token of tokens) {
      const lower = token.toLowerCase();
      if (STOP_WORDS.has(lower) || lower.endsWith("'s")) {
        continue;
      }
      if (seenInHeadline.has(lower)) {
        continue;
      }
      seenInHeadline.add(lower);
      const display = token.length <= 3 && token === token.toUpperCase() ? token : token.charAt(0).toUpperCase() + token.slice(1).toLowerCase();
      counts.set(display, (counts.get(display) || 0) + 1);
    }
  }

  return Array.from(counts.entries())
    .filter(([, count]) => count >= 2)
    .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
    .slice(0, max)
    .map(([term, count]) => ({term, count}));
}

export function getImageFilterClass(mode: 'classic' | 'contrast' | 'hover'): string {
  if (mode === 'contrast') {
    return 'ink-filter-contrast';
  }
  if (mode === 'hover') {
    return 'ink-filter-hover';
  }
  return 'ink-filter-classic';
}

export function getStoryByline(story: NormalizedStory): string {
  if (story.primary.author) {
    return story.primary.author;
  }
  return story.primary.publisher || 'Staff Correspondent';
}
