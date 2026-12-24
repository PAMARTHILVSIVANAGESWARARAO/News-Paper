import type {NormalizedStory} from '../types/news';

interface RawFallbackEntry {
  title: string;
  author: string;
  publisher: string;
  hoursAgo: number;
  url: string;
  image_url?: string;
}

const FALLBACK_SECTIONS: Record<string, RawFallbackEntry[]> = {
  india: [
    {
      title: 'Parliament clears expanded rural broadband and digital infrastructure allocation for 2027',
      author: 'New Delhi Bureau',
      publisher: 'The Hindu',
      hoursAgo: 1,
      url: 'https://www.thehindu.com/news/national/',
    },
    {
      title: 'High-speed rail corridor between Mumbai and Ahmedabad enters final signalling trials',
      author: 'Staff Correspondent',
      publisher: 'The Hindu',
      hoursAgo: 2,
      url: 'https://www.thehindu.com/news/national/',
    },
    {
      title: 'Reserve Bank outlines updated framework for regional cooperative banking resilience',
      author: 'Economic Bureau',
      publisher: 'The Hindu',
      hoursAgo: 3,
      url: 'https://www.thehindu.com/business/',
    },
    {
      title: 'Southern states convene joint water conservation summit ahead of dry season',
      author: 'Chennai Bureau',
      publisher: 'The Hindu',
      hoursAgo: 4,
      url: 'https://www.thehindu.com/news/national/',
    },
    {
      title: 'ISRO completes ground integration check for next-generation polar imaging satellite',
      author: 'Bengaluru Bureau',
      publisher: 'The Hindu',
      hoursAgo: 5,
      url: 'https://www.thehindu.com/sci-tech/science/',
    },
    {
      title: 'National highway expansion connects twelve northeastern district headquarters to all-weather corridors',
      author: 'Guwahati Bureau',
      publisher: 'PTI',
      hoursAgo: 6,
      url: 'https://www.thehindu.com/news/national/',
    },
    {
      title: 'Supreme Court schedules constitutional bench hearing on cross-border digital commerce rules',
      author: 'Legal Correspondent',
      publisher: 'The Hindu',
      hoursAgo: 7,
      url: 'https://www.thehindu.com/news/national/',
    },
    {
      title: 'Solar rooftop installations record sharp winter surge across western industrial clusters',
      author: 'Ahmedabad Bureau',
      publisher: 'PTI',
      hoursAgo: 8,
      url: 'https://www.thehindu.com/news/national/',
    },
    {
      title: 'Indian Railways rolls out automated track inspection coaches across busy trunk routes',
      author: 'Transport Desk',
      publisher: 'The Hindu',
      hoursAgo: 10,
      url: 'https://www.thehindu.com/news/national/',
    },
    {
      title: 'Coastal cities expand mangrove restoration belts to buffer monsoon storm surges',
      author: 'Environment Desk',
      publisher: 'The Hindu',
      hoursAgo: 12,
      url: 'https://www.thehindu.com/news/national/',
    },
    {
      title: 'Public universities launch shared national archive for digitized regional manuscripts',
      author: 'Education Desk',
      publisher: 'The Hindu',
      hoursAgo: 15,
      url: 'https://www.thehindu.com/news/national/',
    },
    {
      title: 'Winter air quality action plan introduces real-time freight emission checkpoints across NCR',
      author: 'Delhi Desk',
      publisher: 'PTI',
      hoursAgo: 18,
      url: 'https://www.thehindu.com/news/national/',
    },
    {
      title: 'Domestic tourism bookings climb 18% during late-December cultural festival season',
      author: 'Travel Desk',
      publisher: 'The Hindu',
      hoursAgo: 21,
      url: 'https://www.thehindu.com/news/national/',
    },
    {
      title: 'Agricultural institutes release drought-tolerant millet varieties tailored for Deccan soils',
      author: 'Hyderabad Bureau',
      publisher: 'The Hindu',
      hoursAgo: 24,
      url: 'https://www.thehindu.com/news/national/',
    },
  ],
  world: [
    {
      title: 'European energy ministers agree on cross-border grid balancing targets for 2030',
      author: 'Reuters',
      publisher: 'The Hindu',
      hoursAgo: 1,
      url: 'https://www.thehindu.com/news/international/',
    },
    {
      title: 'Pacific maritime forum signs joint ocean monitoring and fisheries conservation pact',
      author: 'AFP',
      publisher: 'The Hindu',
      hoursAgo: 3,
      url: 'https://www.thehindu.com/news/international/',
    },
    {
      title: 'Global shipping lanes see faster turnaround times following automated port customs upgrades',
      author: 'Reuters',
      publisher: 'The Hindu',
      hoursAgo: 4,
      url: 'https://www.thehindu.com/news/international/',
    },
    {
      title: 'United Nations water agency calls for coordinated aquifer mapping across arid basins',
      author: 'AP',
      publisher: 'The Hindu',
      hoursAgo: 6,
      url: 'https://www.thehindu.com/news/international/',
    },
    {
      title: 'Nordic rail operators expand overnight sleeper services linking four capitals',
      author: 'AFP',
      publisher: 'The Hindu',
      hoursAgo: 9,
      url: 'https://www.thehindu.com/news/international/',
    },
    {
      title: 'Major central banks publish coordinated review of instant cross-border settlement pilots',
      author: 'Reuters',
      publisher: 'The Hindu',
      hoursAgo: 11,
      url: 'https://www.thehindu.com/news/international/',
    },
    {
      title: 'East Asian manufacturing hubs accelerate adoption of recycled industrial metals',
      author: 'Reuters',
      publisher: 'The Hindu',
      hoursAgo: 14,
      url: 'https://www.thehindu.com/news/international/',
    },
    {
      title: 'South American conservation coalition creates protected corridor spanning three borders',
      author: 'AP',
      publisher: 'The Hindu',
      hoursAgo: 17,
      url: 'https://www.thehindu.com/news/international/',
    },
    {
      title: 'International aviation body finalizes updated turbulence forecasting standards',
      author: 'AFP',
      publisher: 'The Hindu',
      hoursAgo: 20,
      url: 'https://www.thehindu.com/news/international/',
    },
    {
      title: 'World heritage committee reviews preservation proposals for coastal historic quarters',
      author: 'AP',
      publisher: 'The Hindu',
      hoursAgo: 23,
      url: 'https://www.thehindu.com/news/international/',
    },
  ],
  business: [
    {
      title: 'Benchmark indices close firmer as infrastructure and industrial earnings beat forecasts',
      author: 'Markets Desk',
      publisher: 'The Hindu',
      hoursAgo: 1,
      url: 'https://www.thehindu.com/business/',
    },
    {
      title: 'Logistics operators invest in cold-chain warehousing across tier-two agricultural hubs',
      author: 'Industry Bureau',
      publisher: 'The Hindu',
      hoursAgo: 3,
      url: 'https://www.thehindu.com/business/',
    },
    {
      title: 'Domestic mutual fund inflows remain resilient amid shifting global bond yields',
      author: 'Finance Desk',
      publisher: 'PTI',
      hoursAgo: 5,
      url: 'https://www.thehindu.com/business/',
    },
    {
      title: 'Export councils report steady demand for precision engineering and pharmaceutical supplies',
      author: 'Trade Bureau',
      publisher: 'The Hindu',
      hoursAgo: 7,
      url: 'https://www.thehindu.com/business/',
    },
    {
      title: 'Commercial aviation carriers add regional routes linking emerging manufacturing towns',
      author: 'Aviation Desk',
      publisher: 'The Hindu',
      hoursAgo: 10,
      url: 'https://www.thehindu.com/business/',
    },
    {
      title: 'Small enterprise lenders expand collateral-free working capital credit lines',
      author: 'Banking Bureau',
      publisher: 'The Hindu',
      hoursAgo: 13,
      url: 'https://www.thehindu.com/business/',
    },
    {
      title: 'Textile cooperatives adopt water-neutral dyeing lines to meet European buyer rules',
      author: 'Coimbatore Bureau',
      publisher: 'The Hindu',
      hoursAgo: 16,
      url: 'https://www.thehindu.com/business/',
    },
    {
      title: 'Semiconductor packaging suppliers scout fresh industrial park leases in southern states',
      author: 'Corporate Desk',
      publisher: 'PTI',
      hoursAgo: 19,
      url: 'https://www.thehindu.com/business/',
    },
    {
      title: 'Retail chains report disciplined inventory levels entering final quarter sales',
      author: 'Consumer Desk',
      publisher: 'The Hindu',
      hoursAgo: 22,
      url: 'https://www.thehindu.com/business/',
    },
  ],
  technology: [
    {
      title: 'India’s smartphone market forecast to decline 4% in 2027',
      author: 'The Hindu Bureau',
      publisher: 'The Hindu',
      hoursAgo: 1,
      url: 'https://www.thehindu.com/sci-tech/technology/indias-smartphone-market-forecast-to-decline-4-in-2027/article71852160.ece',
      image_url:
        'https://th-i.thgim.com/public/incoming/t2cdsg/article71852163.ece/alternates/LANDSCAPE_1200/2026-01-12T064210Z_5901846_RC2JOGAV1ZKS_RTRMADP_3_COUNTERPOINT-SMARTPHONE.JPG',
    },
    {
      title: 'Nothing to launch Phone 4c for under ₹25K buyers in India on Dec 28',
      author: 'The Hindu Bureau',
      publisher: 'The Hindu',
      hoursAgo: 2,
      url: 'https://www.thehindu.com/sci-tech/technology/gadgets/nothing-to-launch-phone-4c-for-under-25k-buyers-in-india-on-dec-28/article71852139.ece',
      image_url:
        'https://th-i.thgim.com/public/sci-tech/technology/gadgets/ijvjy3/article71852140.ece/alternates/LANDSCAPE_1200/HaSXfWpasAA6Hc_.jpeg',
    },
    {
      title: 'How major smartphone brands weathered 2026 amid memory chip crunch',
      author: 'Haider Ali Khan',
      publisher: 'The Hindu',
      hoursAgo: 3,
      url: 'https://www.thehindu.com/sci-tech/technology/how-major-smartphone-brands-weathered-2026-amid-memory-chip-crunch/article71851791.ece',
      image_url:
        'https://th-i.thgim.com/public/incoming/xkwle/article71851773.ece/alternates/LANDSCAPE_1200/2026-09-18T042528Z_2141127689_RC2FLNANBG4N_RTRMADP_3_APPLE-CHINA.JPG',
    },
    {
      title: 'Restricting children’s access to social media leads to drop in online harm: Australian study',
      author: 'Ramya Kannan',
      publisher: 'The Hindu',
      hoursAgo: 4,
      url: 'https://www.thehindu.com/news/international/restricting-childrens-access-to-social-media-leads-to-drop-in-online-harm-australian-study/article71849584.ece',
      image_url:
        'https://th-i.thgim.com/public/news/national/a7d8a6/article71850217.ece/alternates/LANDSCAPE_1200/iStock-1395154390.jpg',
    },
    {
      title: 'Tech Wrapped 2026 — A year of many firsts and failures',
      author: 'The Hindu',
      publisher: 'The Hindu',
      hoursAgo: 5,
      url: 'https://www.thehindu.com/infographics/2026-12-23/tech-wrapped-2026-biggest-technology-updates-of-the-year/index.html',
      image_url:
        'https://th-i.thgim.com/public/incoming/nc0hzf/article71851672.ece/alternates/LANDSCAPE_1200/technology-human-touch-background-modern-remake-creation-adam.jpg',
    },
    {
      title: 'SpaceX confirms limiting Starlink, Starshield in Ukraine',
      author: 'AFP',
      publisher: 'The Hindu',
      hoursAgo: 6,
      url: 'https://www.thehindu.com/sci-tech/technology/spacex-confirms-limiting-starlink-starshield-in-ukraine/article71851350.ece',
      image_url:
        'https://th-i.thgim.com/public/incoming/ptgr76/article71851354.ece/alternates/LANDSCAPE_1200/Russia_Ukraine_War_Starlink__6793.jpg',
    },
    {
      title: 'AI copyright battles head into 2027 with key court rulings looming',
      author: 'Reuters',
      publisher: 'The Hindu',
      hoursAgo: 7,
      url: 'https://www.thehindu.com/sci-tech/technology/ai-copyright-battles-head-into-2027-with-key-court-rulings-looming/article71851351.ece',
      image_url:
        'https://th-i.thgim.com/public/incoming/3a24t5/article71851356.ece/alternates/LANDSCAPE_1200/2026-12-05T174914Z_478442546_RC2R1PAVFZKJ_RTRMADP_3_AI-BRITAIN-PROTEST.JPG',
    },
    {
      title: 'iPad mini 2026 Review: The best iPad mini yet, and perhaps an ideal reading device',
      author: 'John Xavier',
      publisher: 'The Hindu',
      hoursAgo: 8,
      url: 'https://www.thehindu.com/sci-tech/technology/ipad-mini-2026-review-the-best-ipad-mini-yet-and-perhaps-an-ideal-reading-device/article71851374.ece',
      image_url:
        'https://th-i.thgim.com/public/sci-tech/technology/8qiz0x/article71851369.ece/alternates/LANDSCAPE_1200/0a2a609a-5283-4bd9-abd1-a7b0c67babc4.jpg',
    },
    {
      title: 'Nvidia CEO reiterates call for U.S. chip exports',
      author: 'AFP',
      publisher: 'The Hindu',
      hoursAgo: 9,
      url: 'https://www.thehindu.com/sci-tech/technology/nvidia-ceo-reiterates-call-for-us-chip-exports/article71847598.ece',
      image_url:
        'https://th-i.thgim.com/public/incoming/42ws8t/article71847789.ece/alternates/LANDSCAPE_1200/2026-12-17T161039Z_1863381838_RC2038AOR17F_RTRMADP_3_NVIDIA-STOCKS.JPG',
    },
    {
      title: 'India’s mainline smartphone retailers eye 2027 downturn',
      author: 'The Hindu Bureau',
      publisher: 'The Hindu',
      hoursAgo: 11,
      url: 'https://www.thehindu.com/sci-tech/technology/indias-mainline-smartphone-retailers-eye-2027-downturn/article71851347.ece',
      image_url:
        'https://th-i.thgim.com/public/incoming/kdlkri/article71851346.ece/alternates/LANDSCAPE_1200/India_Apple_Store_79865.jpg',
    },
    {
      title: 'Could the Bank of Maharashtra have thwarted the cyber-attack?',
      author: 'N.V. Geetha',
      publisher: 'The Hindu',
      hoursAgo: 13,
      url: 'https://www.thehindu.com/sci-tech/science/could-the-bank-of-maharashtra-have-thwarted-the-cyber-attack/article71851284.ece',
      image_url:
        'https://th-i.thgim.com/public/sci-tech/science/trud6i/article71851280.ece/alternates/LANDSCAPE_1200/rupixen-Q59HmzK38eQ-unsplash.jpg',
    },
  ],
  entertainment: [
    {
      title: 'Independent regional cinemas draw strong festival crowds with restored archival prints',
      author: 'Cinema Desk',
      publisher: 'The Hindu',
      hoursAgo: 2,
      url: 'https://www.thehindu.com/entertainment/',
    },
    {
      title: 'Chennai December music season celebrates classic ragas and emerging ensemble vocalists',
      author: 'Music Critic',
      publisher: 'The Hindu',
      hoursAgo: 4,
      url: 'https://www.thehindu.com/entertainment/music/',
    },
    {
      title: 'Year-end literary shortlist highlights debut translations from five Indian languages',
      author: 'Books Desk',
      publisher: 'The Hindu',
      hoursAgo: 6,
      url: 'https://www.thehindu.com/books/',
    },
    {
      title: 'Theatre collectives revive minimalist stagecraft for touring winter drama festival',
      author: 'Arts Bureau',
      publisher: 'The Hindu',
      hoursAgo: 9,
      url: 'https://www.thehindu.com/entertainment/theatre/',
    },
    {
      title: 'Documentary filmmakers turn focus toward coastal heritage and vanishing craft traditions',
      author: 'Culture Desk',
      publisher: 'The Hindu',
      hoursAgo: 13,
      url: 'https://www.thehindu.com/entertainment/movies/',
    },
    {
      title: 'National museum opens monochrome photography retrospective spanning six decades',
      author: 'Art Correspondent',
      publisher: 'The Hindu',
      hoursAgo: 17,
      url: 'https://www.thehindu.com/entertainment/art/',
    },
    {
      title: 'Vinyl pressing plants expand capacity as audiophiles return to physical album editions',
      author: 'Lifestyle Desk',
      publisher: 'The Hindu',
      hoursAgo: 21,
      url: 'https://www.thehindu.com/entertainment/music/',
    },
  ],
  sports: [
    {
      title: 'Test series decider set for lively seam-friendly pitch ahead of Boxing Day opening session',
      author: 'Cricket Correspondent',
      publisher: 'The Hindu',
      hoursAgo: 1,
      url: 'https://www.thehindu.com/sport/cricket/',
    },
    {
      title: 'National badminton doubles pairing advances to year-end tour semifinals in straight games',
      author: 'Sports Desk',
      publisher: 'The Hindu',
      hoursAgo: 3,
      url: 'https://www.thehindu.com/sport/other-sports/',
    },
    {
      title: 'Domestic football league title race tightens after dramatic late equalizer in Kolkata',
      author: 'Football Desk',
      publisher: 'The Hindu',
      hoursAgo: 5,
      url: 'https://www.thehindu.com/sport/football/',
    },
    {
      title: 'Young grandmaster holds defending champion to tense endgame draw in rapid championship',
      author: 'Chess Correspondent',
      publisher: 'The Hindu',
      hoursAgo: 8,
      url: 'https://www.thehindu.com/sport/other-sports/',
    },
    {
      title: 'Athletics federation unveils high-altitude winter training schedule for distance runners',
      author: 'PTI',
      publisher: 'The Hindu',
      hoursAgo: 11,
      url: 'https://www.thehindu.com/sport/athletics/',
    },
    {
      title: 'Women’s hockey squad opens training camp focusing on penalty-corner variations',
      author: 'Sports Bureau',
      publisher: 'The Hindu',
      hoursAgo: 15,
      url: 'https://www.thehindu.com/sport/hockey/',
    },
    {
      title: 'City marathon announces widened course route and record amateur field for January',
      author: 'Mumbai Desk',
      publisher: 'The Hindu',
      hoursAgo: 19,
      url: 'https://www.thehindu.com/sport/',
    },
  ],
  science: [
    {
      title: 'Astronomers catalog faint icy bodies orbiting beyond the main Kuiper belt edge',
      author: 'Science Desk',
      publisher: 'The Hindu',
      hoursAgo: 2,
      url: 'https://www.thehindu.com/sci-tech/science/',
    },
    {
      title: 'Battery researchers demonstrate solid-state electrolyte resilient to sub-zero discharge',
      author: 'Lab Correspondent',
      publisher: 'The Hindu',
      hoursAgo: 4,
      url: 'https://www.thehindu.com/sci-tech/science/',
    },
    {
      title: 'Himalayan glacier survey records improved resolution from combined radar-altimetry passes',
      author: 'Environment Desk',
      publisher: 'The Hindu',
      hoursAgo: 7,
      url: 'https://www.thehindu.com/sci-tech/science/',
    },
    {
      title: 'Marine biologists document seasonal coral resilience patterns in Lakshadweep lagoons',
      author: 'Science Bureau',
      publisher: 'The Hindu',
      hoursAgo: 10,
      url: 'https://www.thehindu.com/sci-tech/science/',
    },
    {
      title: 'Materials team crafts biodegradable cellulose packaging film with high moisture barrier',
      author: 'PTI',
      publisher: 'The Hindu',
      hoursAgo: 14,
      url: 'https://www.thehindu.com/sci-tech/science/',
    },
    {
      title: 'Radio telescope array captures high-precision millisecond pulsar timing archive',
      author: 'Pune Bureau',
      publisher: 'The Hindu',
      hoursAgo: 18,
      url: 'https://www.thehindu.com/sci-tech/science/',
    },
    {
      title: 'Paleobotanists identify ancient fern fossils illuminating monsoon evolution in Gondwana',
      author: 'Science Desk',
      publisher: 'The Hindu',
      hoursAgo: 22,
      url: 'https://www.thehindu.com/sci-tech/science/',
    },
  ],
  health: [
    {
      title: 'Public health institutes expand screening drives for seasonal respiratory preparedness',
      author: 'Health Desk',
      publisher: 'The Hindu',
      hoursAgo: 1,
      url: 'https://www.thehindu.com/sci-tech/health/',
    },
    {
      title: 'Long-term sleep study underscores steady circadian schedules for metabolic wellbeing',
      author: 'Medical Correspondent',
      publisher: 'The Hindu',
      hoursAgo: 3,
      url: 'https://www.thehindu.com/sci-tech/health/',
    },
    {
      title: 'Community clinics adopt point-of-care diagnostics to accelerate rural fever triage',
      author: 'Health Bureau',
      publisher: 'The Hindu',
      hoursAgo: 6,
      url: 'https://www.thehindu.com/sci-tech/health/',
    },
    {
      title: 'Cardiology panel emphasizes brisk daily walking and sodium moderation across age groups',
      author: 'Science & Health',
      publisher: 'The Hindu',
      hoursAgo: 9,
      url: 'https://www.thehindu.com/sci-tech/health/',
    },
    {
      title: 'Hospital networks standardize electronic discharge summaries for smoother follow-up care',
      author: 'PTI',
      publisher: 'The Hindu',
      hoursAgo: 13,
      url: 'https://www.thehindu.com/sci-tech/health/',
    },
    {
      title: 'Nutrition researchers review traditional fermented grain diets and gut microbiome markers',
      author: 'Medical Desk',
      publisher: 'The Hindu',
      hoursAgo: 17,
      url: 'https://www.thehindu.com/sci-tech/health/',
    },
    {
      title: 'Tele-ophthalmology outreach completes forty thousand preventive retinal screenings',
      author: 'Health Correspondent',
      publisher: 'The Hindu',
      hoursAgo: 21,
      url: 'https://www.thehindu.com/sci-tech/health/',
    },
  ],
};

export function getFallbackStories(category: string): NormalizedStory[] {
  const key = category.trim().toLowerCase();
  const displayCat =
    category.trim().charAt(0).toUpperCase() + category.trim().slice(1).toLowerCase();
  const entries = FALLBACK_SECTIONS[key] || FALLBACK_SECTIONS.india;
  const now = Date.now();

  return entries.map((entry, idx) => {
    const ts = now - entry.hoursAgo * 60 * 60 * 1000;
    const iso = new Date(ts).toISOString();
    const id = `fallback-${key}-${idx + 1}`;
    const article = {
      author: entry.author,
      category: displayCat,
      image_url: entry.image_url || '',
      published_ist: iso,
      publisher: entry.publisher,
      source_icon: 'https://www.thehindu.com/favicon.ico',
      story_id: id,
      title: entry.title,
      url: entry.url,
    };

    return {
      id,
      headline: entry.title,
      category: displayCat,
      primary: article,
      articles: [article],
      publishedTimestamp: ts,
    };
  });
}
