import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

/**
 * Normalize a URL so it always has a protocol prefix.
 * Accepts "example.com", "www.example.com", "https://example.com", etc.
 */
export function normalizeUrl(url: string | undefined | null): string {
  if (!url) return "#";
  const trimmed = url.trim();
  // If it already has a protocol, return as-is
  if (/^https?:\/\//i.test(trimmed)) return trimmed;
  // Default to https://
  return `https://${trimmed}`;
}
