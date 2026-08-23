export type ClassValue = string | number | boolean | null | undefined;

/** Tiny className joiner (filters falsy values). */
export function cn(...inputs: ClassValue[]): string {
  return inputs.filter(Boolean).join(" ");
}
