import { mkdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { DEFAULT_PORTFOLIO_DATA } from './default-data';
import type { PortfolioData } from './types';

const DATA_DIR = path.join(process.cwd(), 'data');
const DATA_FILE = path.join(DATA_DIR, 'portfolio.json');
const REDIS_KEY = 'rakai_portfolio_cms_v1';

function getRedisConfig(): { url: string; token: string } | null {
  const url = process.env.UPSTASH_REDIS_REST_URL || process.env.KV_REST_API_URL;
  const token = process.env.UPSTASH_REDIS_REST_TOKEN || process.env.KV_REST_API_TOKEN;
  if (!url || !token) return null;
  return { url: url.replace(/\/+$/, ''), token };
}

function normalizePortfolioData(parsed: Partial<PortfolioData> | null | undefined): PortfolioData {
  return {
    headerLinks: Array.isArray(parsed?.headerLinks)
      ? parsed.headerLinks
      : structuredClone(DEFAULT_PORTFOLIO_DATA.headerLinks),
    profile: { ...DEFAULT_PORTFOLIO_DATA.profile, ...(parsed?.profile ?? {}) },
    work: Array.isArray(parsed?.work) ? parsed.work : structuredClone(DEFAULT_PORTFOLIO_DATA.work),
    projects: Array.isArray(parsed?.projects)
      ? parsed.projects
      : structuredClone(DEFAULT_PORTFOLIO_DATA.projects),
    techStack: Array.isArray(parsed?.techStack)
      ? parsed.techStack
      : structuredClone(DEFAULT_PORTFOLIO_DATA.techStack),
    blogs: Array.isArray(parsed?.blogs)
      ? parsed.blogs.map((post) => ({
          ...post,
          category: post.category === 'research' ? ('research' as const) : ('blogs' as const),
        }))
      : structuredClone(DEFAULT_PORTFOLIO_DATA.blogs),
  };
}

export async function getPortfolioData(): Promise<PortfolioData> {
  const redis = getRedisConfig();

  if (redis) {
    try {
      const res = await fetch(`${redis.url}/get/${encodeURIComponent(REDIS_KEY)}`, {
        headers: { Authorization: `Bearer ${redis.token}` },
        cache: 'no-store',
      });

      if (res.ok) {
        const json = (await res.json()) as { result?: string | null };
        if (json.result) {
          const parsed = JSON.parse(json.result) as Partial<PortfolioData>;
          return normalizePortfolioData(parsed);
        }
      }
    } catch {
      // Fall back to default data if Redis read fails
    }

    return structuredClone(DEFAULT_PORTFOLIO_DATA);
  }

  // Local filesystem fallback (for local development / VPS)
  try {
    const raw = await readFile(DATA_FILE, 'utf-8');
    const parsed = JSON.parse(raw) as Partial<PortfolioData>;
    return normalizePortfolioData(parsed);
  } catch {
    if (!process.env.VERCEL) {
      await savePortfolioData(DEFAULT_PORTFOLIO_DATA);
    }
    return structuredClone(DEFAULT_PORTFOLIO_DATA);
  }
}

export async function savePortfolioData(data: PortfolioData): Promise<PortfolioData> {
  const redis = getRedisConfig();

  if (redis) {
    const res = await fetch(redis.url, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${redis.token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(['SET', REDIS_KEY, JSON.stringify(data)]),
      cache: 'no-store',
    });

    if (!res.ok) {
      const detail = await res.text().catch(() => '');
      throw new Error(`Gagal menyimpan ke Upstash Redis (${res.status}): ${detail}`);
    }

    return data;
  }

  if (process.env.VERCEL) {
    throw new Error(
      'Upstash Redis belum dikonfigurasi. Tambahkan UPSTASH_REDIS_REST_URL dan UPSTASH_REDIS_REST_TOKEN di Environment Variables Vercel.',
    );
  }

  await mkdir(DATA_DIR, { recursive: true });
  await writeFile(DATA_FILE, JSON.stringify(data, null, 2), 'utf-8');
  return data;
}

export async function resetPortfolioData(): Promise<PortfolioData> {
  const fresh = structuredClone(DEFAULT_PORTFOLIO_DATA);
  return savePortfolioData(fresh);
}
