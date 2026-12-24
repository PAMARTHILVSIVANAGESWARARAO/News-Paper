import {useState} from 'react';
import type {PageRoute} from '../types/news';

interface FooterProps {
  categories: string[];
  activeCategory: string;
  topics: Array<{term: string; count: number}>;
  onNavigate: (page: PageRoute) => void;
  onSelectCategory: (category: string) => void;
  onSelectTopic: (term: string) => void;
  onSubscribe: (email: string) => void;
  onOpenSaved: (tab: 'saved' | 'history') => void;
  onOpenSettings: () => void;
  onRefresh: () => void;
  onToggleFilter: () => void;
}

export function Footer({
  categories,
  activeCategory,
  topics,
  onNavigate,
  onSelectCategory,
  onSelectTopic,
  onSubscribe,
  onOpenSaved,
  onOpenSettings,
  onRefresh,
  onToggleFilter,
}: FooterProps) {
  const [email, setEmail] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = email.trim();
    if (!trimmed || !trimmed.includes('@')) {
      return;
    }
    onSubscribe(trimmed);
    setEmail('');
  };

  return (
    <footer className="mt-14 bg-base-100 no-print">
      {/* Newsletter Dispatch Strip matching reference */}
      <div className="mx-auto max-w-[1280px] px-4 sm:px-6">
        <div className="border-t border-base-300 py-10 text-center">
          <p className="font-display text-[19px] font-medium text-base-content">
            Sign up for the Morning Dispatch:
          </p>
          <form
            onSubmit={handleSubmit}
            className="mx-auto mt-4 flex max-w-md flex-col gap-2 sm:flex-row sm:gap-0"
          >
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Your email address"
              aria-label="Email address for morning dispatch"
              className="input input-bordered h-11 flex-1 rounded-none border-base-300 bg-base-100 text-sm focus:border-base-content focus:outline-none"
            />
            <button
              type="submit"
              className="btn btn-primary h-11 min-h-11 rounded-none px-7 font-mono text-[11px] uppercase tracking-[0.14em]"
            >
              Sign Up
            </button>
          </form>
        </div>
      </div>

      {/* Multi-column broadsheet footer */}
      <div className="border-t-[2px] border-base-content">
        <div className="mx-auto grid max-w-[1280px] grid-cols-1 gap-8 px-4 py-10 sm:grid-cols-2 sm:px-6 lg:grid-cols-4">
          <div>
            <p className="font-display text-[22px] font-extrabold uppercase tracking-[-0.02em] leading-none text-base-content">
              <span className="block text-[10px] font-normal italic tracking-[0.18em] text-base-content/70 mb-1">
                The
              </span>
              Newspaper
            </p>
            <ul className="mt-5 space-y-2 text-[13px] italic text-base-content/75">
              <li>
                <button
                  type="button"
                  onClick={() => onOpenSaved('saved')}
                  className="hover:text-base-content hover:underline underline-offset-2"
                >
                  Saved Clippings
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onOpenSaved('history')}
                  className="hover:text-base-content hover:underline underline-offset-2"
                >
                  Reading History
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={onOpenSettings}
                  className="hover:text-base-content hover:underline underline-offset-2"
                >
                  Edition Preferences
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={onToggleFilter}
                  className="hover:text-base-content hover:underline underline-offset-2"
                >
                  Cycle Ink Photo Filter
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={onRefresh}
                  className="hover:text-base-content hover:underline underline-offset-2"
                >
                  Refresh Live Feed
                </button>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-base-content/80">
              Sections
            </h3>
            <ul className="mt-4 space-y-1.5 text-[13px] italic text-base-content/75">
              {categories.map((cat) => (
                <li key={cat}>
                  <button
                    type="button"
                    onClick={() => {
                      onSelectCategory(cat);
                      onNavigate('home');
                      window.scrollTo({top: 0, behavior: 'smooth'});
                    }}
                    className={`hover:text-base-content hover:underline underline-offset-2 ${
                      cat.toLowerCase() === activeCategory.toLowerCase()
                        ? 'font-semibold text-base-content'
                        : ''
                    }`}
                  >
                    {cat}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-base-content/80">
              Pages
            </h3>
            <ul className="mt-4 space-y-1.5 text-[13px] italic text-base-content/75">
              <li>
                <button
                  type="button"
                  onClick={() => {
                    onNavigate('home');
                    window.scrollTo({top: 0, behavior: 'smooth'});
                  }}
                  className="hover:text-base-content hover:underline underline-offset-2"
                >
                  Front Page (Home)
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => {
                    onNavigate('dashboard');
                    window.scrollTo({top: 0, behavior: 'smooth'});
                  }}
                  className="hover:text-base-content hover:underline underline-offset-2"
                >
                  News Dashboard
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => {
                    onNavigate('about');
                    window.scrollTo({top: 0, behavior: 'smooth'});
                  }}
                  className="hover:text-base-content hover:underline underline-offset-2"
                >
                  About Us
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => {
                    onNavigate('policy');
                    window.scrollTo({top: 0, behavior: 'smooth'});
                  }}
                  className="hover:text-base-content hover:underline underline-offset-2"
                >
                  Editorial Policy
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => {
                    onNavigate('contact');
                    window.scrollTo({top: 0, behavior: 'smooth'});
                  }}
                  className="hover:text-base-content hover:underline underline-offset-2"
                >
                  Contact Us
                </button>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-base-content/80">
              In Today’s Headlines
            </h3>
            <ul className="mt-4 space-y-1.5 text-[13px] italic text-base-content/75">
              {topics.slice(0, 8).map((t) => (
                <li key={t.term}>
                  <button
                    type="button"
                    onClick={() => {
                      onSelectTopic(t.term);
                      window.scrollTo({top: 0, behavior: 'smooth'});
                    }}
                    className="hover:text-base-content hover:underline underline-offset-2"
                  >
                    {t.term}
                  </button>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="border-t border-base-300 py-5 text-center font-mono text-[10.5px] tracking-[0.06em] text-base-content/55">
          The Newspaper © {new Date().getFullYear()} · Headlines link directly to their original publishers
        </div>
      </div>
    </footer>
  );
}
