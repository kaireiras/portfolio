import { readFile } from 'node:fs/promises';
import path from 'node:path';
import BlogsView from '../../components/BlogsView';
import { getPortfolioData } from '../../lib/portfolio-store';

export const dynamic = 'force-dynamic';

export const metadata = {
  title: 'Rakai Research Facility — Blogs',
  description: 'Engineering notes, research logs, and blog entries from Rakai Research Facility.',
};

async function getInitialVisitors(): Promise<number> {
  const url = process.env.UPSTASH_REDIS_REST_URL || process.env.KV_REST_API_URL;
  const token = process.env.UPSTASH_REDIS_REST_TOKEN || process.env.KV_REST_API_TOKEN;

  if (url && token) {
    try {
      const res = await fetch(
        `${url.replace(/\/+$/, '')}/get/${encodeURIComponent('rakai_facility_visitors_v1')}`,
        {
          headers: { Authorization: `Bearer ${token}` },
          cache: 'no-store',
        },
      );
      if (res.ok) {
        const json = (await res.json()) as { result?: string | number | null };
        const count = Number(json.result ?? 0);
        if (Number.isFinite(count)) return count;
      }
    } catch {
      // Fallback to local file
    }
  }

  try {
    const raw = await readFile(path.join(process.cwd(), 'data', 'visitors.json'), 'utf-8');
    const parsed = JSON.parse(raw) as { count?: number };
    return typeof parsed.count === 'number' && parsed.count >= 0 ? parsed.count : 0;
  } catch {
    return 0;
  }
}

export default async function BlogsPage() {
  const [initialVisitors, portfolioData] = await Promise.all([
    getInitialVisitors(),
    getPortfolioData(),
  ]);
  return <BlogsView initialVisitors={initialVisitors} posts={portfolioData.blogs} />;
}
