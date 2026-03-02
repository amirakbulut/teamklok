/**
 * Formats a string into a URL-friendly slug.
 * Replaces spaces with hyphens and removes non-word characters.
 */
export function formatSlug(val: string): string {
  return val
    .replace(/ /g, '-')
    .replace(/[^\w-]+/g, '')
    .toLowerCase()
}
