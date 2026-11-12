/**
 * Formats a number as Indian Rupee (INR) currency.
 * e.g., 499 -> "₹499", 1198 -> "₹1,198"
 */
export function formatPrice(amount: number): string {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(amount);
}

/**
 * Formats numbers compactly (e.g., 18450 -> "₹18k")
 */
export function formatCompactCurrency(amount: number): string {
  if (amount >= 1000) {
    const thousands = Math.round(amount / 1000);
    return `₹${thousands}k`;
  }
  return `₹${amount}`;
}

/**
 * Formats a date string to a human-readable date.
 */
export function formatDate(dateString: string): string {
  try {
    const d = new Date(dateString);
    return new Intl.DateTimeFormat('en-IN', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    }).format(d);
  } catch {
    return dateString;
  }
}

/**
 * Calculates discount percentage between original price and current price.
 */
export function calculateDiscountPercent(price: number, originalPrice?: number): number {
  if (!originalPrice || originalPrice <= price) return 0;
  return Math.round(((originalPrice - price) / originalPrice) * 100);
}

