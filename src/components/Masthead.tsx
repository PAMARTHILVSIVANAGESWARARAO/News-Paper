import {
  Bookmark,
  History,
  RefreshCw,
  Search,
  SlidersHorizontal,
  X,
} from 'lucide-react';
import type {PageRoute, SortMode} from '../types/news';
import {formatMastheadDate} from '../utils/format';

interface MastheadProps {
  activePage: PageRoute;
  onNavigate: (page: PageRoute) => void;
  categories: string[];
  activeCategory: string;
  onSelectCategory: (category: string) => void;
  searchOpen: boolean;
  onToggleSearch: () => void;
  searchQuery: string;
  onSearchChange: (q: string) => void;
  publishers: string[];
  selectedPublisher: string;
  onSelectPublisher: (pub: string) => void;
  sortMode: SortMode;
  onSortChange: (mode: SortMode) => void;
  activeTopic: string | null;
  onClearFilters: () => void;
  savedCount: number;
  onOpenSaved: (tab: 'saved' | 'history') => void;
  onOpenSettings: () => void;
  onRefresh: () => void;
  isRefreshing: boolean;
  resultCount: number;
  totalCount: number;
  searchInputRef: React.RefObject<HTMLInputElement | null>;
}

const PAGE_LINKS: Array<{id: PageRoute; label: string}> = [
  {id: 'home', label: 'Home'},
  {id: 'dashboard', label: 'Dashboard'},
  {id: 'about', label: 'About'},
  {id: 'policy', label: 'Policy'},
  {id: 'contact', label: 'Contact'},
];

