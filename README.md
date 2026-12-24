# The Newspaper

A responsive, minimalist, monochrome broadsheet news dashboard built with **React**, **Vite**, **TypeScript**, **Tailwind CSS v4**, and **DaisyUI v5**. Inspired by classic print newspapers, it pairs crisp serif typography, hairline rules, and grayscale-filtered photography with direct live news API feeds and browser-local reading tools.


<a href="https://news-paper-yjm5.onrender.com/">
  <img src="./thumbnail.png" alt="ThumbNail"/>
  </a>
---

## Table of Contents

- [Overview & Design Philosophy](#overview--design-philosophy)
- [Key Features](#key-features)
- [Pages & Navigation](#pages--navigation)
- [Live API Integration & Loading Strategy](#live-api-integration--loading-strategy)
- [Tech Stack](#tech-stack)
- [Project Structure](#project-structure)
- [Environment Variables](#environment-variables)
- [Local Storage Persistence](#local-storage-persistence)
- [Keyboard Shortcuts](#keyboard-shortcuts)
- [Getting Started](#getting-started)
- [Deploying on Render (Static Site)](#deploying-on-render-static-site)
- [Edition Preferences & Theming](#edition-preferences--theming)
- [Security & Privacy Notes](#security--privacy-notes)

---

## Overview & Design Philosophy

Modern news dashboards are often overloaded with bright colors, pop-ups, and cluttered widgets. **The Newspaper** recreates the calm hierarchy of a print broadsheet:

- **Monochrome aesthetic** with sharp `0px` corners, hairline dividers, and a high-contrast black-and-white palette.
- **Grayscale photography** applied automatically across all article imagery via configurable CSS ink filters.
- **Editorial typography** pairing **Playfair Display** (masthead and headlines), **Source Serif 4** (body copy and excerpts), and **IBM Plex Mono** (dates, kickers, controls, and tabular numerals).
- **Direct publisher attribution**: clicking any headline, thumbnail, or *Read More* / *Read Article* link opens the original article URL in a new tab.
- **Pure client-side React SPA**: no backend server required—saved clippings, reading history, most-read counts, newsletter signups, and contact correspondence are stored locally in `localStorage`.

---

## Key Features

- **Default India Edition**: Opens directly on the **India** news desk with instant switching across all categories returned by the live API (`India`, `World`, `Business`, `Technology`, `Entertainment`, `Sports`, `Science`, `Health`).
- **5-Minute Fetch Window + 1-Minute Skeleton Grace Period**: Built for cold-starting free-tier scraper APIs. Initial loads show a broadsheet skeleton with an elapsed progress bar (`0s / 60s`). If the live feed has not returned after 1 minute, a curated fallback edition appears automatically while the fetch keeps running for up to 5 minutes—swapping seamlessly to live stories when they arrive. No disruptive "Feed Unavailable" screen is ever shown.
- **Resilient Grayscale Imagery (`NewsImage`)**: All images use `referrerPolicy="no-referrer"`, lazy loading, smooth loading skeletons, and configurable black-and-white CSS filters. Missing or broken external images fall back cleanly to a monochrome typographic newsprint plate.
- **Search, Filter & Sort**:
  - Live search across headline, author, publisher, and category.
  - Publisher dropdown filter (when multiple publishers appear in the feed).
  - Read status filter (`All`, `Unread`, `Read`, `Saved`) on the Dashboard.
  - Sort options (`Newest First`, `Oldest First`, `Headline A–Z`).
  - Dynamic **Top Searches** keyword index extracted automatically from the active category's headlines.
- **Saved Clippings & Reading History Drawer**: Bookmark stories across categories, filter saved/recent lists, export clippings as JSON, and print with a dedicated `@media print` broadsheet layout.
- **Quick Dispatch Preview Modal**: Inspect full headline metadata, publisher icon, byline, IST timestamp, grayscale photo, and clustered related source links (`story.articles`).
- **Most Popular Tracking**: Local click counts power the numbered `1–5` **Most Popular** sidebar list.
- **Morning Dispatch Newsletter Signup**: Footer signup persisted locally in `localStorage` with duplicate checks and DaisyUI toast feedback.
- **DaisyUI Toast Notifications**: Crisp monochrome notifications confirm refreshed editions, saved/removed bookmarks, copied links, filter updates, newsletter signups, and contact messages.
- **Auto-Refresh**: Configurable background refresh interval (`Manual only`, `5 min`, `10 min`, or `30 min`).

---

## Pages & Navigation

| Page | Component | Description |
| :--- | :--- | :--- |
| **Home** | `App.tsx` + `LeftRail.tsx` + `FeaturedGrid.tsx` | Classic 3-column broadsheet front page featuring *Latest Articles*, *Recommended* carousel, numbered *Most Popular* list, *Reader Folio* summary, *Top Searches*, *Breaking News* lead & stack, paginated *Daily Feed*, and a 3-column *Featured Stories* grid. |
| **Dashboard** | `DashboardPage.tsx` | Full-page **Card Grid** view showing full-width grayscale thumbnail cards right above the fold with search, read-status filters (`All / Unread / Read / Saved`), publisher filter, sort dropdown, refresh button, and card actions. |
| **About** | `AboutPage.tsx` | Editorial mission, core principles, drop-cap lead copy, and section links. |
| **Policy** | `PolicyPage.tsx` | Source attribution, live wire / fallback explanation, browser-local privacy, and image accessibility notes. |
| **Contact** | `ContactPage.tsx` | Letters & Inquiries form saved locally in `localStorage` with a recent correspondence log and editorial directory. |

---

## Live API Integration & Loading Strategy

Base URL (configured via `VITE_NEWS_API_BASE_URL`, defaulting to `https://live-news-scraper-api.onrender.com`):

| Endpoint | Method | Purpose |
| :--- | :--- | :--- |
| `/` | `GET` | Health check (`{ "status": "ok" }`) |
| `/api/categories` | `GET` | Returns available section names (e.g. `["India", "World", "Business", ...]`) |
| `/api/news/{category}` | `GET` | Returns `{ category, stories, total }`. **Category slugs must always be lowercase** (enforced via `encodeURIComponent(category.trim().toLowerCase())`). |

### Timeout & Fallback Flow (`src/services/newsApi.ts`, `src/App.tsx`)

1. If a cached response exists in `localStorage` for the selected category, it renders immediately while a fresh request runs silently in the background.
2. If no cached feed exists yet, a broadsheet skeleton displays with a subtle progress bar (`0s / 60s`) and an optional *Preview Archive Edition Now* button.
3. The live fetch remains open for **5 minutes** (`FETCH_TIMEOUT_MS = 300_000`).
4. At **1 minute** (`SKELETON_GRACE_MS = 60_000`), if the live feed hasn't arrived yet, fallback edition stories from `src/data/fallbackNews.ts` are displayed immediately while the live request continues.
5. The moment live data arrives (before or after 1 minute), it replaces the fallback stories, saves to `localStorage`, and triggers a toast notification.
6. If the fetch fails or hits the 5-minute timeout, fallback stories remain displayed without showing an unavailable error screen.

---

## Tech Stack

- **Framework**: React 19 + TypeScript
- **Build Tool**: Vite 8
- **Styling**: Tailwind CSS v4 (`@tailwindcss/vite`)
- **UI Components & Themes**: DaisyUI v5 (`broadsheet`, `archival`, `evening` themes)
- **Icons**: `lucide-react`
- **Fonts**: *Playfair Display*, *Source Serif 4*, *IBM Plex Mono*

---

## Project Structure

```text
├── index.html                    # Page metadata, OpenGraph tags, Google Fonts
├── metadata.json                 # App name and description
├── package.json                  # Dependencies and npm scripts
├── tsconfig.json                 # TypeScript configuration
├── vite.config.ts                # Vite + React + Tailwind setup
├── .env.example                  # Documented environment variable template
├── README.md                     # Project documentation
└── src/
    ├── main.tsx                  # React root mount
    ├── index.css                 # Tailwind v4, DaisyUI themes, ink filters, print CSS
    ├── App.tsx                   # Main app shell, API/fallback lifecycle, routing, shortcuts
    ├── types/
    │   └── news.ts               # Shared TypeScript interfaces and union types
    ├── services/
    │   └── newsApi.ts            # Direct live API client (5-min timeout, lowercase slugs)
    ├── data/
    │   └── fallbackNews.ts       # Curated archive stories per category
    ├── utils/
    │   ├── format.ts             # URL validation, IST/date formatting, topic extraction
    │   └── storage.ts            # localStorage helpers for cache, library, preferences
    └── components/
        ├── Masthead.tsx          # Utility ribbon, serif title, section nav, search bar
        ├── LeftRail.tsx          # Latest list, Recommended carousel, Most Popular, Folio, Topics
        ├── FeaturedGrid.tsx      # 3-column Featured Stories photo grid with pagination
        ├── DashboardPage.tsx     # Full-page Card Grid news dashboard
        ├── NewsImage.tsx         # Grayscale image wrapper with typographic fallback plate
        ├── StoryActions.tsx      # Read More, Preview, Copy Link, and Bookmark actions
        ├── ReaderModal.tsx       # Quick preview modal + clustered related sources
        ├── SavedDrawer.tsx       # Saved Clippings & Reading History slide-over drawer
        ├── SettingsModal.tsx     # Paper stock, ink filter, type scale, auto-refresh, shortcuts
        ├── AboutPage.tsx         # About The Newspaper page
        ├── PolicyPage.tsx        # Editorial policy & privacy page
        ├── ContactPage.tsx       # Contact / Letters to the Editor page
        ├── Footer.tsx            # Newsletter strip and 4-column broadsheet footer
        └── ToastStack.tsx        # Monochrome DaisyUI toast notifications
```

---

## Environment Variables

Copy `.env.example` to `.env` for local development:

| Variable | Default | Description |
| :--- | :--- | :--- |
| `VITE_NEWS_API_BASE_URL` | `https://live-news-scraper-api.onrender.com` | Live news scraper API base URL used directly by the React frontend |

---

## Local Storage Persistence

| Key | Contents |
| :--- | :--- |
| `np_categories_cache_v1` | Cached category list and fetch timestamp |
| `np_feed_cache_v1_{category}` | Cached normalized stories per lowercase category slug |
| `np_last_category_v1` | Last active news category (defaults to `india`) |
| `np_bookmarks_v1` | Saved clippings with save timestamps |
| `np_history_v1` | Recently opened stories (capped at 120 entries) |
| `np_read_counts_v1` | Per-story click counts powering *Most Popular* |
| `np_preferences_v1` | Paper theme, photo ink filter, type scale, auto-refresh interval |
| `np_newsletter_emails_v1` | Locally saved Morning Dispatch subscriptions |
| `np_contact_messages_v1` | Locally saved Contact page letters (capped at 25 entries) |

Click **Edition → Clear Feed Cache** or **Reset Saved & History** anytime in Edition Settings.

---

## Keyboard Shortcuts

| Key | Action |
| :--- | :--- |
| `/` | Open and focus the Front Page search bar |
| `R` | Refresh the live feed for the active category |
| `B` | Open the Saved Clippings drawer |
| `Esc` | Close active search bar, drawer, or modal |

---

## Getting Started

```bash
# Install dependencies
npm install

# Start development server (port 3000)
npm run dev

# Type-check with TypeScript
npm run lint

# Build for production (outputs dist/)
npm run build

# Preview production build locally
npm run preview
```

---

## Deploying on Render (Static Site)

1. Push your repository to GitHub/GitLab.
2. In Render, click **New → Static Site** and select your repo.
3. Configure:
   - **Build Command**: `npm install && npm run build`
   - **Publish Directory**: `dist`
4. Under **Environment**, add:
   ```env
   VITE_NEWS_API_BASE_URL=https://live-news-scraper-api.onrender.com
   ```
5. Click **Create Static Site**.

---

## Edition Preferences & Theming

Open **Edition** in the top utility bar to customize:

- **Paper Stock**: *Broadsheet White* (`#FFFFFF`), *Archival Paper* (`#F4F0E7`), or *Evening Dark* (`#111111`).
- **Photography Ink Filter**: *Classic B&W*, *High Contrast*, or *Color on Hover*.
- **Type Scale**: *Compact* (`14px`), *Standard* (`15.5px`), or *Large* (`17px`).
- **Auto-Refresh**: Manual only, 5 min, 10 min, or 30 min.

---

## Security & Privacy Notes

- All external story links pass through `sanitizeExternalUrl()` to allow only `http:` and `https:` URLs and open with `target="_blank" rel="noopener noreferrer"`.
- Remote news images and favicons load with `referrerPolicy="no-referrer"`.
- No user accounts, tracking scripts, external databases, or server-side secrets are used.
