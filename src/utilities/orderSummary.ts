import type { Order } from '@/payload-types'
import type { ItemSummary, PayloadOrderItem } from '@/types'

const sumTotalPrice = (item: PayloadOrderItem, quantity: number) => {
  let total = 0

  if (typeof item.menuItem === 'number') return total

  // count item price and keuzemenu selections price
  total += item.menuItem.price || 0

  if (item.options && item.options.length > 0) {
    total += item.options.reduce((total, selection) => total + (selection.price || 0), 0)
  }

  return total * quantity
}
/**
 * Summarizes order items by grouping identical items (same menuItem + options) together
 * and calculating total quantities and prices.
 *
 * @param order - The order to summarize
 * @returns Array of summarized order items
 */
export function summarizeOrderItems(orderItems: Order['orderItems']): ItemSummary[] {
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

    // Create unique key based on menuItem ID + options
    const key = `${item.menuItem.id}_${optionsKey}`

    const singlePrice = sumTotalPrice(item, getItemQuantity(item))

    if (summary.has(key)) {
      const existing = summary.get(key)!
      existing.quantity += getItemQuantity(item)
      // todo: do I need to update the total price?
    } else {
      // Convert options to options format
      const options: ItemSummary['options'] =
        item.options?.map((option) => ({
          option: option.option,
          price: option.price || null,
        })) || []

      summary.set(key, {
        label: item.menuItem.title,
        quantity: getItemQuantity(item),
        singlePrice,
        options,
        customWish: item.customWish || null,
      })
    }
  })

  return Array.from(summary.values())
}

/**
 * Gets the quantity of an order item, handling both explicit quantity and default of 1
 */
function getItemQuantity(item: any): number {
  const quantity = item.quantity || 1
  return typeof quantity === 'number' ? quantity : 1
}
