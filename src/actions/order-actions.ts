'use server'

import { DEFAULT_DELIVERY_COSTS, DEFAULT_DELIVERY_DURATION } from '@/global-const'
import { extractNumericPostalCode } from '@/hooks/useDeliveryArea'
import { Order } from '@/payload-types'
import { mollieClient } from '@/services/mollie'
import type {
  APIResponse,
  CalculatedOrderItem,
  CustomerInfo,
  DeliveryAreaInfo,
  SecureCreateOrderData,
} from '@/types'
import config from '@payload-config'
import { redirect } from 'next/navigation'
import { getPayload } from 'payload'

export interface CreateOrderData {
  cartItems: SecureCreateOrderData['cartItems']
  customerInfo: CustomerInfo
  deliveryMethod: Order['deliveryMethod']
  paymentMethod: Order['paymentMethod']
  tipAmount?: number
  cashChangeInfo?: string
}

const ORDER_ID_PREFIX = 'ORD-'
const ORDER_ID_MIN = 100000
const ORDER_ID_MAX = 999999
const MAX_ADDITIONAL_DURATION = 60
const MINUTES_PER_ORDER = 10
const ORDERS_QUERY_LIMIT = 20
const ONE_HOUR_MS = 60 * 60 * 1000

/**
 * Calculates estimated delivery duration based on current order queue
 * @returns Estimated delivery time in minutes
 */
export async function getDeliveryDuration(): Promise<number> {
  try {
    const payload = await getPayload({ config })
    const currentTime = new Date()
    const oneHourLater = new Date(currentTime.getTime() + ONE_HOUR_MS)

    const openOrders = await payload.find({
      collection: 'orders',
      where: {
        and: [
          {
            or: [{ orderStatus: { equals: 'open' } }, { orderStatus: { equals: 'kitchen' } }],
          },
          {
            orderDate: {
              less_than: oneHourLater.toISOString(),
              greater_than: currentTime.toISOString(),
            },
          },
        ],
      },
      limit: ORDERS_QUERY_LIMIT,
    })

    const additionalMinutes = Math.min(
      openOrders.docs.length * MINUTES_PER_ORDER,
      MAX_ADDITIONAL_DURATION,
    )

    return DEFAULT_DELIVERY_DURATION + additionalMinutes
  } catch (error) {
    console.error('Failed to calculate delivery duration:', error)
    return DEFAULT_DELIVERY_DURATION
  }
}

/**
 * Retrieves delivery area information for a given postal code
 * @param postalCode - The postal code to check
 * @returns Delivery area info including costs and minimum order requirements
 */
export async function getDeliveryAreaInfo(
  postalCode: string,
): Promise<APIResponse<DeliveryAreaInfo>> {
  try {
    const payload = await getPayload({ config })
    const numericPostalCode = extractNumericPostalCode(postalCode)

    if (!numericPostalCode) {
      return {
        success: false,
        error: 'Ongeldige postcode',
      }
    }

    const deliveryArea = await payload.find({
      collection: 'bezorg-gebieden',
      where: {
        zipCode: { equals: numericPostalCode },
        active: { equals: true },
      },
      limit: 1,
    })

    if (deliveryArea.docs.length === 0) {
      return {
        success: false,
        error: 'Wij bezorgen (momenteel) niet in uw postcodegebied',
      }
    }

    const area = deliveryArea.docs[0]

    return {
      success: true,
      data: {
        deliveryCosts: area.deliveryCosts ?? DEFAULT_DELIVERY_COSTS,
        minOrder: area.minOrder ?? 0,
        freeDeliveryFrom: area.freeDeliveryFrom ?? 0,
      },
    }
  } catch (error) {
    const errorMessage =
      error instanceof Error
        ? error.message
        : 'Er is een fout opgetreden bij het ophalen van de bezorginformatie'

    throw new Error(errorMessage)
  }
}

/**
 * Creates a new order with secure server-side price calculation
 * @param data - Order data including cart items and customer info
 * @returns Success status with order data or error message
 */
