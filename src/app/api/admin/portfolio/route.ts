import { NextRequest, NextResponse } from 'next/server';
import { DEFAULT_PORTFOLIO_DATA } from '../../../../lib/default-data';
import { getPortfolioData, savePortfolioData } from '../../../../lib/portfolio-store';
import type { PortfolioData } from '../../../../lib/types';

export async function GET() {
  const data = await getPortfolioData();
  return NextResponse.json(data);
}

export async function PUT(request: NextRequest) {
  let body: Partial<PortfolioData>;
  try {
    body = (await request.json()) as Partial<PortfolioData>;
  } catch {
    return NextResponse.json({ message: 'JSON body tidak valid.' }, { status: 400 });
  }

  if (
    !body.profile ||
    !body.profile.heroTitle ||
    !body.profile.heroSubtitle ||
    !body.profile.email ||
    !Array.isArray(body.work) ||
    !Array.isArray(body.projects) ||
    !Array.isArray(body.techStack)
  ) {
    return NextResponse.json({ message: 'Payload portfolio tidak lengkap.' }, { status: 422 });
  }

  try {
    const saved = await savePortfolioData({
      headerLinks: Array.isArray(body.headerLinks)
        ? body.headerLinks
        : structuredClone(DEFAULT_PORTFOLIO_DATA.headerLinks),
      profile: body.profile,
      work: body.work,
      projects: body.projects,
      techStack: body.techStack,
      blogs: Array.isArray(body.blogs)
        ? body.blogs
        : structuredClone(DEFAULT_PORTFOLIO_DATA.blogs),
    });

    return NextResponse.json({
      message: 'Perubahan disimpan ke server!',
      data: saved,
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Gagal menyimpan data ke storage.';
    return NextResponse.json({ message }, { status: 500 });
  }
}
