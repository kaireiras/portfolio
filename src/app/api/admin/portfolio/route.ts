import { NextRequest, NextResponse } from 'next/server';
import { getPortfolioData, savePortfolioData } from '../../../../lib/portfolio-store';
import type { PortfolioData } from '../../../../lib/types';

export const runtime = 'nodejs';

export async function GET() {
  const data = await getPortfolioData();
  return NextResponse.json(data);
}

export async function PUT(request: NextRequest) {
  try {
    const body = (await request.json()) as Partial<PortfolioData>;
    if (
      !body.profile ||
      !body.profile.heroTitle ||
      !body.profile.heroSubtitle ||
      !body.profile.email ||
      !Array.isArray(body.work) ||
      !Array.isArray(body.projects) ||
      !Array.isArray(body.techStack)
    ) {
      return NextResponse.json({ message: 'Payload portfolio tidak valid.' }, { status: 422 });
    }

    const saved = await savePortfolioData({
      profile: body.profile,
      work: body.work,
      projects: body.projects,
      techStack: body.techStack,
    });

    return NextResponse.json({
      message: 'Perubahan disimpan ke server!',
      data: saved,
    });
  } catch {
    return NextResponse.json({ message: 'Gagal memproses payload.' }, { status: 400 });
  }
}
