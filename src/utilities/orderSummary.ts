import type { Order } from '@/payload-types'
import type { ItemSummary, PayloadOrderItem } from '@/types'

type SummarizableOrderItem = PayloadOrderItem & {
  customWishes?: string | null
}

/**
 * Gets the per-unit price for a single order item.
 * The stored `price` field is the per-unit price (base + options for one unit).
 */
function getItemPrice(item: PayloadOrderItem): number {
  // If price field exists (per-unit price stored on the order item), use it
  if ('price' in item && typeof item.price === 'number') {
    return item.price
  }

  // Fallback: calculate from menuItem and options (for backwards compatibility)
  if (typeof item.menuItem === 'number') return 0

  let total = item.menuItem.price || 0

  if (item.options && item.options.length > 0) {
    total += item.options.reduce((total, selection) => total + (selection.price || 0), 0)
  }

  return total
}

/**
 * Gets the quantity of an order item.
 * Each item in the array represents one unit, so quantity defaults to 1.
 */
function getItemQuantity(item: PayloadOrderItem): number {
  // If quantity field exists, use it
  if ('quantity' in item && typeof item.quantity === 'number') {
    return item.quantity
  }

  // Default: each item in the array represents 1 unit
  return 1
}

/**
 * Supports both stored orders (`customWish`) and cart items (`customWishes`).
 */
function getCustomWish(item: SummarizableOrderItem): string {
  const singleWish = typeof item.customWish === 'string' ? item.customWish : ''
  const pluralWish = typeof item.customWishes === 'string' ? item.customWishes : ''
  return (singleWish || pluralWish).trim()
}

/**
 * Summarizes order items by grouping identical items (same menuItem + options) together
 * and calculating total quantities and prices.
 *
 * @param orderItems - The order items to summarize
 * @returns Array of summarized order items
 */
export function summarizeOrderItems(orderItems: Order['orderItems'] | SummarizableOrderItem[]): ItemSummary[] {
  if (!orderItems || !Array.isArray(orderItems)) return []

  const summary = new Map<string, ItemSummary>()

  orderItems.forEach((item) => {
    if (typeof item.menuItem === 'number') return

    // Create a unique key based on menuItem and all options (todo: include custom wishes)
    const optionsKey =
      item.options && item.options?.length > 0
        ? item.options
            .map((a) => `${a.question}: ${a.option}`)
            .sort()
            .join('|')
        : ''

    // Create unique key based on menuItem ID + options + customWish
    const customWishKey = getCustomWish(item)
    const key = `${item.menuItem.id}_${optionsKey}_${customWishKey}`

    const quantity = getItemQuantity(item)
    const singlePrice = getItemPrice(item) // Price for ONE unit

    if (summary.has(key)) {
      const existing = summary.get(key)!
      existing.quantity += quantity
      // Note: singlePrice remains the same (price per unit)
    } else {
      // Convert options to options format
      const options: ItemSummary['options'] =
        item.options?.map((option) => ({
          option: option.option,
          price: option.price || null,
        })) || []

      summary.set(key, {
        label: item.menuItem.title,
        quantity,
        singlePrice, // Price for one unit
        options,
        customWish: customWishKey || null,
      })
    }
  })

  return Array.from(summary.values())
}
