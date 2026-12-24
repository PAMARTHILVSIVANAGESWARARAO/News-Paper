import type {
  BookmarkItem,
  CachedCategoryFeed,
  EditionPreferences,
  HistoryItem,
} from '../types/news';

const KEYS = {
  CATEGORIES: 'np_categories_cache_v1',
  FEED_PREFIX: 'np_feed_cache_v1_',
  BOOKMARKS: 'np_bookmarks_v1',
  HISTORY: 'np_history_v1',
  READ_COUNTS: 'np_read_counts_v1',
  PREFS: 'np_preferences_v1',
  SUBSCRIBERS: 'np_newsletter_emails_v1',
  CONTACT_MESSAGES: 'np_contact_messages_v1',
  LAST_CATEGORY: 'np_last_category_v1',
};

export interface ContactSubmission {
  id: string;
  name: string;
  email: string;
  subject: string;
  message: string;
  sentAt: number;
}

export const DEFAULT_PREFS: EditionPreferences = {
  paperTheme: 'broadsheet',
  imageFilter: 'classic',
  typeScale: 'standard',
  autoRefreshMinutes: 10,
};

function readJson<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) {
      return fallback;
    }
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function writeJson<T>(key: string, value: T): void {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota errors gracefully
  }
}

export function getCachedCategories(): {categories: string[]; fetchedAt: number} | null {
  return readJson<{categories: string[]; fetchedAt: number} | null>(KEYS.CATEGORIES, null);
}

export function setCachedCategories(categories: string[]): void {
  writeJson(KEYS.CATEGORIES, {categories, fetchedAt: Date.now()});
}

export function getCachedFeed(category: string): CachedCategoryFeed | null {
  return readJson<CachedCategoryFeed | null>(
    `${KEYS.FEED_PREFIX}${category.toLowerCase()}`,
    null,
  );
}

export function setCachedFeed(feed: CachedCategoryFeed): void {
  writeJson(`${KEYS.FEED_PREFIX}${feed.category.toLowerCase()}`, feed);
}

export function getLastCategory(): string {
  try {
    return window.localStorage.getItem(KEYS.LAST_CATEGORY) || 'india';
  } catch {
    return 'india';
  }
}

export function getContactSubmissions(): ContactSubmission[] {
  return readJson<ContactSubmission[]>(KEYS.CONTACT_MESSAGES, []);
}

export function addContactSubmission(
  entry: Omit<ContactSubmission, 'id' | 'sentAt'>,
): ContactSubmission[] {
  const current = getContactSubmissions();
  const next: ContactSubmission[] = [
    {
      ...entry,
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      sentAt: Date.now(),
    },
    ...current,
  ].slice(0, 25);
  writeJson(KEYS.CONTACT_MESSAGES, next);
  return next;
}

export function setLastCategory(category: string): void {
  try {
    window.localStorage.setItem(KEYS.LAST_CATEGORY, category.toLowerCase());
  } catch {
    // Ignore
  }
}

export function getBookmarks(): BookmarkItem[] {
  return readJson<BookmarkItem[]>(KEYS.BOOKMARKS, []);
}

export function saveBookmarks(items: BookmarkItem[]): void {
  writeJson(KEYS.BOOKMARKS, items);
}

export function getHistory(): HistoryItem[] {
  return readJson<HistoryItem[]>(KEYS.HISTORY, []);
}

export function saveHistory(items: HistoryItem[]): void {
  writeJson(KEYS.HISTORY, items.slice(0, 120));
}

export function getReadCounts(): Record<string, number> {
  return readJson<Record<string, number>>(KEYS.READ_COUNTS, {});
}

export function incrementReadCount(storyId: string): Record<string, number> {
  const current = getReadCounts();
  const next = {...current, [storyId]: (current[storyId] || 0) + 1};
  writeJson(KEYS.READ_COUNTS, next);
  return next;
}

export function getPreferences(): EditionPreferences {
  const saved = readJson<Partial<EditionPreferences>>(KEYS.PREFS, {});
  return {
    paperTheme:
      saved.paperTheme === 'archival' || saved.paperTheme === 'evening' || saved.paperTheme === 'broadsheet'
        ? saved.paperTheme
        : DEFAULT_PREFS.paperTheme,
    imageFilter:
      saved.imageFilter === 'contrast' || saved.imageFilter === 'hover' || saved.imageFilter === 'classic'
        ? saved.imageFilter
        : DEFAULT_PREFS.imageFilter,
    typeScale:
      saved.typeScale === 'compact' || saved.typeScale === 'large' || saved.typeScale === 'standard'
        ? saved.typeScale
        : DEFAULT_PREFS.typeScale,
    autoRefreshMinutes:
      typeof saved.autoRefreshMinutes === 'number' ? saved.autoRefreshMinutes : DEFAULT_PREFS.autoRefreshMinutes,
  };
}

export function savePreferences(prefs: EditionPreferences): void {
  writeJson(KEYS.PREFS, prefs);
}

export function getNewsletterSubscribers(): string[] {
  return readJson<string[]>(KEYS.SUBSCRIBERS, []);
}

export function addNewsletterSubscriber(email: string): {added: boolean; list: string[]} {
  const normalized = email.trim().toLowerCase();
  const current = getNewsletterSubscribers();
  if (current.includes(normalized)) {
    return {added: false, list: current};
  }
  const next = [...current, normalized];
  writeJson(KEYS.SUBSCRIBERS, next);
  return {added: true, list: next};
}

export function clearCachedFeeds(): void {
  try {
    const keysToDelete: string[] = [];
    for (let i = 0; i < window.localStorage.length; i += 1) {
      const k = window.localStorage.key(i);
      if (k && (k.startsWith(KEYS.FEED_PREFIX) || k === KEYS.CATEGORIES)) {
        keysToDelete.push(k);
      }
    }
    keysToDelete.forEach((k) => window.localStorage.removeItem(k));
  } catch {
    // Ignore
  }
}

export function clearAllReadingData(): void {
  try {
    window.localStorage.removeItem(KEYS.BOOKMARKS);
    window.localStorage.removeItem(KEYS.HISTORY);
    window.localStorage.removeItem(KEYS.READ_COUNTS);
  } catch {
    // Ignore
  }
}
