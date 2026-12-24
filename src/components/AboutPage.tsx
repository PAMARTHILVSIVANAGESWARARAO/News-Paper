import type {PageRoute} from '../types/news';

interface AboutPageProps {
  categories: string[];
  onNavigate: (page: PageRoute) => void;
  onSelectCategory: (category: string) => void;
}

export function AboutPage({
  categories,
  onNavigate,
  onSelectCategory,
}: AboutPageProps) {
  return (
    <article className="mx-auto max-w-[920px] px-4 py-10 sm:px-6">
      <div className="border-b border-base-content pb-6">
        <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-base-content/60">
          Masthead &amp; Mission
        </p>
        <h1 className="mt-2 font-display text-[clamp(2.1rem,4vw,3.1rem)] font-bold leading-[1.1] text-base-content">
          About The Newspaper
        </h1>
        <p className="mt-3 max-w-2xl text-[17px] italic leading-relaxed text-base-content/75">
          A calm, monochrome digital broadsheet designed to strip away visual noise and restore the clarity of classic morning print.
        </p>
      </div>

      <div className="mt-8 grid grid-cols-1 gap-10 md:grid-cols-[1.5fr_1fr]">
        <div className="space-y-5 text-[16px] leading-[1.78] text-base-content/85">
          <p className="first-letter:float-left first-letter:mr-2.5 first-letter:mt-1 first-letter:font-display first-letter:text-5xl first-letter:font-bold first-letter:leading-none first-letter:text-base-content">
            Modern news feeds often compete for attention with flashing banners, auto-playing video, and saturated pop-ups. The Newspaper takes the opposite path: high-contrast black ink, generous newsprint margins, disciplined serif typography, and grayscale photography that keeps the focus squarely on the headline.
          </p>
          <p>
            Every edition opens on the <strong>India</strong> desk by default and organises live wire stories across {categories.length} dedicated sections. Clicking any headline, photograph, or link takes you directly to the original publisher so credit and readership stay where they belong.
          </p>
          <p>
            To keep browsing effortless even when remote scrapers take several minutes to wake up, The Newspaper pairs a five-minute background fetch with a one-minute typesetting skeleton and an immediate fallback edition. Whenever fresh wire dispatches arrive, the page updates seamlessly without interrupting your reading.
          </p>
        </div>

        <aside className="space-y-6 border-t border-base-300 pt-6 md:border-t-0 md:border-l md:pl-8 md:pt-0">
          <div>
            <h2 className="font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-base-content/75">
              Core Principles
            </h2>
            <ul className="mt-3 space-y-2.5 text-sm leading-relaxed text-base-content/80">
              <li>01. Direct links to original publishers on every story.</li>
              <li>02. Pure monochrome typography and grayscale imagery.</li>
              <li>03. Local-first bookmarks, history, and reading settings.</li>
              <li>04. Zero accounts, trackers, or cluttered pop-ups.</li>
            </ul>
          </div>

          <div className="border-t border-base-300 pt-5">
            <h2 className="font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-base-content/75">
              Active News Desks
            </h2>
            <div className="mt-3 flex flex-wrap gap-2">
              {categories.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => {
                    onSelectCategory(cat);
                    onNavigate('home');
                    window.scrollTo({top: 0, behavior: 'smooth'});
                  }}
                  className="border border-base-300 px-2.5 py-1 font-mono text-[10.5px] uppercase tracking-[0.08em] hover:border-base-content"
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          <div className="border-t border-base-300 pt-5 flex flex-col gap-2">
            <button
              type="button"
              onClick={() => onNavigate('dashboard')}
              className="btn btn-primary h-10 min-h-10 rounded-none font-mono text-[11px] uppercase tracking-[0.12em]"
            >
              Open Full Dashboard
            </button>
            <button
              type="button"
              onClick={() => onNavigate('contact')}
              className="btn btn-outline h-10 min-h-10 rounded-none border-base-content font-mono text-[11px] uppercase tracking-[0.12em]"
            >
              Contact the Editors
            </button>
          </div>
        </aside>
      </div>
    </article>
  );
}
