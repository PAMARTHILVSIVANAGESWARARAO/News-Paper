import type {PageRoute} from '../types/news';

interface PolicyPageProps {
  onNavigate: (page: PageRoute) => void;
}

export function PolicyPage({onNavigate}: PolicyPageProps) {
  return (
    <article className="mx-auto max-w-[820px] px-4 py-10 sm:px-6">
      <div className="border-b border-base-content pb-6">
        <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-base-content/60">
          Standards &amp; Privacy
        </p>
        <h1 className="mt-2 font-display text-[clamp(2rem,3.6vw,2.9rem)] font-bold leading-[1.12] text-base-content">
          Editorial Policy &amp; Archive Notes
        </h1>
        <p className="mt-2 text-sm text-base-content/65">
          How dispatches are sourced, attributed, cached, and protected inside your browser.
        </p>
      </div>

      <div className="mt-8 divide-y divide-base-300">
        <section className="py-6 first:pt-0">
          <h2 className="font-display text-2xl font-bold text-base-content">
            1. Source Attribution &amp; Direct Linking
          </h2>
          <p className="mt-2.5 text-[15.5px] leading-[1.72] text-base-content/80">
            The Newspaper functions strictly as a clean headline index and reading desk. We do not rewrite or republish full copyrighted articles. Every headline, photograph, and “Read More” link redirects straight to the originating newsroom so authors and publishers retain full attribution.
          </p>
        </section>

        <section className="py-6">
          <h2 className="font-display text-2xl font-bold text-base-content">
            2. Live Wire Synchronization &amp; Fallback Editions
          </h2>
          <p className="mt-2.5 text-[15.5px] leading-[1.72] text-base-content/80">
            Upstream news scrapers can experience periodic cold starts. Requests are given a five-minute window to complete cleanly. While a fresh category loads for the first time, a broadsheet skeleton displays for up to sixty seconds before presenting a curated fallback edition so the reading room is never blank. The moment live data finishes arriving, it replaces the fallback view automatically.
          </p>
        </section>

        <section className="py-6">
          <h2 className="font-display text-2xl font-bold text-base-content">
            3. Browser-Local Storage &amp; Privacy
          </h2>
          <p className="mt-2.5 text-[15.5px] leading-[1.72] text-base-content/80">
            Saved clippings, reading history, most-popular click counts, paper theme preferences, newsletter entries, and contact notes are stored exclusively in your browser’s <code>localStorage</code>. Nothing is sent to third-party advertising networks or profiling services, and you may clear both the feed cache and reading history anytime from Edition Settings.
          </p>
        </section>

        <section className="py-6">
          <h2 className="font-display text-2xl font-bold text-base-content">
            4. Photography &amp; Accessibility
          </h2>
          <p className="mt-2.5 text-[15.5px] leading-[1.72] text-base-content/80">
            By default, photographs render through a high-contrast monochrome ink filter to match classic print. Readers who prefer stronger contrast or natural color upon hover can switch filters inside Edition Settings without reloading the page. If an external publisher image cannot be loaded, a neutral broadsheet frame holds the layout cleanly.
          </p>
        </section>
      </div>

      <div className="mt-8 flex flex-wrap gap-3 border-t border-base-300 pt-6">
        <button
          type="button"
          onClick={() => onNavigate('home')}
          className="btn btn-primary h-10 min-h-10 rounded-none font-mono text-[11px] uppercase tracking-[0.12em]"
        >
          Return to Front Page
        </button>
        <button
          type="button"
          onClick={() => onNavigate('contact')}
          className="btn btn-outline h-10 min-h-10 rounded-none border-base-content font-mono text-[11px] uppercase tracking-[0.12em]"
        >
          Submit a Correction
        </button>
      </div>
    </article>
  );
}
