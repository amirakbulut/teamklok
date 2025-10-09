import { DURATION_OPTIONS } from '@/global-const'
import { Order } from '@/payload-types'
import { APIResponse } from '@/types'
import config from '@payload-config'
import { NextRequest, NextResponse } from 'next/server'
import { getPayload } from 'payload'

export async function PATCH(request: NextRequest): Promise<NextResponse<APIResponse<Order>>> {
  try {
    const payload = await getPayload({ config })
    const { orderId, deliveryDuration } = await request.json()

    if (!orderId || !deliveryDuration) {
      return NextResponse.json(
        { success: false, error: 'Missing orderId or deliveryDuration' },
        { status: 400 },
      )
    }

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
    const orders = await payload.find({
      collection: 'orders',
      where: {
        orderId: {
          equals: orderId,
        },
      },
    })

    if (orders.docs.length === 0) {
      return NextResponse.json({ success: false, error: 'Order not found' }, { status: 404 })
    }

    const order = orders.docs[0]

    // Check if order is already accepted
    if (order.deliveryDuration !== null && order.deliveryDuration !== undefined) {
      return NextResponse.json({ success: false, error: 'Order has already been accepted' })
    }

    // Update the order with delivery duration and acceptance timestamp
    const updatedOrder = await payload.update({
      collection: 'orders',
      id: order.id,
      data: {
        deliveryDuration,
        acceptedAt: new Date().toISOString(),
      },
    })

    return NextResponse.json({
      success: true,
      data: updatedOrder,
    })
  } catch (error) {
    console.error('Error accepting order:', error)
    return NextResponse.json(
      {
        success: false,
        error: 'Internal server error',
        details: error instanceof Error ? error.message : 'Unknown error',
      },
      { status: 500 },
    )
  }
}
