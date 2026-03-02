import { createErrorResponse, createSuccessResponse, findOrderByOrderId, validateRequestBody } from '@/utilities/api-helpers'
import config from '@payload-config'
import { NextRequest, NextResponse } from 'next/server'
import { getPayload } from 'payload'

// todo: add auth validation / authorization
export async function PATCH(request: NextRequest) {
  try {
    const body = await request.json()
    const validation = validateRequestBody(body, ['orderId', 'updates'])

    if (!validation.isValid) {
      return NextResponse.json({ error: validation.error }, { status: 400 })
    }

    const { orderId, updates } = body

    // Find the order by orderId
    const order = await findOrderByOrderId(orderId)

    if (!order) {
      return NextResponse.json({ error: 'Order not found' }, { status: 404 })
    }

    // Update the order with the provided updates
    const payload = await getPayload({ config })
    const updatedOrder = await payload.update({
      collection: 'orders',
      id: order.id,
      data: updates,
    })

    return createSuccessResponse({
      success: true,
      order: updatedOrder,
    })
  } catch (error) {
    console.error('API: Error updating order:', error)
    return createErrorResponse(error, 'Internal server error', 500)
  }
}
