/**
 * Converts a string to a URL-friendly slug.
 */
export function slugify(text: string): string {
  return text
    .toString()
    .toLowerCase()
    .trim()
    .replace(/\s+/g, '-')
    .replace(/[^\w\-]+/g, '')
    .replace(/\-\-+/g, '-');
}

/**
 * Validates a 6-digit Indian postal code.
 */
export function isValidPincode(pincode: string): boolean {
  return /^[1-9][0-9]{5}$/.test(pincode.trim());
}

/**
 * Calculates estimated delivery dates based on pincode.
 */
export function getEstimatedDeliveryDate(pincode: string): {
  deliveryDateStr: string;
  isCodAvailable: boolean;
  isExpressAvailable: boolean;
} {
  const pin = pincode.trim();
  const valid = isValidPincode(pin);

  const now = new Date();
  const minDays = 3;
  const maxDays = 5;

  const minDate = new Date(now);
  minDate.setDate(now.getDate() + minDays);

  const maxDate = new Date(now);
  maxDate.setDate(now.getDate() + maxDays);

  const formatOpts: Intl.DateTimeFormatOptions = {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
  };

  const deliveryDateStr = `${minDate.toLocaleDateString('en-IN', formatOpts)} – ${maxDate.toLocaleDateString('en-IN', formatOpts)}`;

  return {
    deliveryDateStr: valid ? deliveryDateStr : 'Within 3–5 business days',
    isCodAvailable: valid ? !pin.startsWith('79') : true, // Demo logic: all valid pins get COD except remote prefix
    isExpressAvailable: valid && (pin.startsWith('11') || pin.startsWith('40') || pin.startsWith('56')),
  };
}

