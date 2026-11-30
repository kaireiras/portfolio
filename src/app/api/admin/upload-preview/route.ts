import { randomUUID } from 'node:crypto';
import { mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { NextRequest, NextResponse } from 'next/server';

export const runtime = 'nodejs';

const ALLOWED_TYPES: Record<string, string> = {
  'image/png': 'png',
  'image/jpeg': 'jpg',
  'image/webp': 'webp',
  'image/gif': 'gif',
};

const MAX_BYTES = 5 * 1024 * 1024; // 5MB

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData();
    const file = formData.get('image');

    if (!(file instanceof File)) {
      return NextResponse.json({ message: 'File gambar wajib dipilih.' }, { status: 422 });
    }

    const ext = ALLOWED_TYPES[file.type];
    if (!ext) {
      return NextResponse.json(
        { message: 'Format harus PNG, JPG, WEBP, atau GIF.' },
        { status: 422 },
      );
    }

    if (file.size > MAX_BYTES) {
      return NextResponse.json({ message: 'Ukuran gambar maksimal 5MB.' }, { status: 422 });
    }

    const uploadDir = path.join(process.cwd(), 'public', 'uploads', 'previews');
    await mkdir(uploadDir, { recursive: true });

    const filename = `${randomUUID()}.${ext}`;
    const buffer = Buffer.from(await file.arrayBuffer());
    await writeFile(path.join(uploadDir, filename), buffer);

    return NextResponse.json({
      message: 'Screenshot berhasil diupload!',
      url: `/uploads/previews/${filename}`,
    });
  } catch {
    return NextResponse.json({ message: 'Gagal mengupload gambar.' }, { status: 500 });
  }
}
