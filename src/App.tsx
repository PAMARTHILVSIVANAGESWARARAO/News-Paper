import {useCallback, useEffect, useMemo, useRef, useState} from 'react';
import {ChevronLeft, ChevronRight} from 'lucide-react';
import {AboutPage} from './components/AboutPage';
import {ContactPage} from './components/ContactPage';
import {DashboardPage} from './components/DashboardPage';
import {FeaturedGrid} from './components/FeaturedGrid';
import {Footer} from './components/Footer';
import {LeftRail} from './components/LeftRail';
import {Masthead} from './components/Masthead';
import {NewsImage} from './components/NewsImage';
import {PolicyPage} from './components/PolicyPage';
import {ReaderModal} from './components/ReaderModal';
import {SavedDrawer} from './components/SavedDrawer';
import {SettingsModal} from './components/SettingsModal';
import {StoryActions} from './components/StoryActions';
import {ToastStack} from './components/ToastStack';
import {getFallbackStories} from './data/fallbackNews';
import {
  DEFAULT_CATEGORIES,
  DEFAULT_CATEGORY,
  SKELETON_GRACE_MS,
  fetchCategories,
  fetchCategoryNews,
} from './services/newsApi';
import type {
  BookmarkItem,
  EditionPreferences,
  HistoryItem,
  ImageFilterMode,
  NormalizedStory,
  PageRoute,
  SortMode,
  ToastMessage,
} from './types/news';
import {
  extractTopTopics,
  formatDeckSummary,
  formatRelativeTime,
  formatStoryDate,
  getStoryByline,
  sanitizeExternalUrl,
} from './utils/format';
import {
  addNewsletterSubscriber,
  clearAllReadingData,
  clearCachedFeeds,
  getBookmarks,
  getCachedCategories,
  getCachedFeed,
  getHistory,
  getLastCategory,
  getPreferences,
  getReadCounts,
  incrementReadCount,
  saveBookmarks,
  saveHistory,
  savePreferences,
  setCachedCategories,
  setCachedFeed,
  setLastCategory,
} from './utils/storage';

const DAILY_FEED_PAGE_SIZE = 5;
const INITIAL_FEATURED_COUNT = 6;
const FEATURED_STEP = 6;

