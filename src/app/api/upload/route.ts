import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import {
  CloudinaryServiceError,
  deleteCloudinaryImage,
  uploadBufferToCloudinary,
} from '@/lib/cloudinary';
import { AppError, checkRateLimit, ValidationError } from '@/server/lib';
import { withErrorHandler } from '@/server/middleware';
import { requireAdminSession } from '@/server/modules/auth';

export const dynamic = 'force-dynamic';

const MAX_FILE_SIZE_BYTES = 5 * 1024 * 1024; // 5MB
const ALLOWED_IMAGE_MIME_TYPES = new Set([
  'image/jpeg',
  'image/jpg',
  'image/png',
  'image/webp',
]);

const deleteUploadSchema = z.object({
  publicId: z.string().trim().min(1, 'publicId is required'),
});

export const POST = withErrorHandler(async (request: NextRequest) => {
  requireAdminSession();
  await checkRateLimit(request, {
    keyPrefix: 'cloudinary-upload',
    limit: 30,
    windowMs: 60_000,
  });

  const formData = await request.formData();
  const file = formData.get('file');

  if (!(file instanceof File) || file.size === 0) {
    throw new ValidationError('Please provide an image file in the "file" field.');
  }

  const normalizedType = file.type.toLowerCase().trim();
  if (!ALLOWED_IMAGE_MIME_TYPES.has(normalizedType)) {
    throw new ValidationError(
      `Unsupported file format (${file.type || 'unknown'}). Allowed: JPEG, PNG, WEBP.`
    );
  }

  if (file.size > MAX_FILE_SIZE_BYTES) {
    throw new ValidationError(
      `File "${file.name}" exceeds the 5MB maximum upload size limit.`
    );
  }

  const buffer = Buffer.from(await file.arrayBuffer());
  try {
    const uploaded = await uploadBufferToCloudinary(buffer, {
      folder: 'products',
    });

    return NextResponse.json(
      {
        url: uploaded.url,
        publicId: uploaded.publicId,
      },
      { status: 201 }
    );
  } catch (err) {
    if (err instanceof CloudinaryServiceError) {
      throw new AppError(err.message, err.statusCode, 'SERVICE_UNAVAILABLE');
    }
    throw err;
  }
});

export const DELETE = withErrorHandler(async (request: NextRequest) => {
  requireAdminSession();
  await checkRateLimit(request, {
    keyPrefix: 'cloudinary-delete',
    limit: 30,
    windowMs: 60_000,
  });

  const { searchParams } = new URL(request.url);
  let rawPublicId = searchParams.get('publicId') || '';

  if (!rawPublicId) {
    const rawBody = await request.text();
    if (rawBody.trim()) {
      let jsonBody: unknown;
      try {
        jsonBody = JSON.parse(rawBody);
      } catch {
        throw new ValidationError('Invalid JSON payload.');
      }
      const parsed = deleteUploadSchema.safeParse(jsonBody);
      if (!parsed.success) {
        throw new ValidationError(
          parsed.error.issues[0]?.message || 'publicId is required.'
        );
      }
      rawPublicId = parsed.data.publicId;
    }
  }

  const validated = deleteUploadSchema.parse({ publicId: rawPublicId });
  try {
    const outcome = await deleteCloudinaryImage(validated.publicId);

    return NextResponse.json({
      deleted: outcome.deleted,
      publicId: validated.publicId,
      result: outcome.result,
    });
  } catch (err) {
    if (err instanceof CloudinaryServiceError) {
      throw new AppError(err.message, err.statusCode, 'SERVICE_UNAVAILABLE');
    }
    throw err;
  }
});
