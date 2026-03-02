import { DEFAULT_DELIVERY_COSTS } from '@/global-const'
import type { OrderItem } from '@/types'

/**
 * Calculate the total price for a single order item including keuzemenu selections
 */
export const calculateItemPrice = (item: OrderItem): number => {
  let total = item.menuItem.price * item.quantity

  // Add keuzemenu option prices
  if (Array.isArray(item.options) && item.options.length > 0) {
    item.options.forEach((selection) => {
      if (selection.price) {
        const optionCount = Array.isArray(selection.option) ? selection.option.length : 1
        total += selection.price * optionCount * item.quantity
      }
    })
  }

  return total
}

/**
 * Calculate the total price for multiple order items
 */
export const calculateTotalPrice = (cartItems: OrderItem[]): number => {
  return cartItems.reduce((total, item) => total + calculateItemPrice(item), 0)
}

/**
 * Calculate subtotal for checkout (same as total price but with different naming for clarity)
 */
export const calculateSubtotal = (cartItems: OrderItem[]): number => {
  return calculateTotalPrice(cartItems)
}

/**
 * Calculate delivery costs based on delivery method
 */
export const calculateDeliveryCosts = (deliveryMethod: 'delivery' | 'pickup'): number => {
  return deliveryMethod === 'delivery' ? DEFAULT_DELIVERY_COSTS : 0
}

/**
 * Calculate final total including delivery costs
 */
export const calculateFinalTotal = (
  cartItems: OrderItem[],
  deliveryMethod: 'delivery' | 'pickup',
): number => {
  const subtotal = calculateSubtotal(cartItems)
  const deliveryCosts = calculateDeliveryCosts(deliveryMethod)
  return subtotal + deliveryCosts
}

/**
 * Get total number of items in cart
 */
export const getTotalItems = (cartItems: OrderItem[]): number => {
  return cartItems.reduce((total, item) => total + item.quantity, 0)
}
