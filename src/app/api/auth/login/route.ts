import { NextRequest, NextResponse } from 'next/server';
import {
  ADMIN_COOKIE_NAME,
  createAdminSessionToken,
  getAdminCredentials,
} from '../../../../lib/auth';

export async function POST(request: NextRequest) {
  try {
    const body = (await request.json()) as { email?: string; password?: string };
    const email = (body.email ?? '').trim();
    const password = body.password ?? '';
    const admin = getAdminCredentials();

    if (email !== admin.email || password !== admin.password) {
      return NextResponse.json(
        { message: 'Email atau password admin tidak sesuai.' },
        { status: 401 },
      );
    }

    const token = await createAdminSessionToken(email);
    const response = NextResponse.json({ message: 'Login berhasil.' });
    response.cookies.set(ADMIN_COOKIE_NAME, token, {
      httpOnly: true,
      sameSite: 'lax',
      secure: process.env.NODE_ENV === 'production',
      path: '/',
      maxAge: 60 * 60 * 24 * 7,
    });

    return response;
  } catch {
    return NextResponse.json({ message: 'Request tidak valid.' }, { status: 400 });
  }
}
