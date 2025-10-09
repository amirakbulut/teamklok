'use server'

import { OrderItem } from '@/components/Menu/MenuItemModal'
import { extractNumericPostalCode } from '@/hooks/useDeliveryArea'
import { Order } from '@/payload-types'
import { mollieClient } from '@/services/mollie'
import { APIResponse, CustomerInfo, DeliveryAreaInfo } from '@/types'
import config from '@payload-config'
import { redirect } from 'next/navigation'
import { getPayload } from 'payload'

export interface CreateOrderData {
  cartItems: OrderItem[]
  customerInfo: CustomerInfo
  deliveryMethod: Order['deliveryMethod']
  paymentMethod: Order['paymentMethod']
}

const DEFAULT_DURATION = 30

export async function getDeliveryDuration(): Promise<number> {
  try {
    const payload = await getPayload({ config })

    // Count existing open orders that are scheduled within the next hour
    const currentTime = new Date()
    const oneHourLater = new Date(currentTime.getTime() + 60 * 60 * 1000) // Add 1 hour in milliseconds

    const openOrders = await payload.find({
      collection: 'orders',
      where: {
        and: [
          {
            or: [
              {
                orderStatus: {
                  equals: 'open',
                },
              },
              {
                orderStatus: {
                  equals: 'kitchen',
                },
              },
            ],
          },
          {
            orderDate: {
              less_than: oneHourLater.toISOString(),
              greater_than: currentTime.toISOString(),
            },
          },
        ],
      },
      limit: 100, // Reasonable limit to avoid performance issues
    })

    if (openOrders.docs.length === 0) {
      return DEFAULT_DURATION
    }

    // Add 15 minutes for each open order
    const additionalTime = openOrders.docs.length * 15
    const totalDuration = DEFAULT_DURATION + additionalTime

    return totalDuration
  } catch (error) {
    console.error('Failed to fetch delivery duration:', error)
    return DEFAULT_DURATION
  }
}

export async function getDeliveryAreaInfo(
  postalCode: string,
): Promise<APIResponse<DeliveryAreaInfo>> {
  try {
    const numericPostalCode = extractNumericPostalCode(postalCode)

    const payload = await getPayload({ config })

    const bezorggebieden = await payload.find({
      collection: 'bezorg-gebieden',
      where: {
        zipCode: {
          equals: numericPostalCode,
        },
        active: {
          equals: true,
        },
      },
      limit: 1,
    })

    if (bezorggebieden.docs.length === 0) {
      return {
        success: false,
        error: 'Helaas bezorgen wij (momenteel) niet in deze regio',
      }
    }

    const deliveryArea = bezorggebieden.docs[0]

    return {
      success: true,
      data: {
        minOrder: deliveryArea.minOrder,
        deliveryCosts: deliveryArea.deliveryCosts,
        freeDeliveryFrom: deliveryArea.freeDeliveryFrom || null,
      },
    }
  } catch (error) {
    if (error instanceof Error) {
      throw new Error(error.message)
    }

    throw new Error('Er is een fout opgetreden bij het ophalen van de bezorginformatie')
  }
}

