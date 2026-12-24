export interface Article {
  author: string;
  category: string;
  image_url: string;
  published_ist: string;
  publisher: string;
  source_icon: string;
  story_id: string;
  title: string;
  url: string;
}

export interface Story {
  articles: Article[];
  headline: string;
}

export interface NewsApiResponse {
  category: string;
  stories: Story[];
  total: number;
}

export interface NormalizedStory {
  id: string;
  headline: string;
  category: string;
  primary: Article;
  articles: Article[];
  publishedTimestamp: number;
}

export interface CachedCategoryFeed {
  category: string;
  fetchedAt: number;
  total: number;
  stories: NormalizedStory[];
}

export interface BookmarkItem {
  story: NormalizedStory;
  savedAt: number;
}

export interface HistoryItem {
  story: NormalizedStory;
  readAt: number;
}

export type ImageFilterMode = 'classic' | 'contrast' | 'hover';
export type PaperTheme = 'broadsheet' | 'archival' | 'evening';
export type TypeScale = 'compact' | 'standard' | 'large';
export type SortMode = 'newest' | 'oldest' | 'title';
export type PageRoute = 'home' | 'dashboard' | 'about' | 'policy' | 'contact';

export interface EditionPreferences {
  paperTheme: PaperTheme;
  imageFilter: ImageFilterMode;
  typeScale: TypeScale;
  autoRefreshMinutes: number;
}

export interface ToastMessage {
  id: string;
  title: string;
  detail?: string;
  tone: 'neutral' | 'error' | 'success';
}