export default function App() {
  const [activePage, setActivePage] = useState<PageRoute>('home');

  const [categories, setCategories] = useState<string[]>(() => {
    const cached = getCachedCategories();
    return cached?.categories?.length ? cached.categories : DEFAULT_CATEGORIES;
  });

  const [activeCategory, setActiveCategory] = useState<string>(() => {
    const last = getLastCategory();
    const initialList = getCachedCategories()?.categories || DEFAULT_CATEGORIES;
    const match = initialList.find((c) => c.toLowerCase() === last.toLowerCase());
    return match || DEFAULT_CATEGORY;
  });

  const [stories, setStories] = useState<NormalizedStory[]>(() => {
    const last = getLastCategory();
    const cached = getCachedFeed(last);
    return cached?.stories || [];
  });
  const [totalAvailable, setTotalAvailable] = useState<number>(() => {
    const last = getLastCategory();
    return getCachedFeed(last)?.total || 0;
  });
  const [lastUpdated, setLastUpdated] = useState<number | null>(() => {
    const last = getLastCategory();
    return getCachedFeed(last)?.fetchedAt || null;
  });
  const [isFallback, setIsFallback] = useState<boolean>(false);

  const [isLoading, setIsLoading] = useState<boolean>(stories.length === 0);
  const [isRefreshing, setIsRefreshing] = useState<boolean>(false);
  const [elapsedSeconds, setElapsedSeconds] = useState<number>(0);

  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedPublisher, setSelectedPublisher] = useState('all');
  const [sortMode, setSortMode] = useState<SortMode>('newest');
  const [activeTopic, setActiveTopic] = useState<string | null>(null);

  const [recommendedIndex, setRecommendedIndex] = useState(0);
  const [dailyFeedPage, setDailyFeedPage] = useState(0);
  const [featuredVisible, setFeaturedVisible] = useState(INITIAL_FEATURED_COUNT);

  const [bookmarks, setBookmarks] = useState<BookmarkItem[]>(() => getBookmarks());
  const [history, setHistory] = useState<HistoryItem[]>(() => getHistory());
  const [readCounts, setReadCounts] = useState<Record<string, number>>(() => getReadCounts());
  const [prefs, setPrefs] = useState<EditionPreferences>(() => getPreferences());

  const [previewStory, setPreviewStory] = useState<NormalizedStory | null>(null);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [drawerTab, setDrawerTab] = useState<'saved' | 'history'>('saved');
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const searchInputRef = useRef<HTMLInputElement | null>(null);
  const requestSeqRef = useRef(0);
  const skeletonTimerRef = useRef<number | null>(null);
  const elapsedIntervalRef = useRef<number | null>(null);

  const clearTimers = useCallback(() => {
    if (skeletonTimerRef.current !== null) {
      window.clearTimeout(skeletonTimerRef.current);
      skeletonTimerRef.current = null;
    }
    if (elapsedIntervalRef.current !== null) {
      window.clearInterval(elapsedIntervalRef.current);
      elapsedIntervalRef.current = null;
    }
  }, []);

  const pushToast = useCallback(
    (title: string, detail?: string, tone: ToastMessage['tone'] = 'neutral') => {
      const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
      setToasts((prev) => [...prev.slice(-3), {id, title, detail, tone}]);
      window.setTimeout(() => {
        setToasts((prev) => prev.filter((item) => item.id !== id));
      }, 4000);
    },
    [],
  );

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const applyFallbackEdition = useCallback(
    (category: string, announce = true) => {
      const fallback = getFallbackStories(category);
      setStories(fallback);
      setTotalAvailable(fallback.length);
      setIsFallback(true);
      setIsLoading(false);
      if (announce) {
        pushToast(
          `${category} Archive Edition`,
          'Showing preview stories while live wire continues syncing.',
        );
      }
    },
    [pushToast],
  );

  // Sync DaisyUI theme and Tailwind dark class
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', prefs.paperTheme);
    if (prefs.paperTheme === 'evening') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
    savePreferences(prefs);
  }, [prefs]);

  // Load live categories in background (5-minute timeout, silently keeps defaults)
  useEffect(() => {
    const controller = new AbortController();
    fetchCategories(controller.signal)
      .then((liveCats) => {
        setCategories(liveCats);
        setCachedCategories(liveCats);
        setActiveCategory((current) => {
          const matched = liveCats.find((c) => c.toLowerCase() === current.toLowerCase());
          return matched || liveCats[0];
        });
      })
      .catch(() => {
        // Silently keep cached or default categories
      });
    return () => controller.abort();
  }, []);

  // Load category news with:
  // - 5-minute live fetch timeout
  // - 1-minute skeleton grace period before displaying fallback edition (while fetch keeps running)
  // - Never shows an "Unavailable" error wall
  const loadCategory = useCallback(
    async (category: string, options?: {forceToast?: boolean; silent?: boolean}) => {
      const seq = ++requestSeqRef.current;
      const slug = category.trim().toLowerCase();
      setLastCategory(slug);
      clearTimers();

      const cached = getCachedFeed(slug);
      const hasCached = Boolean(cached && cached.stories.length > 0);
      let showedFallbackThisRun = false;

      if (hasCached && cached && !options?.silent) {
        setStories(cached.stories);
        setTotalAvailable(cached.total);
        setLastUpdated(cached.fetchedAt);
        setIsFallback(false);
        setIsLoading(false);
        setIsRefreshing(true);
      } else if (!options?.silent) {
        // Show skeleton for 1 minute, then display fallback while fetch continues up to 5 min
        setStories([]);
        setIsFallback(false);
        setIsLoading(true);
        setIsRefreshing(true);
        setElapsedSeconds(0);

        elapsedIntervalRef.current = window.setInterval(() => {
          setElapsedSeconds((prev) => prev + 1);
        }, 1000);

        skeletonTimerRef.current = window.setTimeout(() => {
          if (seq !== requestSeqRef.current) {
            return;
          }
          showedFallbackThisRun = true;
          clearTimers();
          applyFallbackEdition(category, true);
        }, SKELETON_GRACE_MS);
      } else {
        setIsRefreshing(true);
      }

      try {
        const result = await fetchCategoryNews(slug);
        if (seq !== requestSeqRef.current) {
          return;
        }
        clearTimers();
        if (result.stories.length > 0) {
          const now = Date.now();
          setStories(result.stories);
          setTotalAvailable(result.total);
          setLastUpdated(now);
          setIsFallback(false);
          setCachedFeed({
            category: slug,
            fetchedAt: now,
            total: result.total,
            stories: result.stories,
          });
          if (options?.forceToast || showedFallbackThisRun) {
            pushToast(
              `Live ${result.category} Edition Ready`,
              `Loaded ${result.stories.length} fresh dispatches.`,
              'success',
            );
          }
        } else if (!hasCached) {
          applyFallbackEdition(category, true);
        }
      } catch {
        if (seq !== requestSeqRef.current) {
          return;
        }
        clearTimers();
        if (hasCached && cached) {
          if (options?.forceToast) {
            pushToast(
              `Keeping Cached ${category} Edition`,
              'Live feed is still warming up.',
            );
          }
        } else if (!showedFallbackThisRun) {
          applyFallbackEdition(category, true);
        }
      } finally {
        if (seq === requestSeqRef.current) {
          setIsLoading(false);
          setIsRefreshing(false);
        }
      }
    },
    [applyFallbackEdition, clearTimers, pushToast],
  );

  // Trigger fetch whenever active category changes
  useEffect(() => {
    setDailyFeedPage(0);
    setFeaturedVisible(INITIAL_FEATURED_COUNT);
    setRecommendedIndex(0);
    setSelectedPublisher('all');
    setActiveTopic(null);
    loadCategory(activeCategory);
    return () => {
      clearTimers();
    };
  }, [activeCategory, loadCategory, clearTimers]);

  // Background auto-refresh
  useEffect(() => {
    if (prefs.autoRefreshMinutes <= 0) {
      return;
    }
    const ms = prefs.autoRefreshMinutes * 60 * 1000;
    const timer = window.setInterval(() => {
      loadCategory(activeCategory, {silent: true});
    }, ms);
    return () => window.clearInterval(timer);
  }, [prefs.autoRefreshMinutes, activeCategory, loadCategory]);

  // Global keyboard shortcuts
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const isTyping =
        target?.tagName === 'INPUT' ||
        target?.tagName === 'TEXTAREA' ||
        target?.tagName === 'SELECT' ||
        target?.isContentEditable;

      if (isTyping) {
        if (e.key === 'Escape' && searchOpen) {
          setSearchOpen(false);
        }
        return;
      }

      if (e.key === '/') {
        e.preventDefault();
        setActivePage('home');
        setSearchOpen(true);
        window.setTimeout(() => searchInputRef.current?.focus(), 40);
      } else if (e.key === 'b' || e.key === 'B') {
        e.preventDefault();
        setDrawerTab('saved');
        setDrawerOpen(true);
      } else if (e.key === 'r' || e.key === 'R') {
        e.preventDefault();
        loadCategory(activeCategory, {forceToast: true});
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [activeCategory, loadCategory, searchOpen]);

  const savedIds = useMemo(
    () => new Set(bookmarks.map((item) => item.story.id)),
    [bookmarks],
  );
  const readIds = useMemo(
    () => new Set(history.map((item) => item.story.id)),
    [history],
  );

  const publishers = useMemo(() => {
    const set = new Set<string>();
    stories.forEach((s) => {
      if (s.primary.publisher) {
        set.add(s.primary.publisher);
      }
    });
    return Array.from(set).sort((a, b) => a.localeCompare(b));
  }, [stories]);

  const topics = useMemo(() => extractTopTopics(stories, 14), [stories]);

  const filteredStories = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    const topicLower = activeTopic?.toLowerCase() || '';

    const result = stories.filter((story) => {
      if (selectedPublisher !== 'all' && story.primary.publisher !== selectedPublisher) {
        return false;
      }
      if (topicLower && !story.headline.toLowerCase().includes(topicLower)) {
        return false;
      }
      if (query) {
        const hay = `${story.headline} ${story.primary.author} ${story.primary.publisher} ${story.category}`.toLowerCase();
        if (!hay.includes(query)) {
          return false;
        }
      }
      return true;
    });

    const sorted = [...result];
    if (sortMode === 'oldest') {
      sorted.sort((a, b) => a.publishedTimestamp - b.publishedTimestamp);
    } else if (sortMode === 'title') {
      sorted.sort((a, b) => a.headline.localeCompare(b.headline));
    } else {
      sorted.sort((a, b) => b.publishedTimestamp - a.publishedTimestamp);
    }
    return sorted;
  }, [stories, searchQuery, selectedPublisher, activeTopic, sortMode]);

  const leadStory = filteredStories[0] || null;
  const breakingStack = filteredStories.slice(1, 3);
  const dailyFeedPool = filteredStories.slice(3, 18);
  const dailyFeedTotalPages = Math.max(
    1,
    Math.ceil(dailyFeedPool.length / DAILY_FEED_PAGE_SIZE),
  );
  const safeDailyPage = dailyFeedPage % dailyFeedTotalPages;
  const dailyFeedSlice = dailyFeedPool.slice(
    safeDailyPage * DAILY_FEED_PAGE_SIZE,
    (safeDailyPage + 1) * DAILY_FEED_PAGE_SIZE,
  );

  const featuredPool =
    filteredStories.length > 8 ? filteredStories.slice(8) : filteredStories.slice(1);
  const featuredSlice = featuredPool.slice(0, featuredVisible);

  const latestSidebarStories = stories.slice(0, 9);
  const recommendedStories = useMemo(() => {
    const withImg = stories.filter((s) => Boolean(s.primary.image_url));
    return (withImg.length > 0 ? withImg : stories).slice(1, 7);
  }, [stories]);

  const popularStories = useMemo(() => {
    const scored = stories.map((story, idx) => ({
      story,
      reads: readCounts[story.id] || 0,
      fallbackIdx: idx,
    }));
    scored.sort((a, b) => b.reads - a.reads || a.fallbackIdx - b.fallbackIdx);
    return scored.slice(0, 5).map(({story, reads}) => ({story, reads}));
  }, [stories, readCounts]);

  const handleOpenExternal = useCallback((story: NormalizedStory) => {
    const nextCounts = incrementReadCount(story.id);
    setReadCounts(nextCounts);

    setHistory((prev) => {
      const filtered = prev.filter((item) => item.story.id !== story.id);
      const next: HistoryItem[] = [{story, readAt: Date.now()}, ...filtered].slice(0, 120);
      saveHistory(next);
      return next;
    });
  }, []);

  const handleToggleSave = useCallback(
    (story: NormalizedStory) => {
      setBookmarks((prev) => {
        const exists = prev.some((item) => item.story.id === story.id);
        if (exists) {
          const next = prev.filter((item) => item.story.id !== story.id);
          saveBookmarks(next);
          pushToast('Removed from Clippings', story.headline);
          return next;
        }
        const next: BookmarkItem[] = [{story, savedAt: Date.now()}, ...prev];
        saveBookmarks(next);
        pushToast('Saved to Clippings', story.headline, 'success');
        return next;
      });
    },
    [pushToast],
  );

  const handleCopyLink = useCallback(
    async (story: NormalizedStory) => {
      const safeUrl = sanitizeExternalUrl(story.primary.url);
      if (!safeUrl) {
        pushToast('No valid URL available', undefined, 'error');
        return;
      }
      try {
        await navigator.clipboard.writeText(safeUrl);
        pushToast('Link Copied', 'Ready to share article address.', 'success');
      } catch {
        pushToast('Copy Failed', 'Please open the article to copy its address.', 'error');
      }
    },
    [pushToast],
  );

  const handleSelectTopic = useCallback(
    (term: string) => {
      setActivePage('home');
      setActiveTopic((prev) => {
        const next = prev?.toLowerCase() === term.toLowerCase() ? null : term;
        if (next) {
          setSearchOpen(true);
          pushToast(`Filtered by "${next}"`, 'Click topic again to clear.');
        }
        return next;
      });
    },
    [pushToast],
  );

  const handleClearFilters = useCallback(() => {
    setSearchQuery('');
    setSelectedPublisher('all');
    setActiveTopic(null);
    setSortMode('newest');
  }, []);

  const handleExportBookmarks = useCallback(() => {
    const payload = bookmarks.map((b) => ({
      headline: b.story.headline,
      category: b.story.category,
      publisher: b.story.primary.publisher,
      author: b.story.primary.author,
      url: b.story.primary.url,
      published_ist: b.story.primary.published_ist,
      savedAt: new Date(b.savedAt).toISOString(),
    }));
    const blob = new Blob([JSON.stringify(payload, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `the-newspaper-clippings-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    pushToast('Clippings Exported', `Downloaded ${payload.length} saved stories.`, 'success');
  }, [bookmarks, pushToast]);

  const handleSubscribe = useCallback(
    (email: string) => {
      const {added} = addNewsletterSubscriber(email);
      if (added) {
        pushToast('Subscribed to Morning Dispatch', `${email} added locally.`, 'success');
      } else {
        pushToast('Already Subscribed', `${email} is already on your list.`);
      }
    },
    [pushToast],
  );

  const handleCycleFilter = useCallback(() => {
    const order: ImageFilterMode[] = ['classic', 'contrast', 'hover'];
    setPrefs((prev) => {
      const nextMode = order[(order.indexOf(prev.imageFilter) + 1) % order.length];
      const label =
        nextMode === 'contrast'
          ? 'High Contrast Ink'
          : nextMode === 'hover'
          ? 'Color on Hover'
          : 'Classic Black & White';
      pushToast('Photo Filter Updated', label);
      return {...prev, imageFilter: nextMode};
    });
  }, [pushToast]);

  const scaleClass =
    prefs.typeScale === 'compact'
      ? 'scale-compact'
      : prefs.typeScale === 'large'
      ? 'scale-large'
      : 'scale-standard';

  const progressPct = Math.min(100, Math.round((elapsedSeconds / (SKELETON_GRACE_MS / 1000)) * 100));

  const renderSkeletonBroadsheet = () => (
    <div className="mx-auto max-w-[1280px] px-4 pt-6 sm:px-6 sm:pt-8">
      {/* Subtle 1-minute typesetting progress strip */}
      <div className="mb-6 border border-base-300 bg-base-200/50 px-4 py-3">
        <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-[11px] uppercase tracking-[0.1em] text-base-content/70">
          <span>
            Typesetting live {activeCategory} edition · {elapsedSeconds}s / 60s
          </span>
          <button
            type="button"
            onClick={() => {
              clearTimers();
              applyFallbackEdition(activeCategory, true);
            }}
            className="underline underline-offset-2 hover:text-base-content"
          >
            Preview Archive Edition Now
          </button>
        </div>
        <div className="mt-2 h-1 w-full bg-base-300">
          <div
            className="h-full bg-base-content transition-all duration-1000 ease-linear"
            style={{width: `${progressPct}%`}}
          />
        </div>
      </div>

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-[240px_1fr]">
        <div className="hidden space-y-4 lg:block lg:border-r lg:border-base-300 lg:pr-6">
          <div className="skeleton h-4 w-32 rounded-none" />
          {Array.from({length: 7}).map((_, i) => (
            <div key={i} className="skeleton h-3.5 w-full rounded-none" />
          ))}
          <div className="skeleton mt-6 aspect-[4/3] w-full rounded-none" />
        </div>
        <div>
          <div className="grid grid-cols-1 gap-8 xl:grid-cols-[1.75fr_1fr]">
            <div className="space-y-4">
              <div className="skeleton h-7 w-48 rounded-none" />
              <div className="skeleton aspect-[16/10] w-full rounded-none" />
              <div className="skeleton h-8 w-5/6 rounded-none" />
              <div className="skeleton h-4 w-full rounded-none" />
              <div className="skeleton h-4 w-2/3 rounded-none" />
            </div>
            <div className="space-y-5 xl:border-l xl:border-base-300 xl:pl-6">
              <div className="skeleton h-7 w-36 rounded-none" />
              {Array.from({length: 5}).map((_, i) => (
                <div key={i} className="space-y-2 border-b border-base-300 pb-4">
                  <div className="skeleton h-3 w-24 rounded-none" />
                  <div className="skeleton h-5 w-full rounded-none" />
                  <div className="skeleton h-3 w-3/4 rounded-none" />
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );

  return (
    <div className={`min-h-screen bg-base-100 text-base-content ${scaleClass}`}>
      <Masthead
        activePage={activePage}
        onNavigate={(page) => {
          setActivePage(page);
          window.scrollTo({top: 0, behavior: 'smooth'});
        }}
        categories={categories}
        activeCategory={activeCategory}
        onSelectCategory={setActiveCategory}
        searchOpen={searchOpen}
        onToggleSearch={() => {
          setSearchOpen((prev) => {
            const next = !prev;
            if (next) {
              window.setTimeout(() => searchInputRef.current?.focus(), 40);
            }
            return next;
          });
        }}
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        publishers={publishers}
        selectedPublisher={selectedPublisher}
        onSelectPublisher={setSelectedPublisher}
        sortMode={sortMode}
        onSortChange={setSortMode}
        activeTopic={activeTopic}
        onClearFilters={handleClearFilters}
        savedCount={bookmarks.length}
        onOpenSaved={(tab) => {
          setDrawerTab(tab);
          setDrawerOpen(true);
        }}
        onOpenSettings={() => setSettingsOpen(true)}
        onRefresh={() => loadCategory(activeCategory, {forceToast: true})}
        isRefreshing={isRefreshing}
        resultCount={filteredStories.length}
        totalCount={totalAvailable || stories.length}
        searchInputRef={searchInputRef}
      />

      {/* Active Page Router */}
      <main>
        {activePage === 'about' ? (
          <AboutPage
            categories={categories}
            onNavigate={setActivePage}
            onSelectCategory={setActiveCategory}
          />
        ) : activePage === 'policy' ? (
          <PolicyPage onNavigate={setActivePage} />
        ) : activePage === 'contact' ? (
          <ContactPage onNotify={pushToast} />
        ) : isLoading ? (
          renderSkeletonBroadsheet()
        ) : activePage === 'dashboard' ? (
          <DashboardPage
            categories={categories}
            activeCategory={activeCategory}
            onSelectCategory={setActiveCategory}
            stories={stories}
            totalAvailable={totalAvailable || stories.length}
            isFallback={isFallback}
            isRefreshing={isRefreshing}
            lastUpdated={lastUpdated}
            filterMode={prefs.imageFilter}
            savedIds={savedIds}
            readIds={readIds}
            onRefresh={() => loadCategory(activeCategory, {forceToast: true})}
            onOpenExternal={handleOpenExternal}
            onToggleSave={handleToggleSave}
            onCopyLink={handleCopyLink}
            onPreview={setPreviewStory}
          />
        ) : (
          <div className="mx-auto max-w-[1280px] px-4 pt-6 sm:px-6 sm:pt-8">
            <div className="grid grid-cols-1 gap-8 lg:grid-cols-[240px_1fr]">
              {/* Left Sidebar Rail */}
              <div className="order-2 lg:order-1">
                <LeftRail
                  latestStories={latestSidebarStories}
                  recommendedStories={recommendedStories}
                  recommendedIndex={recommendedIndex}
                  onChangeRecommendedIndex={setRecommendedIndex}
                  popularStories={popularStories}
                  topics={topics}
                  activeTopic={activeTopic}
                  onSelectTopic={handleSelectTopic}
                  filterMode={prefs.imageFilter}
                  readIds={readIds}
                  savedCount={bookmarks.length}
                  historyCount={history.length}
                  publisherCount={publishers.length}
                  onOpenExternal={handleOpenExternal}
                  onOpenSaved={(tab) => {
                    setDrawerTab(tab);
                    setDrawerOpen(true);
                  }}
                />
              </div>

              {/* Primary Broadsheet Content */}
              <div className="order-1 min-w-0 lg:order-2">
                {filteredStories.length === 0 ? (
                  <section className="border border-base-300 bg-base-200/40 p-10 text-center">
                    <h2 className="font-display text-2xl font-bold">
                      No matching dispatches
                    </h2>
                    <p className="mt-2 text-sm text-base-content/70">
                      Adjust your search phrase, publisher filter, or selected topic to view all{' '}
                      {activeCategory} articles.
                    </p>
                    <button
                      type="button"
                      onClick={handleClearFilters}
                      className="btn btn-outline mt-5 h-10 min-h-10 rounded-none border-base-content font-mono text-[11px] uppercase tracking-[0.12em]"
                    >
                      Reset Filters
                    </button>
                  </section>
                ) : (
                  <>
                    {/* Center Breaking News + Right Daily Feed Split */}
                    <div className="grid grid-cols-1 gap-8 xl:grid-cols-[1.72fr_1fr]">
                      <section aria-label="Breaking News">
                        <div className="mb-5 flex flex-wrap items-baseline justify-between gap-2 border-b border-base-300 pb-2.5">
                          <h1 className="font-display text-[28px] font-semibold italic leading-tight text-base-content">
                            {searchQuery || activeTopic || selectedPublisher !== 'all'
                              ? 'Filtered Dispatches'
                              : activeCategory === 'India'
                              ? 'Breaking News'
                              : `${activeCategory} Lead`}
                          </h1>
                          <span className="font-mono text-[10.5px] uppercase tracking-[0.08em] text-base-content/55">
                            {isFallback
                              ? isRefreshing
                                ? 'Archive Edition · Syncing Live…'
                                : 'Archive Edition'
                              : lastUpdated
                              ? `Updated ${formatRelativeTime(lastUpdated)}`
                              : 'Live Edition'}
                          </span>
                        </div>

                        {leadStory && (
                          <article className="group border-b border-base-300 pb-6">
                            <a
                              href={sanitizeExternalUrl(leadStory.primary.url) || '#'}
                              target="_blank"
                              rel="noopener noreferrer"
                              onClick={() => handleOpenExternal(leadStory)}
                              className="block"
                            >
                              <NewsImage
                                src={leadStory.primary.image_url}
                                alt={leadStory.headline}
                                category={leadStory.category}
                                publisher={leadStory.primary.publisher}
                                aspectClass="aspect-[16/10]"
                                filterMode={prefs.imageFilter}
                                priority
                              />
                            </a>

                            <div className="mt-3.5 flex flex-wrap items-center gap-x-2 gap-y-0.5 font-mono text-[10.5px] uppercase tracking-[0.08em] text-base-content/60">
                              <span>{formatStoryDate(leadStory.primary.published_ist)}</span>
                              <span aria-hidden="true">·</span>
                              <span>{leadStory.category}</span>
                              <span aria-hidden="true">·</span>
                              <span>By {getStoryByline(leadStory)}</span>
                              {leadStory.articles.length > 1 && (
                                <>
                                  <span aria-hidden="true">·</span>
                                  <span>{leadStory.articles.length} Sources</span>
                                </>
                              )}
                            </div>

                            <h2 className="mt-2 font-display text-[clamp(1.65rem,2.6vw,2.2rem)] font-bold leading-[1.15] text-base-content">
                              <a
                                href={sanitizeExternalUrl(leadStory.primary.url) || '#'}
                                target="_blank"
                                rel="noopener noreferrer"
                                onClick={() => handleOpenExternal(leadStory)}
                                className={`hover:underline underline-offset-4 ${
                                  readIds.has(leadStory.id) ? 'text-base-content/75' : ''
                                }`}
                              >
                                {leadStory.headline}
                              </a>
                            </h2>

                            <p className="mt-2.5 max-w-prose text-[15px] leading-[1.6] text-base-content/80">
                              {formatDeckSummary(leadStory)}
                            </p>

                            <StoryActions
                              story={leadStory}
                              isSaved={savedIds.has(leadStory.id)}
                              onOpenExternal={handleOpenExternal}
                              onToggleSave={handleToggleSave}
                              onCopyLink={handleCopyLink}
                              onPreview={setPreviewStory}
                            />
                          </article>
                        )}

                        <div className="divide-y divide-base-300">
                          {breakingStack.map((story) => {
                            const safeUrl = sanitizeExternalUrl(story.primary.url);
                            const isRead = readIds.has(story.id);
                            return (
                              <article key={story.id} className="py-5">
                                <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 font-mono text-[10.5px] uppercase tracking-[0.07em] text-base-content/55">
                                  <span>{formatStoryDate(story.primary.published_ist)}</span>
                                  <span aria-hidden="true">·</span>
                                  <span>{story.category}</span>
                                  <span aria-hidden="true">·</span>
                                  <span>By {getStoryByline(story)}</span>
                                </div>
                                <h3 className="mt-1.5 font-display text-[22px] font-bold leading-[1.2] text-base-content">
                                  <a
                                    href={safeUrl || '#'}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    onClick={() => handleOpenExternal(story)}
                                    className={`hover:underline underline-offset-2 ${
                                      isRead ? 'text-base-content/70' : ''
                                    }`}
                                  >
                                    {story.headline}
                                  </a>
                                </h3>
                                <p className="mt-2 max-w-prose text-[14.5px] leading-[1.58] text-base-content/75">
                                  {formatDeckSummary(story)}
                                </p>
                                <StoryActions
                                  story={story}
                                  isSaved={savedIds.has(story.id)}
                                  compact
                                  onOpenExternal={handleOpenExternal}
                                  onToggleSave={handleToggleSave}
                                  onCopyLink={handleCopyLink}
                                  onPreview={setPreviewStory}
                                />
                              </article>
                            );
                          })}
                        </div>
                      </section>

                      {/* Right Rail: Daily Feed */}
                      <section
                        aria-label="Daily Feed"
                        className="xl:border-l xl:border-base-300 xl:pl-6"
                      >
                        <div className="mb-4 flex items-baseline justify-between gap-2 border-b border-base-300 pb-2.5">
                          <h2 className="font-display text-[26px] font-semibold italic leading-tight text-base-content">
                            Daily Feed
                          </h2>
                          <span className="font-mono text-[10.5px] uppercase tracking-[0.08em] text-base-content/55 tabular-nums">
                            {safeDailyPage + 1}/{dailyFeedTotalPages}
                          </span>
                        </div>

                        <div className="divide-y divide-base-300">
                          {dailyFeedSlice.map((story) => {
                            const safeUrl = sanitizeExternalUrl(story.primary.url);
                            const isRead = readIds.has(story.id);
                            return (
                              <article key={story.id} className="py-4 first:pt-1">
                                <p className="font-mono text-[10px] uppercase tracking-[0.1em] text-base-content/55">
                                  In {story.category} · {formatRelativeTime(story.publishedTimestamp)}
                                </p>
                                <h3 className="mt-1 font-display text-[17px] font-bold leading-[1.26] text-base-content">
                                  <a
                                    href={safeUrl || '#'}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    onClick={() => handleOpenExternal(story)}
                                    className={`hover:underline underline-offset-2 ${
                                      isRead ? 'text-base-content/65' : ''
                                    }`}
                                  >
                                    {story.headline}
                                  </a>
                                </h3>
                                <p className="mt-1.5 text-[13px] leading-[1.48] text-base-content/75">
                                  {story.primary.publisher}
                                  {story.primary.author &&
                                  story.primary.author.toLowerCase() !==
                                    story.primary.publisher.toLowerCase()
                                    ? ` — ${story.primary.author}`
                                    : ''}
                                </p>
                                <StoryActions
                                  story={story}
                                  isSaved={savedIds.has(story.id)}
                                  compact
                                  onOpenExternal={handleOpenExternal}
                                  onToggleSave={handleToggleSave}
                                  onCopyLink={handleCopyLink}
                                  onPreview={setPreviewStory}
                                />
                              </article>
                            );
                          })}
                        </div>

                        {dailyFeedPool.length > DAILY_FEED_PAGE_SIZE && (
                          <div className="mt-3 flex items-center justify-between border-t border-base-300 pt-3">
                            <button
                              type="button"
                              onClick={() =>
                                setDailyFeedPage((prev) => (prev + 1) % dailyFeedTotalPages)
                              }
                              className="font-mono text-[10.5px] font-medium uppercase tracking-[0.12em] text-base-content hover:underline underline-offset-4"
                            >
                              View More Posts
                            </button>
                            <div className="flex items-center gap-0.5">
                              <button
                                type="button"
                                onClick={() =>
                                  setDailyFeedPage(
                                    (prev) =>
                                      (prev - 1 + dailyFeedTotalPages) % dailyFeedTotalPages,
                                  )
                                }
                                aria-label="Previous daily feed page"
                                className="btn btn-ghost btn-xs h-7 min-h-7 w-7 rounded-none p-0 text-base-content/75 hover:text-base-content"
                              >
                                <ChevronLeft className="h-3.5 w-3.5" />
                              </button>
                              <button
                                type="button"
                                onClick={() =>
                                  setDailyFeedPage((prev) => (prev + 1) % dailyFeedTotalPages)
                                }
                                aria-label="Next daily feed page"
                                className="btn btn-ghost btn-xs h-7 min-h-7 w-7 rounded-none p-0 text-base-content/75 hover:text-base-content"
                              >
                                <ChevronRight className="h-3.5 w-3.5" />
                              </button>
                            </div>
                          </div>
                        )}
                      </section>
                    </div>

                    {/* Featured Stories 3-Column Grid */}
                    <FeaturedGrid
                      stories={featuredSlice}
                      totalAvailable={featuredPool.length}
                      canLoadMore={featuredVisible < featuredPool.length}
                      onLoadMore={() => setFeaturedVisible((prev) => prev + FEATURED_STEP)}
                      filterMode={prefs.imageFilter}
                      savedIds={savedIds}
                      readIds={readIds}
                      onOpenExternal={handleOpenExternal}
                      onToggleSave={handleToggleSave}
                      onCopyLink={handleCopyLink}
                      onPreview={setPreviewStory}
                    />
                  </>
                )}
              </div>
            </div>
          </div>
        )}
      </main>

      <Footer
        categories={categories}
        activeCategory={activeCategory}
        topics={topics}
        onNavigate={(page) => {
          setActivePage(page);
          window.scrollTo({top: 0, behavior: 'smooth'});
        }}
        onSelectCategory={setActiveCategory}
        onSelectTopic={handleSelectTopic}
        onSubscribe={handleSubscribe}
        onOpenSaved={(tab) => {
          setDrawerTab(tab);
          setDrawerOpen(true);
        }}
        onOpenSettings={() => setSettingsOpen(true)}
        onRefresh={() => loadCategory(activeCategory, {forceToast: true})}
        onToggleFilter={handleCycleFilter}
      />

      {/* Modals, Drawer & DaisyUI Toasts */}
      <ReaderModal
        story={previewStory}
        isSaved={previewStory ? savedIds.has(previewStory.id) : false}
        filterMode={prefs.imageFilter}
        onClose={() => setPreviewStory(null)}
        onOpenExternal={(story) => handleOpenExternal(story)}
        onToggleSave={handleToggleSave}
        onCopyLink={handleCopyLink}
      />

      <SavedDrawer
        open={drawerOpen}
        activeTab={drawerTab}
        onTabChange={setDrawerTab}
        bookmarks={bookmarks}
        history={history}
        onClose={() => setDrawerOpen(false)}
        onRemoveBookmark={(id) => {
          const target = bookmarks.find((b) => b.story.id === id);
          const next = bookmarks.filter((b) => b.story.id !== id);
          setBookmarks(next);
          saveBookmarks(next);
          if (target) {
            pushToast('Removed from Clippings', target.story.headline);
          }
        }}
        onClearBookmarks={() => {
          setBookmarks([]);
          saveBookmarks([]);
          pushToast('Clippings Cleared', 'All saved stories removed.');
        }}
        onClearHistory={() => {
          setHistory([]);
          saveHistory([]);
          setReadCounts({});
          pushToast('Reading History Cleared');
        }}
        onExportBookmarks={handleExportBookmarks}
        onOpenExternal={handleOpenExternal}
      />

      <SettingsModal
        open={settingsOpen}
        prefs={prefs}
        onUpdatePrefs={(next) => {
          setPrefs(next);
          pushToast('Edition Preferences Saved');
        }}
        onClearCache={() => {
          clearCachedFeeds();
          pushToast('Feed Cache Cleared', 'Reloading fresh edition…');
          loadCategory(activeCategory, {forceToast: true});
        }}
        onClearReadingData={() => {
          clearAllReadingData();
          setBookmarks([]);
          setHistory([]);
          setReadCounts({});
          pushToast('Local Reading Data Reset');
        }}
        onClose={() => setSettingsOpen(false)}
      />

      <ToastStack toasts={toasts} onDismiss={dismissToast} />
    </div>
  );
}
