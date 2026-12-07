import type { PortfolioData } from './types';

export const DEFAULT_PORTFOLIO_DATA: PortfolioData = {
  headerLinks: [
    { label: 'github', url: 'https://github.com', visible: true },
    { label: 'linkedIn', url: 'https://linkedin.com', visible: true },
    { label: 'blogs', url: '#blogs', visible: true },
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
};
