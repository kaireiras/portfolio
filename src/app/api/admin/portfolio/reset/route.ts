import { NextResponse } from 'next/server';
import { resetPortfolioData } from '../../../../../lib/portfolio-store';

export const runtime = 'nodejs';

export async function POST() {
  const data = await resetPortfolioData();
  return NextResponse.json({
    message: 'Data berhasil di-reset ke default!',
    data,
  });
}