export async function createOrder(data: CreateOrderData) {
  try {
    const payload = await getPayload({ config })

    // Generate unique order ID (6 digits)
    const orderNumber = Math.floor(Math.random() * 900000) + 100000 // 100000-999999
    const orderId = `ORD-${orderNumber}`

    // Calculate totals
    const subtotal = data.cartItems.reduce((total, item) => {
      let itemTotal = item.menuItem.price * item.quantity

      // Add keuzemenu option prices
      item.keuzemenuSelections.forEach((selection) => {
        if (selection.price) {
          itemTotal += selection.price * item.quantity
        }
      })

      return total + itemTotal
    }, 0)

    // Get delivery area info and validate minimum order for delivery
    let deliveryCosts = 0
    if (data.deliveryMethod === 'delivery') {
      const areaInfo = await getDeliveryAreaInfo(data.customerInfo.postalCode)

      if (!areaInfo.success) {
        return areaInfo
      }

      // Validate minimum order requirement
      if (areaInfo.data.minOrder && subtotal < areaInfo.data.minOrder) {
        return {
          success: false,
          error: `Uw postcode vereist een minimale bestelwaarde van €${areaInfo.data.minOrder.toFixed(2)}, voeg nog €${(areaInfo.data.minOrder - subtotal).toFixed(2)} toe aan uw bestelling.`,
        }
      }

      // Use area-specific delivery costs or fallback to default
      deliveryCosts = areaInfo.data.deliveryCosts || 2.5
    }

    const orderTotal = subtotal + deliveryCosts

    // Transform cart items to order items format
    const orderItems = data.cartItems.map((item) => ({
      menuItem: item.menuItem.id,
      answers: [
        ...item.keuzemenuSelections.map((selection) => ({
          question: selection.question,
          answer: Array.isArray(selection.answer) ? selection.answer.join(', ') : selection.answer,
        })),
        ...(item.customWishes
          ? [
              {
                question: 'Speciale wensen',
                answer: item.customWishes,
              },
            ]
          : []),
      ],
    }))

    const deliveryAddress =
      data.deliveryMethod === 'delivery'
        ? `${data.customerInfo.address} ${data.customerInfo.houseNumber}, ${data.customerInfo.postalCode} ${data.customerInfo.city}`
        : 'Afhalen'

    // Create order in database
    const order = await payload.create({
      collection: 'orders',
      data: {
        orderId,
        orderDate: new Date().toISOString(),
        customerName: data.customerInfo.name,
        customerEmail: data.customerInfo.email,
        customerPhone: data.customerInfo.phone,
        orderItems,
        orderStatus: 'open',
        orderTotal,
        deliveryAddress,
        deliveryDuration: null, // Will be set when admin accepts the order
        deliveryCosts,
        deliveryMethod: data.deliveryMethod,
        paymentMethod: data.paymentMethod,
        paymentStatus: data.paymentMethod === 'online' ? 'processing' : 'not_paid',
      },
    })

    // Handle payment based on method
    if (data.paymentMethod === 'online') {
      // Get base URL - use localhost for development, or environment variable
      const baseUrl = process.env.NEXT_PUBLIC_APP_URL

      if (!baseUrl) {
        throw new Error('NEXT_PUBLIC_APP_URL is not set')
      }

      // Create Mollie payment
      const payment = await mollieClient.payments.create({
        amount: {
          value: orderTotal.toFixed(2),
          currency: 'EUR',
        },
        description: `Bestelling ${orderId} - La Pizza Zevenaar`,
        redirectUrl: `${baseUrl}/order/success?orderId=${orderId}`,
        webhookUrl: `${baseUrl}/api/webhook`,
        metadata: {
          orderId: orderId,
          orderDbId: order.id.toString(),
        },
      })

      // Redirect to Mollie checkout
      redirect(payment.getCheckoutUrl() || '/order/error')
    } else {
      // Cash payment - redirect to confirmation page
      redirect(`/order/confirmation?orderId=${orderId}`)
    }
  } catch (error) {
    // Check if this is a redirect error (which is expected)
    if (error && typeof error === 'object' && 'digest' in error) {
      const digest = (error as { digest: string }).digest
      if (typeof digest === 'string' && digest.startsWith('NEXT_REDIRECT')) {
        // This is a redirect, re-throw it
        throw error
      }
    }

    console.error('Order creation failed:', error)
    throw new Error(
      'Er is een fout opgetreden bij het plaatsen van je bestelling. Probeer het opnieuw.',
    )
  }
}

export async function getOrder(orderId: string) {
  try {
    const payload = await getPayload({ config })

    const orders = await payload.find({
      collection: 'orders',
      where: {
        orderId: {
          equals: orderId,
        },
      },
      limit: 1,
    })

    return orders.docs[0] || null
  } catch (error) {
    console.error('Failed to fetch order:', error)
    return null
  }
}
