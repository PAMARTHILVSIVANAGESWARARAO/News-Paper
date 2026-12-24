import type {NewsApiResponse, NormalizedStory} from '../types/news';
import {normalizeStories} from '../utils/format';

const API_BASE = (
  import.meta.env.VITE_NEWS_API_BASE_URL || 'https://live-news-scraper-api.onrender.com'
).replace(/\/+$/, '');

// 5-minute fetch timeout to accommodate cold-starting scraper instances
export const FETCH_TIMEOUT_MS = 5 * 60 * 1000;

// 1-minute skeleton display before transitioning to fallback edition while fetch keeps running
export const SKELETON_GRACE_MS = 60 * 1000;

export const DEFAULT_CATEGORY = 'India';

export const DEFAULT_CATEGORIES = [
  'India',
  'World',
  'Business',
  'Technology',
  'Entertainment',
  'Sports',
  'Science',
  'Health',
];

async function fetchWithTimeout(
  url: string,
  timeoutMs = FETCH_TIMEOUT_MS,
  signal?: AbortSignal,
): Promise<Response> {
  const controller = new AbortController();
  const timer = window.setTimeout(() => controller.abort(), timeoutMs);
  const handleExternalAbort = () => controller.abort();
  signal?.addEventListener('abort', handleExternalAbort);

  try {
    return await fetch(url, {
      method: 'GET',
      signal: controller.signal,
      headers: {
        Accept: 'application/json',
      },
    });
  } finally {
    window.clearTimeout(timer);
    signal?.removeEventListener('abort', handleExternalAbort);
  }
}

export async function checkApiHealth(signal?: AbortSignal): Promise<boolean> {
  try {
    const res = await fetchWithTimeout(`${API_BASE}/`, FETCH_TIMEOUT_MS, signal);
    if (!res.ok) {
      return false;
    }
    const data = (await res.json()) as {status?: string};
    return data.status === 'ok';
  } catch {
    return false;
  }
}

export async function fetchCategories(signal?: AbortSignal): Promise<string[]> {
  const res = await fetchWithTimeout(`${API_BASE}/api/categories`, FETCH_TIMEOUT_MS, signal);
  if (!res.ok) {
    throw new Error(`Categories request failed (${res.status})`);
  }
  const data = (await res.json()) as unknown;
  if (!Array.isArray(data) || data.length === 0) {
    throw new Error('Unexpected categories payload');
  }
  return data.map((c) => String(c).trim()).filter(Boolean);
}

export async function fetchCategoryNews(
  category: string,
  signal?: AbortSignal,
): Promise<{category: string; stories: NormalizedStory[]; total: number}> {
  const slug = encodeURIComponent(category.trim().toLowerCase());
  const res = await fetchWithTimeout(`${API_BASE}/api/news/${slug}`, FETCH_TIMEOUT_MS, signal);
  if (!res.ok) {
    throw new Error(`News feed request failed (${res.status})`);
  }
  const data = (await res.json()) as NewsApiResponse;
  const resolvedCategory = data.category || category;
  const stories = normalizeStories(Array.isArray(data.stories) ? data.stories : [], resolvedCategory);
  return {
    category: resolvedCategory,
    stories,
    total: typeof data.total === 'number' ? data.total : stories.length,
  };
}
