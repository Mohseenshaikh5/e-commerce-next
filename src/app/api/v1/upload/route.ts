import crypto from 'node:crypto';
import fs from 'node:fs/promises';
import path from 'node:path';
import { NextRequest } from 'next/server';
import { requireAdminSession } from '@/server/modules/auth';
import { checkRateLimit, successResponse, ValidationError } from '@/server/lib';
import { withErrorHandler } from '@/server/middleware';

export const dynamic = 'force-dynamic';

const MAX_FILE_SIZE_BYTES = 5 * 1024 * 1024; // 5MB
const ALLOWED_MIME_TO_EXT: Record<string, string> = {
  'image/png': 'png',
  'image/jpeg': 'jpg',
  'image/jpg': 'jpg',
  'image/webp': 'webp',
  'image/avif': 'avif',
};

const UPLOAD_DIR = path.join(process.cwd(), 'uploads');

export const POST = withErrorHandler(async (request: NextRequest) => {
  requireAdminSession();
  await checkRateLimit(request, {
    keyPrefix: 'local-upload',
    limit: 30,
    windowMs: 60_000,
  });

  const formData = await request.formData();
  const entries = [
    ...formData.getAll('files'),
    ...formData.getAll('file'),
  ].filter((entry): entry is File => entry instanceof File && entry.size > 0);

  if (entries.length === 0) {
    throw new ValidationError('Please select at least one image file to upload.');
  }

  if (entries.length > 8) {
    throw new ValidationError('You can upload at most 8 images in a single batch.');
  }

  await fs.mkdir(UPLOAD_DIR, { recursive: true });

  const uploadedUrls: string[] = [];

  for (const file of entries) {
    const ext = ALLOWED_MIME_TO_EXT[file.type];
    if (!ext) {
      throw new ValidationError(
        `Unsupported file format (${file.type || 'unknown'}). Allowed: PNG, JPG, WEBP, AVIF.`
      );
    }

    if (file.size > MAX_FILE_SIZE_BYTES) {
      throw new ValidationError(
        `File "${file.name}" exceeds the 5MB upload size limit.`
      );
    }

    const safeName = `${Date.now()}-${crypto.randomUUID().slice(0, 8)}.${ext}`;
    const targetPath = path.join(UPLOAD_DIR, safeName);
    const buffer = Buffer.from(await file.arrayBuffer());
    await fs.writeFile(targetPath, buffer);

    uploadedUrls.push(`/api/v1/uploads/${safeName}`);
  }

  return successResponse(
    {
      url: uploadedUrls[0],
      urls: uploadedUrls,
    },
    undefined,
    201
  );
});
