const CLOUDINARY_HOST = 'res.cloudinary.com';
const CLOUDINARY_UPLOAD_SEGMENT = '/upload/';

/**
 * Inserts Cloudinary delivery transformations (`f_auto,q_auto` + optional width)
 * right after `/upload/` on Cloudinary URLs while leaving local/mock or already-transformed
 * URLs unchanged.
 */
export function getOptimizedCloudinaryUrl(
  url: string | undefined,
  width?: number
): string | undefined {
  if (!url) return url;

  const trimmed = url.trim();
  if (!trimmed || !trimmed.includes(CLOUDINARY_HOST)) {
    return trimmed;
  }

  const uploadIndex = trimmed.indexOf(CLOUDINARY_UPLOAD_SEGMENT);
  if (uploadIndex === -1) {
    return trimmed;
  }

  const prefix = trimmed.slice(0, uploadIndex + CLOUDINARY_UPLOAD_SEGMENT.length);
  const rest = trimmed.slice(uploadIndex + CLOUDINARY_UPLOAD_SEGMENT.length);

  // Skip if transformations are already present
  if (rest.startsWith('f_auto') || rest.startsWith('q_auto')) {
    return trimmed;
  }

  const transforms = width
    ? `f_auto,q_auto,w_${Math.round(width)},c_limit`
    : 'f_auto,q_auto';

  return `${prefix}${transforms}/${rest}`;
}