export async function createOrder(
  data: CreateOrderData,
): Promise<{ success: boolean; error?: string; order?: Order }> {
  try {
    const payload = await getPayload({ config })

    // Generate unique order ID
    const orderNumber = Math.floor(Math.random() * (ORDER_ID_MAX - ORDER_ID_MIN + 1)) + ORDER_ID_MIN
    const orderId = `${ORDER_ID_PREFIX}${orderNumber}`

    // Fetch menu items and calculate prices securely on backend
    const calculatedItems: CalculatedOrderItem[] = []
    let subtotal = 0

    for (const cartItem of data.cartItems) {
      const menuItem = await payload.findByID({
        collection: 'menu-items',
        id: cartItem.menuItemId,
      })

      if (!menuItem) {
        throw new Error(`Menu item with ID ${cartItem.menuItemId} not found`)
      }

      const options: CalculatedOrderItem['options'] = []
      let optionsTotal = 0

      // Process keuzemenu selections
      for (const selection of cartItem.options) {
        const keuzemenu = menuItem.keuzemenus?.find((km: any) =>
          km.Vragen?.questions?.some((q: any) => q.id === selection.questionId),
        )

        if (keuzemenu && typeof keuzemenu === 'object') {
          const question = keuzemenu.Vragen?.questions?.find(
            (q: any) => q.id === selection.questionId,
          )

          if (question) {
            const selectedOptions =
              question.options?.filter(
                (opt: any) =>
                  selection.optionIds.includes(opt.id) || selection.optionIds.includes(opt.label),
              ) || []

            const option = selectedOptions.map((opt) => opt.label).join(', ')
            const selectionPrice = selectedOptions.reduce(
              (total, opt) => total + (opt.price ?? 0),
              0,
            )

            options.push({
              questionId: selection.questionId,
              question: question.question,
              option,
              price: selectionPrice,
            })

            optionsTotal += selectionPrice * cartItem.quantity
          }
        }
      }

      const itemTotal = menuItem.price * cartItem.quantity
      const lineTotal = itemTotal + optionsTotal
      subtotal += lineTotal

      calculatedItems.push({
        menuItem,
        quantity: cartItem.quantity,
        customWishes: cartItem.customWishes,
        options,
        itemTotal,
        optionsTotal,
        lineTotal,
      })
    }

    // Calculate delivery costs and validate minimum order
    let deliveryCosts = 0
    if (data.deliveryMethod === 'delivery') {
      const areaInfo = await getDeliveryAreaInfo(data.customerInfo.postalCode)

      if (!areaInfo.success) {
        throw new Error(areaInfo.error)
      }

      // Validate minimum order requirement
      if (areaInfo.data.minOrder && subtotal < areaInfo.data.minOrder) {
        const remaining = areaInfo.data.minOrder - subtotal
        throw new Error(
          `Uw postcode vereist een minimale bestelwaarde van €${areaInfo.data.minOrder.toFixed(2)}, voeg nog €${remaining.toFixed(2)} toe aan uw bestelling.`,
        )
      }

      deliveryCosts = areaInfo.data.deliveryCosts ?? DEFAULT_DELIVERY_COSTS
    }

    const tipAmount = Math.max(0, Math.round((data.tipAmount ?? 0) * 100) / 100)
    const orderTotal = subtotal + deliveryCosts + tipAmount

    // Create order in database
    const order = await payload.create({
      collection: 'orders',
      data: {
        orderId,
        orderDate: new Date().toISOString(),
        customerName: data.customerInfo.name,
        customerEmail: data.customerInfo.email,
        customerPhone: data.customerInfo.phone,
        orderItems: calculatedItems.map((item) => ({
          menuItem: item.menuItem.id,
          options: [
            ...item.options.map((selection) => ({
              question: selection.question,
              option: Array.isArray(selection.option)
                ? selection.option.join(', ')
                : selection.option,
              price: selection.price,
            })),
          ].filter((option) => option.option.trim()),
          price: item.quantity > 0 ? item.lineTotal / item.quantity : 0, // Per-unit price (base + options for one unit)
          quantity: item.quantity, // Number of units ordered
          customWish: item.customWishes.trim(),
        })),
        orderStatus: 'open',
        orderTotal,
        deliveryAddress:
          data.deliveryMethod === 'delivery'
            ? `${data.customerInfo.address} ${data.customerInfo.houseNumber}, ${data.customerInfo.postalCode} ${data.customerInfo.city}`
            : 'Afhalen',
        deliveryDuration: null,
        deliveryCosts,
        tipAmount,
        deliveryMethod: data.deliveryMethod,
        paymentMethod: data.paymentMethod,
        paymentStatus: data.paymentMethod === 'online' ? 'processing' : 'not_paid',
        cashChangeInfo:
          data.paymentMethod === 'cash' ? (data.cashChangeInfo || '').trim() : '',
      },
    })

    // Handle payment based on method
    if (data.paymentMethod === 'online') {
      const baseUrl = process.env.NEXT_PUBLIC_APP_URL
      if (!baseUrl) {
        throw new Error('NEXT_PUBLIC_APP_URL is not set')
      }

      const payment = await mollieClient.payments.create({
        amount: {
          value: orderTotal.toFixed(2),
          currency: 'EUR',
        },
        description: `Bestelling ${orderId} - La Pizza Zevenaar`,
        redirectUrl: `${baseUrl}/order/success?orderId=${orderId}`,
        webhookUrl: `${baseUrl}/api/webhooks/mollie`,
        metadata: {
          orderId,
          orderDbId: order.id.toString(),
        },
      })

      redirect(payment.getCheckoutUrl() || '/order/error')
    }

    redirect(`/order/confirmation?orderId=${orderId}`)

    // Return success with the created order (this won't be reached due to redirect, but needed for typing)
    return { success: true, order }
  } catch (error) {
    // Check if this is a redirect error (which is expected)
    if (error && typeof error === 'object' && 'digest' in error) {
      const digest = (error as { digest: string }).digest
      if (typeof digest === 'string' && digest.startsWith('NEXT_REDIRECT')) {
        throw error
      }
    }

    console.error('Order creation failed:', error)
    return {
      success: false,
      error:
        error instanceof Error
          ? error.message
          : 'Er is een fout opgetreden bij het plaatsen van je bestelling. Probeer het opnieuw.',
    }
  }
}

/**
 * Retrieves an order by its order ID
 * @param orderId - The unique order identifier
 * @returns Order data or error message
 */
export async function getOrder(orderId: string) {
  try {
    const payload = await getPayload({ config })

    const order = await payload.find({
      collection: 'orders',
      where: { orderId: { equals: orderId } },
      limit: 1,
    })

    if (order.docs.length === 0) {
      return {
        success: false,
        error: 'Bestelling niet gevonden',
      }
    }

    return {
      success: true,
      data: order.docs[0],
    }
  } catch (error) {
    console.error('Failed to get order:', error)
    return {
      success: false,
      error: 'Er is een fout opgetreden bij het ophalen van de bestelling',
    }
  }
}
