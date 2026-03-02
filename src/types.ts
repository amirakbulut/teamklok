import type { MenuItem, Order } from '@/payload-types'

/**
 * Used for all API endpoints to provide a standardized success/error response format.
 */
export type APIResponse<T extends Record<string, any>> =
  | {
      success: true
      // statusCode: number // e.g., 200–299
      data: T
      message?: string
    }
  | {
      success: false
      // statusCode: number // e.g., 400–599
      error: string
      message?: string
    }

/**
 * Order status constants to prevent typos and ensure consistency.
 * Maps to the orderStatus field in the Order collection.
 */
export const ORDER_STATUS: Record<string, Order['orderStatus']> = {
  OPEN: 'open',
  KITCHEN: 'kitchen',
  COMPLETED: 'completed',
  CANCELLED: 'cancelled',
}

/**
 * Type-safe order status derived from ORDER_STATUS constants.
 * Ensures only valid order statuses can be used throughout the application.
 */
export type OrderStatus = (typeof ORDER_STATUS)[keyof typeof ORDER_STATUS]

/**
 * Customer information required for order processing and delivery.
 * Used in checkout forms, order creation, and customer management.
 */
export interface CustomerInfo {
  name: string
  email: string
  phone: string
  address: string
  houseNumber: string
  city: string
  postalCode: string
}

/**
 * Delivery area configuration for different postal codes.
 * Used to determine delivery costs, minimum order requirements, and free delivery thresholds.
 */
export interface DeliveryAreaInfo {
  minOrder: number | null
  deliveryCosts: number | null
  freeDeliveryFrom: number | null
}

/**
 * Individual option within a keuzemenu (choice menu) question.
 */
export interface KeuzemenuOption {
  label: string
  price?: number | null
  id?: string | null
}

/**
 * User's selection for a keuzemenu question.
 * Contains the question details and the selected option(s).
 */
export interface KeuzemenuSelection {
  questionId: string
  question: KeuzemenuOption['label']
  option: string
  price: KeuzemenuOption['price']
}

export interface PayloadOrderItem {
  menuItem: number | MenuItem // todo: should never be number
  options?: // copy of Order['orderItems']['options']
  | {
        question: string
        option: string
        price?: number | null | undefined
        id?: string | null
      }[]
    | null
  customWish?: string | null
  /** Per-unit price for this item (including options). May be absent on old orders. */
  price?: number | null
  /** Quantity of this item. Defaults to 1 if absent. */
  quantity?: number | null
  id?: string | null
}

/**
 * Complete order item as stored in the cart and used in the frontend.
 * Extends BaseOrderItem with keuzemenu selections and pricing.
 */
export interface OrderItem {
  menuItem: MenuItem
  quantity: number
  customWishes: string
  options: KeuzemenuSelection[] | null
}

/**
 * Secure order item format sent to the backend for processing.
 * Contains only IDs instead of full objects to prevent price manipulation.
 * Used in the secure order creation process.
 */
export interface SecureOrderItem {
  menuItemId: string
  quantity: number
  customWishes: string
  options: {
    questionId: string
    optionIds: string[]
  }[]
}

/**
 * Order item with server-calculated prices and totals.
 * Used after backend processing to ensure accurate pricing.
 * Contains detailed price breakdown for transparency.
 */
export interface CalculatedOrderItem {
  menuItem: MenuItem
  quantity: number
  customWishes: string
  options: KeuzemenuSelection[]
  itemTotal: number
  optionsTotal: number
  lineTotal: number
}

/**
 * Unified item summary for display purposes (receipts, admin interfaces, price breakdowns).
 * Flexible structure that can represent both order items and price summaries.
 */
export interface ItemSummary {
  // Core item identification
  label: string // Display name for the item
  // menuItem?: MenuItem | number // Optional menu item reference (for order summaries)

  // Pricing and quantity
  quantity: number
  // price: number // Unit price
  singlePrice?: number // Optional total price (price × quantity)  todo: should this be calculated on the client side? should it be optional?

  // Keuzemenu selections
  options: { option: string; price: number | null }[] | null // Selected keuzemenu options
  customWish?: string | null
}

/**
 * Secure order creation data sent to the backend.
 * Contains only IDs and essential data to prevent client-side manipulation.
 * Used in the secure order processing workflow.
 */
export interface SecureCreateOrderData {
  cartItems: SecureOrderItem[]
  customerInfo: CustomerInfo // Customer details
  deliveryMethod: Order['deliveryMethod']
  paymentMethod: Order['paymentMethod']
  tipAmount?: number
  cashChangeInfo?: string
}

/**
 * Complete price summary for an order or cart.
 * Used in checkout forms, cart displays, and order confirmations.
 * Provides a clear breakdown of all costs.
 */
export interface PriceSummary {
  item: ItemSummary // Main item details
  subtotal: number
  total: number
}
