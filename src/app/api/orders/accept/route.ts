import { DURATION_OPTIONS } from '@/global-const'
import { Order } from '@/payload-types'
import { APIResponse } from '@/types'
import { createErrorResponse, createSuccessResponse, findOrderByOrderId, validateRequestBody } from '@/utilities/api-helpers'
import config from '@payload-config'
import { NextRequest, NextResponse } from 'next/server'
import { getPayload } from 'payload'

export async function PATCH(request: NextRequest): Promise<NextResponse<APIResponse<Order>>> {
  try {
    const body = await request.json()
    const validation = validateRequestBody(body, ['orderId', 'deliveryDuration'])

    if (!validation.isValid) {
      return NextResponse.json(
        { success: false, error: validation.error },
        { status: 400 },
      )
    }

    const { orderId, deliveryDuration } = body

    // Validate delivery duration
    if (!DURATION_OPTIONS.includes(deliveryDuration)) {
      return NextResponse.json(
        {
          success: false,
          error: `Invalid delivery duration. Must be one of: ${DURATION_OPTIONS.join(', ')}`,
        },
        { status: 400 },
      )
    }

    // Find the order by orderId
    const order = await findOrderByOrderId(orderId)

    if (!order) {
      return NextResponse.json({ success: false, error: 'Order not found' }, { status: 404 })
    }

    // Check if order is already accepted
    if (order.deliveryDuration !== null && order.deliveryDuration !== undefined) {
      return NextResponse.json({ success: false, error: 'Order has already been accepted' })
    }

    // Update the order with delivery duration and acceptance timestamp
    const payload = await getPayload({ config })
    const updatedOrder = await payload.update({
      collection: 'orders',
      id: order.id,
      data: {
        deliveryDuration,
        acceptedAt: new Date().toISOString(),
      },
    })

    return createSuccessResponse({
      success: true,
      data: updatedOrder,
    })
  } catch (error) {
    console.error('Error accepting order:', error)
    return createErrorResponse(error, 'Internal server error', 500)
  }
}
