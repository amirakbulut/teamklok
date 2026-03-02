import { mollieClient } from '@/services/mollie'
import config from '@payload-config'
import { NextRequest, NextResponse } from 'next/server'
import { getPayload } from 'payload'

// todo: add auth validation / authorization
export async function POST(request: NextRequest) {
  try {
    // Mollie sends webhooks as form-encoded data, not JSON
    const formData = await request.formData()
    const body: Record<string, string> = {}
    
    // Convert FormData to object
    for (const [key, value] of formData.entries()) {
      body[key] = value.toString()
    }

    console.log('Mollie webhook body:', JSON.stringify(body, null, 2))

    const payload = await getPayload({ config })
    
    // Mollie sends the payment ID in the 'id' field
    const paymentId = body.id
    
    if (!paymentId) {
      return NextResponse.json({ error: 'Missing payment ID' }, { status: 400 })
    }

    // Fetch payment details from Mollie API to get metadata
    const payment = await mollieClient.payments.get(paymentId)
    
    // Type guard for metadata
    const metadata = payment.metadata as Record<string, string> | undefined
    const orderDbId = metadata?.orderDbId
    
    if (!orderDbId) {
      console.warn('No orderDbId found in payment metadata', payment)
      return NextResponse.json({ error: 'Missing order ID in payment metadata' }, { status: 400 })
    }

    console.log('Updating order:', orderDbId, 'for payment:', paymentId)

    // Update the order with the provided updates
    const updatedOrder = await payload.update({
      collection: 'orders',
      id: orderDbId,
      data: {
        paymentStatus: 'paid',
      },
    })

    return NextResponse.json({
      success: true,
      order: updatedOrder,
    })
  } catch (error) {
    console.error('API: Error updating order:', error)
    return NextResponse.json(
      {
        error: 'Internal server error',
        details: error instanceof Error ? error.message : 'Unknown error',
      },
      { status: 500 },
    )
  }
}
