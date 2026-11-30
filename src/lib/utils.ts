import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

/**
 * Extracts and formats only the first name from a full name, email, or profile identifier.
 */
export function getFirstName(fullNameOrEmail?: string | null): string {
  if (!fullNameOrEmail) return "Amara";
  const cleaned = fullNameOrEmail.trim();
  if (!cleaned) return "Amara";
  // If string contains spaces (e.g. "Timileyin Ayileka"), take the first word
  const firstToken = cleaned.split(/\s+/)[0];
  // If token has dot/underscore from email prefix (e.g. "timileyin.ayileka"), take the first part
  const cleanPart = firstToken.split(/[._-]/)[0];
  if (!cleanPart) return "Amara";
  // Capitalize first letter cleanly
  return cleanPart.charAt(0).toUpperCase() + cleanPart.slice(1);
}
