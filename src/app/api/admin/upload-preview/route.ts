import { randomUUID } from 'node:crypto';
import { mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { put } from '@vercel/blob';
import { NextRequest, NextResponse } from 'next/server';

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

    const filename = `${randomUUID()}.${ext}`;
    const token = process.env.BLOB_READ_WRITE_TOKEN;

    // Use Vercel Blob when BLOB_READ_WRITE_TOKEN is configured
    if (token) {
      try {
        const blob = await put(`previews/${filename}`, file, {
          access: 'public',
          token,
        });

        return NextResponse.json({
          message: 'Screenshot berhasil diupload ke Vercel Blob!',
          url: blob.url,
        });
      } catch (err) {
        const msg = err instanceof Error ? err.message.toLowerCase() : '';
        if (!msg.includes('private')) {
          throw err;
        }

        // Fallback to private store upload + proxy URL
        const blob = await put(`previews/${filename}`, file, {
          access: 'private',
          token,
        });

        return NextResponse.json({
          message: 'Screenshot berhasil diupload ke Vercel Blob (Private)!',
          url: `/api/blob?url=${encodeURIComponent(blob.url)}`,
        });
      }
    }

    if (process.env.VERCEL) {
      return NextResponse.json(
        {
          message:
            'BLOB_READ_WRITE_TOKEN belum dikonfigurasi di Vercel. Buat Vercel Blob Store di menu Storage.',
        },
        { status: 500 },
      );
    }

    // Local filesystem fallback (for local development / VPS)
    const uploadDir = path.join(process.cwd(), 'public', 'uploads', 'previews');
    await mkdir(uploadDir, { recursive: true });

    const buffer = Buffer.from(await file.arrayBuffer());
    await writeFile(path.join(uploadDir, filename), buffer);

    return NextResponse.json({
      message: 'Screenshot berhasil diupload!',
      url: `/uploads/previews/${filename}`,
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Gagal mengupload gambar.';
    return NextResponse.json({ message }, { status: 500 });
  }
}
