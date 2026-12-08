import { mkdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { NextResponse } from 'next/server';

const VISITORS_FILE = path.join(process.cwd(), 'data', 'visitors.json');
const REDIS_KEY = 'rakai_facility_visitors_v1';

function getRedisConfig(): { url: string; token: string } | null {
  const url = process.env.UPSTASH_REDIS_REST_URL || process.env.KV_REST_API_URL;
  const token = process.env.UPSTASH_REDIS_REST_TOKEN || process.env.KV_REST_API_TOKEN;
  if (!url || !token) return null;
  return { url: url.replace(/\/+$/, ''), token };
}

async function readLocalCount(): Promise<number> {
  try {
    const raw = await readFile(VISITORS_FILE, 'utf-8');
    const parsed = JSON.parse(raw) as { count?: number };
    return typeof parsed.count === 'number' && parsed.count >= 0 ? parsed.count : 0;
  } catch {
    return 0;
  }
}

export async function GET() {
  const redis = getRedisConfig();
  if (redis) {
    try {
      const res = await fetch(`${redis.url}/get/${encodeURIComponent(REDIS_KEY)}`, {
        headers: { Authorization: `Bearer ${redis.token}` },
        cache: 'no-store',
      });
      if (res.ok) {
        const json = (await res.json()) as { result?: string | number | null };
        const count = Number(json.result ?? 0);
        return NextResponse.json({ count: Number.isFinite(count) ? count : 0 });
      }
    } catch {
      // Fallback below
    }
  }

  const count = await readLocalCount();
  return NextResponse.json({ count });
}

export async function POST() {
  const redis = getRedisConfig();
  if (redis) {
    try {
      const res = await fetch(`${redis.url}/incr/${encodeURIComponent(REDIS_KEY)}`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${redis.token}` },
        cache: 'no-store',
      });
      if (res.ok) {
        const json = (await res.json()) as { result?: number };
        return NextResponse.json({ count: typeof json.result === 'number' ? json.result : 1 });
      }
    } catch {
      // Fallback below
    }
  }

  const current = await readLocalCount();
  const next = current + 1;
  if (!process.env.VERCEL) {
    try {
      await mkdir(path.dirname(VISITORS_FILE), { recursive: true });
      await writeFile(VISITORS_FILE, JSON.stringify({ count: next }, null, 2), 'utf-8');
    } catch {
      // Ignore write error in read-only environments
    }
  }
  return NextResponse.json({ count: next });
}
