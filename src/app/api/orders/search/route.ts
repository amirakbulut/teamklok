import { createErrorResponse, createSuccessResponse } from '@/utilities/api-helpers'
import config from '@payload-config'
import { NextRequest } from 'next/server'
import { getPayload } from 'payload'

const SEARCH_LIMIT = 20

export async function GET(request: NextRequest) {
  try {
    const payload = await getPayload({ config })
    const { searchParams } = new URL(request.url)
    const query = searchParams.get('q')?.trim()

    if (!query || query.length < 2) {
      return createSuccessResponse({ orders: [], totalDocs: 0 })
    }

    // Search across multiple fields: orderId, customerName, customerPhone, customerEmail
    const result = await payload.find({
      collection: 'orders',
      where: {
        or: [
          { orderId: { contains: query } },
          { customerName: { contains: query } },
          { customerPhone: { contains: query } },
          { customerEmail: { contains: query } },
          { deliveryAddress: { contains: query } },
        ],
      },
      sort: '-orderDate',
      limit: SEARCH_LIMIT,
      depth: 2,
    })

    return createSuccessResponse({
      orders: result.docs,
      totalDocs: result.totalDocs,
    })
  } catch (error) {
    console.error('Error searching orders:', error)
    return createErrorResponse(error, 'Failed to search orders', 500)
  }
}
