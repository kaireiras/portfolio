import type { PortfolioData } from './types';

export const DEFAULT_PORTFOLIO_DATA: PortfolioData = {
  headerLinks: [
    { label: 'github', url: 'https://github.com', visible: true },
    { label: 'linkedIn', url: 'https://linkedin.com', visible: true },
    { label: 'blogs', url: '/blogs', visible: true },
  ],
  profile: {
    heroTitle: 'Hi, i’m Rakai',
    heroSubtitle: 'a software engineer',
    email: 'rakaiahmadmaulana@gmail.com',
    avatarUrl: 'https://placehold.co/96x96/2b3a4a/ffffff?text=R',
    watermark1: 'rakai',
    watermark2: 'ahmad',
    watermark3: 'maulana',
  },
  work: [
    { role: 'Proyek Aplikasi Dasar - Dokter Hewan Fanina', period: '2024-2025', visible: true },
    { role: 'Gadjah Mada Robotic Team (ORCA)', period: '2025-now', visible: true },
    { role: '?', period: '2026', visible: true },
  ],
  projects: [
    {
      title: 'Web Profile Dokter Hewan Fanina',
      date: '2024-2025',
      briefing:
        'Lorem ipsum dolor sit amet, consectetur adipiscing elit. Fusce elementum orci nec justo gravida faucibus. Vivamus rutrum quam quis suscipit consectetur. Quisque placerat consectetur tempor. Interdum et malesuada fames ac ante ipsum primis in faucibus. Cras nunc lorem, euismod in luctus nec, sagittis eu ante. Mauris et nisi ornare, mattis risus vitae, tempor ex. Aliquam tincidunt, mauris sollicitudin euismod viverra, ex sem posuere sem, fringilla tincidunt ex magna ac orci.',
      previewType: 'placeholder',
      mediaUrl: 'https://example.com/dokter-hewan-fanina',
      websiteUrl: 'https://example.com/dokter-hewan-fanina',
    },
    {
      title: 'Upfund',
      date: '2024',
      briefing:
        'A collaborative crowdfunding and micro-investment web platform built to connect early-stage student initiatives with community backers. Engineered secure RESTful APIs, automated transaction verification workflows, and real-time campaign milestone tracking with clean relational database indexing.',
      previewType: 'placeholder',
      mediaUrl: 'https://example.com/upfund',
      websiteUrl: 'https://example.com/upfund',
    },
    {
      title: 'CleanSweep',
      date: '2024-2025',
      briefing:
        'Smart waste-management reporting and scheduled pickup coordination system. Built backend services for geolocation-based route clustering, role-based dispatcher dashboards, and automated status notifications to streamline neighborhood sanitation operations.',
      previewType: 'placeholder',
      mediaUrl: 'https://example.com/cleansweep',
      websiteUrl: 'https://example.com/cleansweep',
    },
    {
      title: 'ORCA Dashboard Ground Control System',
      date: '2025-now',
      briefing:
        'Real-time telemetry visualization and mission control dashboard developed for the Gadjah Mada Robotic Team (ORCA). Handles low-latency sensor stream ingestion, thruster diagnostics, attitude indicators, and waypoint mission execution during autonomous underwater vehicle trials.',
      previewType: 'placeholder',
      mediaUrl: 'https://example.com/orca-gcs',
      websiteUrl: 'https://example.com/orca-gcs',
    },
  ],
  techStack: [
    { category: 'Backend', items: 'Laravel, Node.js, Go, FastAPI' },
    { category: 'Database', items: 'PostgreSQL, MySQL' },
  ],
  blogs: [
    {
      slug: 'designing-orca-ground-control-telemetry',
      title: 'Designing Low-Latency Telemetry for ORCA GCS',
      date: '2026-11-18',
      readTime: '5 min read',
      tag: 'robotics',
      category: 'blogs',
      summary:
        'How we structured sensor stream ingestion and UI rendering so operators get crisp feedback without freezing the browser.',
      content: [
        'When building a ground control dashboard for an autonomous underwater vehicle, the hardest part is rarely drawing the gauges—it is keeping the UI responsive while dozens of sensor packets arrive every second.',
        'Our first prototype pushed every incoming telemetry frame directly into React state. Within thirty seconds of a pool trial, frame drops became noticeable and thruster diagnostics lagged behind actual vehicle state.',
        'Moving to a buffered ring-queue with a fixed 30Hz render tick solved the bottleneck immediately. The ingestion layer stays decoupled from the React render cycle, and operators see smooth, predictable updates.',
      ],
      visible: true,
    },
    {
      slug: 'minimalist-cms-without-database-overhead',
      title: 'Building a Minimalist Portfolio CMS with JSON & Redis',
      date: '2026-10-29',
      readTime: '4 min read',
      tag: 'backend',
      category: 'blogs',
      summary:
        'Why a single normalized JSON document backed by Upstash Redis and local filesystem fallback is often enough.',
      content: [
        'Not every personal site needs a relational ORM, migrations, and a separate admin server. For a portfolio, the entire content tree easily fits in a few kilobytes of structured JSON.',
        'By abstracting storage behind getPortfolioData and savePortfolioData, local development writes cleanly to data/portfolio.json while production on Vercel persists atomically to Upstash Redis.',
        'The result is zero cold-start database connection pools, instant server rendering, and a clean admin dashboard that stays easy to maintain.',
      ],
      visible: true,
    },
    {
      slug: 'notes-on-clean-api-boundaries',
      title: 'Notes on Clean API Boundaries in Go and FastAPI',
      date: '2026-09-14',
      readTime: '6 min read',
      tag: 'architecture',
      category: 'blogs',
      summary:
        'Practical patterns for keeping transport validation separate from domain logic across backend services.',
      content: [
        'Across Laravel, Go, and FastAPI projects, the most common source of technical debt is letting HTTP request shapes leak deep into business logic.',
        'Keeping handlers thin—parse, validate, call a pure service function, serialize—makes testing straightforward and refactors painless when an endpoint changes.',
        'Even in small student or team projects, establishing that boundary on day one saves hours of untangling later.',
      ],
      visible: true,
    },
    {
      slug: 'exp-01-auv-telemetry-ingestion',
      title: 'EXP-01: Low-Latency AUV Telemetry Ingestion',
      date: '2026-11-02',
      readTime: '4 min read',
      tag: 'active',
      category: 'research',
      summary:
        'Evaluating WebSocket vs. Server-Sent Events and compact binary framing for real-time thruster diagnostics and attitude indicators in ORCA Ground Control System.',
      content: [
        'Evaluating WebSocket vs. Server-Sent Events and compact binary framing for real-time thruster diagnostics and attitude indicators in ORCA Ground Control System.',
        'Initial benchmarks compare JSON payload overhead against fixed-size binary telemetry frames over local Wi-Fi and tethered Ethernet links.',
      ],
      visible: true,
    },
    {
      slug: 'exp-02-geolocation-route-clustering',
      title: 'EXP-02: Geolocation Route Clustering for Sanitation Ops',
      date: '2026-08-20',
      readTime: '3 min read',
      tag: 'archived',
      category: 'research',
      summary:
        'Spatial indexing experiments in PostgreSQL to group scheduled waste-pickup requests by neighborhood density without heavy external routing APIs.',
      content: [
        'Spatial indexing experiments in PostgreSQL to group scheduled waste-pickup requests by neighborhood density without heavy external routing APIs.',
      ],
      visible: true,
    },
  ],
};
