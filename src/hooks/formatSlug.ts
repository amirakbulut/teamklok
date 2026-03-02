import { formatSlug as formatSlugUtil } from '@/utilities/slug'
import type { FieldHook } from 'payload'

/**
 * Creates a Payload field hook for automatic slug formatting.
 * Uses a fallback field if the slug value is not provided.
 */
const formatSlug =
  (fallback: string): FieldHook =>
  ({ data, operation, originalDoc, value }) => {
    if (typeof value === 'string') {
      return formatSlugUtil(value)
    }

    if (operation === 'create') {
      const fallbackData = data?.[fallback] || originalDoc?.[fallback]

      if (fallbackData && typeof fallbackData === 'string') {
        return formatSlugUtil(fallbackData)
      }
    }

    return value
  }

export default formatSlug
