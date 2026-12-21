import 'server-only';
import { v2 as cloudinary } from 'cloudinary';

export interface CloudinaryUploadResult {
  url: string;
  publicId: string;
}

export class CloudinaryServiceError extends Error {
  constructor(
    message: string,
    public readonly statusCode: number = 502
  ) {
    super(message);
    this.name = 'CloudinaryServiceError';
  }
}

function getCloudinaryCredentials(): {
  cloudName: string;
  apiKey: string;
  apiSecret: string;
} {
  const cloudName =
    process.env.CLOUDINARY_CLOUD_NAME?.trim() || 'dreadyotn';
  const apiKey = process.env.CLOUDINARY_API_KEY?.trim();
  const apiSecret = process.env.CLOUDINARY_API_SECRET?.trim();

  if (!cloudName || !apiKey || !apiSecret) {
    throw new CloudinaryServiceError(
      'Cloudinary image upload is not configured. Set CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, and CLOUDINARY_API_SECRET in .env.local.',
      503
    );
  }

  return { cloudName, apiKey, apiSecret };
}

export function getConfiguredCloudinary() {
  const { cloudName, apiKey, apiSecret } = getCloudinaryCredentials();

  cloudinary.config({
    cloud_name: cloudName,
    api_key: apiKey,
    api_secret: apiSecret,
    secure: true,
  });

  return cloudinary;
}

export async function uploadBufferToCloudinary(
  buffer: Buffer,
  options?: { folder?: string }
): Promise<CloudinaryUploadResult> {
  const client = getConfiguredCloudinary();
  const folder = options?.folder || 'products';

  return new Promise<CloudinaryUploadResult>((resolve, reject) => {
    const stream = client.uploader.upload_stream(
      {
        folder,
        resource_type: 'image',
      },
      (error, result) => {
        if (error || !result) {
          console.error('[Cloudinary] upload_stream failed:', error?.message || 'Empty result');
          reject(
            new CloudinaryServiceError(
              'Failed to upload image to Cloudinary. Please try again.',
              502
            )
          );
          return;
        }

        resolve({
          url: result.secure_url,
          publicId: result.public_id,
        });
      }
    );

    stream.end(buffer);
  });
}

export async function deleteCloudinaryImage(
  publicId: string
): Promise<{ deleted: boolean; result: string }> {
  const trimmed = publicId.trim();
  if (!trimmed) {
    return { deleted: false, result: 'empty_public_id' };
  }

  const client = getConfiguredCloudinary();
  const res = (await client.uploader.destroy(trimmed, {
    resource_type: 'image',
  })) as { result?: string } | undefined;

  const resultLabel = res?.result || 'unknown';
  return {
    deleted: resultLabel === 'ok' || resultLabel === 'not found',
    result: resultLabel,
  };
}

export async function deleteCloudinaryImages(
  publicIds: Array<string | null | undefined>
): Promise<void> {
  const uniqueIds = Array.from(
    new Set(
      publicIds
        .map((id) => (typeof id === 'string' ? id.trim() : ''))
        .filter((id) => id.length > 0)
    )
  );

  if (uniqueIds.length === 0) return;

  for (const publicId of uniqueIds) {
    try {
      await deleteCloudinaryImage(publicId);
    } catch (err) {
      console.warn('[Cloudinary] Best-effort deletion failed for', publicId, err);
    }
  }
}
