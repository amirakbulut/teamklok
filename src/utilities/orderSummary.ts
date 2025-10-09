import type { MenuItem, Order } from '@/payload-types'

export interface SummarizedOrderItem {
  menuItem: MenuItem | number
  quantity: number
  answers: { question: string; answer: string }[] | null
  price: number
}

/**
 * Summarizes order items by grouping identical items (same menuItem + answers) together
 * and calculating total quantities and prices.
 *
 * @param order - The order to summarize
 * @returns Array of summarized order items
 */
export function summarizeOrderItems(order: Order): SummarizedOrderItem[] {
  if (!order.orderItems || !Array.isArray(order.orderItems)) return []

  const summary = new Map<
    string,
    {
      menuItem: MenuItem | number
      quantity: number
      answers: { question: string; answer: string }[] | null
      price: number
    }
  >()

  order.orderItems.forEach((item) => {
    // Get the menuItem ID (handle both populated and non-populated cases)
    const menuItemId = typeof item.menuItem === 'object' ? item.menuItem.id : item.menuItem

    // Create a unique key based on menuItem and all answers (including custom wishes)
    const answersKey =
      item.answers && item.answers.length > 0
        ? item.answers
            .map((a) => `${a.question}:${a.answer}`)
            .sort()
            .join('|')
        : ''

    // Create unique key based on menuItem ID + answers
    const key = `${menuItemId}_${answersKey}`

    if (summary.has(key)) {
      const existing = summary.get(key)!
      existing.quantity += getItemQuantity(item)
    } else {
      summary.set(key, {
        menuItem: item.menuItem,
        quantity: getItemQuantity(item),
        answers: item.answers || [],
        price: getMenuItemPrice(item.menuItem),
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

/**
 * Gets the price of a menu item, handling both populated and non-populated cases
 */
function getMenuItemPrice(menuItem: MenuItem | number): number {
  if (typeof menuItem === 'object' && menuItem.price) {
    return menuItem.price
  }
  return 0
}
