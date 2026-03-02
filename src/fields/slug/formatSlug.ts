import type { FieldHook } from 'payload'
import { formatSlug as formatSlugUtil } from '@/utilities/slug'

/**
 * Formats a slug value (legacy export for backwards compatibility)
 * @deprecated Use formatSlug from '@/utilities/slug' instead
 */
export const formatSlug = (val: string): string | undefined => {
  if (!val) return undefined
  return formatSlugUtil(val)
}

/**
 * Creates a Payload field hook for automatic slug formatting.
 * Uses a fallback field if the slug value is not provided.
 */
export const formatSlugHook =
  (fallback: string): FieldHook =>
  ({ data, operation, value }) => {
    if (typeof value === 'string') {
      return formatSlugUtil(value)
    }

    if (operation === 'create' || data?.slug === undefined) {
      const fallbackData = data?.[fallback]

      if (typeof fallbackData === 'string') {
        return formatSlugUtil(fallbackData)
      }
    }

    return value
  }