export function Masthead({
  activePage,
  onNavigate,
  categories,
  activeCategory,
  onSelectCategory,
  searchOpen,
  onToggleSearch,
  searchQuery,
  onSearchChange,
  publishers,
  selectedPublisher,
  onSelectPublisher,
  sortMode,
  onSortChange,
  activeTopic,
  onClearFilters,
  savedCount,
  onOpenSaved,
  onOpenSettings,
  onRefresh,
  isRefreshing,
  resultCount,
  totalCount,
  searchInputRef,
}: MastheadProps) {
  const hasFilters = Boolean(searchQuery.trim() || selectedPublisher !== 'all' || activeTopic);

  return (
    <header className="w-full bg-base-100 no-print">
      {/* Top utility ribbon matching reference (Date left · Pages & Controls right) */}
      <div className="border-b border-base-300">
        <div className="mx-auto flex max-w-[1280px] flex-wrap items-center justify-between gap-x-4 gap-y-2 px-4 py-2 sm:px-6">
          <div className="flex min-w-0 items-center gap-2 font-mono text-[11px] text-base-content/70">
            <span className="truncate">{formatMastheadDate()}</span>
            <span className="hidden md:inline" aria-hidden="true">
              ·
            </span>
            <span className="hidden md:inline whitespace-nowrap tabular-nums">
              {totalCount > 0 ? `${totalCount} Dispatches` : 'Live Edition'}
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5 sm:gap-x-4 font-mono text-[10.5px] uppercase tracking-[0.09em] text-base-content/75">
            {/* Primary Page Links */}
            <div className="flex items-center gap-3 sm:gap-3.5 border-r border-base-300 pr-3 sm:pr-4">
              {PAGE_LINKS.map((link) => {
                const isActive = activePage === link.id;
                return (
                  <button
                    key={link.id}
                    type="button"
                    onClick={() => onNavigate(link.id)}
                    aria-current={isActive ? 'page' : undefined}
                    className={`whitespace-nowrap shrink-0 transition-colors hover:text-base-content cursor-pointer ${
                      isActive
                        ? 'font-semibold text-base-content underline underline-offset-4'
                        : 'text-base-content/65'
                    }`}
                  >
                    {link.label}
                  </button>
                );
              })}
            </div>

            {/* Utility Actions */}
            <button
              type="button"
              onClick={onRefresh}
              disabled={isRefreshing}
              className="inline-flex items-center gap-1 whitespace-nowrap shrink-0 hover:text-base-content disabled:opacity-50"
              title="Refresh live edition (R)"
            >
              <RefreshCw
                className={`h-3 w-3 ${isRefreshing ? 'animate-spin' : ''}`}
                aria-hidden="true"
              />
              <span className="hidden sm:inline">Refresh</span>
            </button>

            <button
              type="button"
              onClick={() => onOpenSaved('saved')}
              className="inline-flex items-center gap-1 whitespace-nowrap shrink-0 hover:text-base-content"
              title="Saved clippings (B)"
            >
              <Bookmark className="h-3 w-3" aria-hidden="true" />
              <span className="hidden sm:inline">Saved</span>
              {savedCount > 0 && <span className="tabular-nums">({savedCount})</span>}
            </button>

            <button
              type="button"
              onClick={() => onOpenSaved('history')}
              className="hidden xl:inline-flex items-center gap-1 whitespace-nowrap shrink-0 hover:text-base-content"
              title="Reading history"
            >
              <History className="h-3 w-3" aria-hidden="true" />
              <span>History</span>
            </button>

            <button
              type="button"
              onClick={onOpenSettings}
              className="inline-flex items-center gap-1 whitespace-nowrap shrink-0 hover:text-base-content"
              title="Edition preferences"
            >
              <SlidersHorizontal className="h-3 w-3" aria-hidden="true" />
              <span className="hidden sm:inline">Edition</span>
            </button>
          </div>
        </div>
      </div>

      {/* Centered Broadsheet Masthead */}
      <div className="mx-auto max-w-[1280px] px-4 py-6 text-center sm:px-6 sm:py-8">
        <button
          type="button"
          onClick={() => {
            onNavigate('home');
            onClearFilters();
            window.scrollTo({top: 0, behavior: 'smooth'});
          }}
          className="font-display text-[clamp(2.35rem,6vw,4.5rem)] font-extrabold leading-[0.95] tracking-[-0.03em] text-base-content uppercase cursor-pointer hover:opacity-85 transition-opacity"
        >
          The Newspaper
        </button>
      </div>

      {/* Category Navigation Bar framed by double/single hairline rules */}
      <nav aria-label="News sections" className="mx-auto max-w-[1280px] px-4 sm:px-6">
        <div className="flex items-center justify-between gap-3 border-t-[2px] border-b border-base-content py-1">
          <div className="flex min-w-0 flex-1 items-center justify-start gap-1 overflow-x-auto sm:justify-center sm:gap-2">
            {categories.map((category) => {
              const isActive =
                (activePage === 'home' || activePage === 'dashboard') &&
                category.toLowerCase() === activeCategory.toLowerCase();
              return (
                <button
                  key={category}
                  type="button"
                  onClick={() => {
                    onSelectCategory(category);
                    if (activePage !== 'home' && activePage !== 'dashboard') {
                      onNavigate('home');
                    }
                  }}
                  aria-current={isActive ? 'page' : undefined}
                  className={`relative px-2.5 py-2 font-mono text-[11px] uppercase tracking-[0.11em] whitespace-nowrap shrink-0 transition-colors cursor-pointer sm:px-3 ${
                    isActive
                      ? 'font-semibold text-base-content underline decoration-2 underline-offset-[10px]'
                      : 'text-base-content/65 hover:text-base-content hover:underline hover:underline-offset-[10px]'
                  }`}
                >
                  {category}
                </button>
              );
            })}
          </div>

          <button
            type="button"
            onClick={() => {
              if (activePage !== 'home') {
                onNavigate('home');
              }
              onToggleSearch();
            }}
            aria-expanded={searchOpen}
            aria-label={searchOpen ? 'Close search bar' : 'Search articles'}
            title="Search edition (/)"
            className="btn btn-ghost btn-sm h-9 min-h-9 w-9 shrink-0 rounded-none p-0 text-base-content"
          >
            {searchOpen ? <X className="h-4 w-4" /> : <Search className="h-4 w-4" />}
          </button>
        </div>
      </nav>

      {/* Expandable Search & Filter Ribbon (for Front Page) */}
      {searchOpen && activePage === 'home' && (
        <div className="mx-auto max-w-[1280px] px-4 sm:px-6">
          <div className="flex flex-col gap-3 border-b border-base-300 bg-base-200/70 p-4 md:flex-row md:items-center">
            <label className="relative flex flex-1 items-center">
              <Search
                className="pointer-events-none absolute left-3 h-4 w-4 text-base-content/50"
                aria-hidden="true"
              />
              <input
                ref={searchInputRef}
                type="text"
                value={searchQuery}
                onChange={(e) => onSearchChange(e.target.value)}
                placeholder={`Search ${activeCategory} headlines, authors, or publishers…`}
                className="input input-bordered h-10 w-full rounded-none border-base-300 bg-base-100 pl-9 pr-9 text-sm focus:border-base-content focus:outline-none"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => onSearchChange('')}
                  aria-label="Clear search query"
                  className="absolute right-2 p-1 text-base-content/50 hover:text-base-content"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              )}
            </label>

            <div className="flex flex-wrap items-center gap-2">
              {publishers.length > 1 && (
                <select
                  value={selectedPublisher}
                  onChange={(e) => onSelectPublisher(e.target.value)}
                  aria-label="Filter by publisher"
                  className="select select-bordered h-10 min-h-10 rounded-none border-base-300 bg-base-100 font-mono text-xs focus:border-base-content focus:outline-none"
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
                onChange={(e) => onSortChange(e.target.value as SortMode)}
                aria-label="Sort stories"
                className="select select-bordered h-10 min-h-10 rounded-none border-base-300 bg-base-100 font-mono text-xs focus:border-base-content focus:outline-none"
              >
                <option value="newest">Newest First</option>
                <option value="oldest">Oldest First</option>
                <option value="title">Headline A–Z</option>
              </select>

              {hasFilters && (
                <button
                  type="button"
                  onClick={onClearFilters}
                  className="btn btn-outline h-10 min-h-10 rounded-none border-base-content font-mono text-[11px] uppercase tracking-[0.1em] hover:bg-base-content hover:text-base-100"
                >
                  Reset
                </button>
              )}
            </div>
          </div>
          {hasFilters && (
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-base-300 px-1 py-2 font-mono text-[11px] text-base-content/70">
              <span className="tabular-nums">
                Showing {resultCount} of {totalCount} dispatches
                {activeTopic ? ` · Topic: ${activeTopic}` : ''}
                {selectedPublisher !== 'all' ? ` · Source: ${selectedPublisher}` : ''}
              </span>
              <button
                type="button"
                onClick={onClearFilters}
                className="underline underline-offset-2 hover:text-base-content"
              >
                Clear filters
              </button>
            </div>
          )}
        </div>
      )}
    </header>
  );
}
