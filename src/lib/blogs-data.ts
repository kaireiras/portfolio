export interface ResearchNote {
  code: string;
  title: string;
  status: string;
  description: string;
}

export const FACILITY_ABOUT_PARAGRAPHS: string[] = [
  'Rakai Research Facility is a personal engineering notebook, experimental sandbox, and long-form writing space maintained by Rakai Ahmad Maulana. It serves as a quiet corner of the web to document software architecture decisions, backend systems, robotics telemetry, and lessons learned while building things from scratch.',
  'Rather than publishing polished marketing announcements, this facility focuses on raw technical clarity: why a certain database index mattered, how a ground control dashboard handled noisy sensor streams, or what broke during a deployment at 2 AM.',
  'Much of the work documented here intersects distributed backend services, autonomous underwater robotics with the Gadjah Mada Robotic Team (ORCA), and minimalist web tooling. Every note is written to be useful to future-me and anyone else wandering through similar problems.',
  'You can switch between About, Research, and Blogs using the navigation bar above, or jump straight into the latest entries from the Recent Blogs panel on the right.',
];

export const RESEARCH_NOTES: ResearchNote[] = [
  {
    code: 'EXP-01',
    title: 'Low-Latency AUV Telemetry Ingestion',
    status: 'active',
    description:
      'Evaluating WebSocket vs. Server-Sent Events and compact binary framing for real-time thruster diagnostics and attitude indicators in ORCA Ground Control System.',
  },
  {
    code: 'EXP-02',
    title: 'Geolocation Route Clustering for Sanitation Ops',
    status: 'archived',
    description:
      'Spatial indexing experiments in PostgreSQL to group scheduled waste-pickup requests by neighborhood density without heavy external routing APIs.',
  },
  {
    code: 'EXP-03',
    title: 'Minimalist Zero-Bloat Web Interfaces',
    status: 'ongoing',
    description:
      'Exploring typography-first layouts, static-friendly Next.js patterns, and lightweight CMS workflows that stay fast on constrained connections.',
  },
];

export const FACILITY_STATUS = {
  code: 'RRF-01',
  status: 'OPERATIONAL',
  focus: 'Backend Systems & AUV Telemetry',
  location: 'Yogyakarta, ID',
  topics: ['backend', 'robotics', 'postgresql', 'linux'],
};
