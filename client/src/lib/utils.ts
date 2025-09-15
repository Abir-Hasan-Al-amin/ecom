import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

/**
 * Format a number as Bangladeshi Taka currency
 * @param amount - The amount to format
 * @returns Formatted BDT currency string with Taka symbol
 */
export function formatCurrency(amount: number): string {
  return `৳${new Intl.NumberFormat('en-BD', {
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount)}`;
}

/**
 * Add cache-busting parameter to image URLs to prevent browser caching
 * @param url - The image URL
 * @returns URL with cache-busting parameter
 */
export function addCacheBuster(url: string): string {
  if (!url || url.includes('data:') || url.includes('blob:')) return url;
  
  const timestamp = Date.now();
  const separator = url.includes('?') ? '&' : '?';
  return `${url}${separator}t=${timestamp}&cache=no`;
}
