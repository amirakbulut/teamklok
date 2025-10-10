import { Order } from '@/payload-types'
import config from '@payload-config'
import { NextRequest, NextResponse } from 'next/server'
import { getPayload } from 'payload'

export async function PATCH(request: NextRequest) {
  try {
    const payload = await getPayload({ config })
    const { orderId, orderStatus } = await request.json()

    if (!orderId || !orderStatus) {
      return NextResponse.json({ error: 'Missing orderId or orderStatus' }, { status: 400 })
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
      return NextResponse.json({ error: 'Order not found' }, { status: 404 })
    }

    const order = orders.docs[0]

    // Validate order status
    // todo: use Zod for runtime validation
    const validStatuses: Order['orderStatus'][] = ['open', 'kitchen', 'completed', 'cancelled']

    if (!validStatuses.includes(orderStatus)) {
      return NextResponse.json(
        {
          error: `Invalid order status. Must be one of: ${validStatuses.join(', ')}`,
        },
        { status: 400 },
      )
    }

    // Update the order status
    const updatedOrder = await payload.update({
      collection: 'orders',
      id: order.id,
      data: {
        orderStatus,
      },
    })

    return NextResponse.json({
      success: true,
      order: updatedOrder,
    })
  } catch (error) {
    console.error('API: Error updating order status:', error)
    return NextResponse.json(
      {
        error: 'Internal server error',
        details: error instanceof Error ? error.message : 'Unknown error',
      },
      { status: 500 },
    )
  }
}
