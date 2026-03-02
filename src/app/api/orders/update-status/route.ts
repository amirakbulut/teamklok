import { Order } from '@/payload-types'
import { createErrorResponse, createSuccessResponse, findOrderByOrderId, validateRequestBody } from '@/utilities/api-helpers'
import config from '@payload-config'
import { NextRequest, NextResponse } from 'next/server'
import { getPayload } from 'payload'

// Constants
const VALID_ORDER_STATUSES: Order['orderStatus'][] = ['open', 'kitchen', 'completed', 'cancelled']

export async function PATCH(request: NextRequest) {
  try {
    const body = await request.json()
    const validation = validateRequestBody(body, ['orderId', 'orderStatus'])

    if (!validation.isValid) {
      return NextResponse.json({ error: validation.error }, { status: 400 })
    }

    const { orderId, orderStatus } = body

    // Find the order by orderId
    const order = await findOrderByOrderId(orderId)

    if (!order) {
      return NextResponse.json({ error: 'Order not found' }, { status: 404 })
    }

    // Validate order status
    // todo: use Zod for runtime validation
    if (!VALID_ORDER_STATUSES.includes(orderStatus)) {
      return NextResponse.json(
        {
          error: `Invalid order status. Must be one of: ${VALID_ORDER_STATUSES.join(', ')}`,
        },
        { status: 400 },
      )
    }

    // Update the order status
    const payload = await getPayload({ config })
    const updatedOrder = await payload.update({
      collection: 'orders',
      id: order.id,
      data: {
        orderStatus,
      },
    })

    return createSuccessResponse({
      success: true,
      order: updatedOrder,
    })
  } catch (error) {
    console.error('API: Error updating order status:', error)
    return createErrorResponse(error, 'Internal server error', 500)
  }
}
