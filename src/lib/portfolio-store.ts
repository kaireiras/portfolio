import { mkdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { DEFAULT_PORTFOLIO_DATA } from './default-data';
import type { PortfolioData } from './types';

const DATA_DIR = path.join(process.cwd(), 'data');
const DATA_FILE = path.join(DATA_DIR, 'portfolio.json');

export async function getPortfolioData(): Promise<PortfolioData> {
  try {
    const raw = await readFile(DATA_FILE, 'utf-8');
    const parsed = JSON.parse(raw) as Partial<PortfolioData>;
    return {
      profile: { ...DEFAULT_PORTFOLIO_DATA.profile, ...(parsed.profile ?? {}) },
      work: Array.isArray(parsed.work) ? parsed.work : structuredClone(DEFAULT_PORTFOLIO_DATA.work),
      projects: Array.isArray(parsed.projects)
        ? parsed.projects
        : structuredClone(DEFAULT_PORTFOLIO_DATA.projects),
      techStack: Array.isArray(parsed.techStack)
        ? parsed.techStack
        : structuredClone(DEFAULT_PORTFOLIO_DATA.techStack),
    };
  } catch {
    await savePortfolioData(DEFAULT_PORTFOLIO_DATA);
    return structuredClone(DEFAULT_PORTFOLIO_DATA);
  }
}

export async function savePortfolioData(data: PortfolioData): Promise<PortfolioData> {
  await mkdir(DATA_DIR, { recursive: true });
  await writeFile(DATA_FILE, JSON.stringify(data, null, 2), 'utf-8');
  return data;
}

export async function resetPortfolioData(): Promise<PortfolioData> {
  const fresh = structuredClone(DEFAULT_PORTFOLIO_DATA);
  return savePortfolioData(fresh);
}
