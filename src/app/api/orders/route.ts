import { createDateRangeQuery, createErrorResponse, createSuccessResponse } from '@/utilities/api-helpers'
import config from '@payload-config'
import { NextRequest, NextResponse } from 'next/server'
import { getPayload } from 'payload'

// Constants
const ORDERS_QUERY_LIMIT = 1000

/**
 * Builds the payment filter query to exclude unpaid/processing online orders
 */
function buildPaymentFilter() {
  return {
    or: [
      {
        paymentMethod: {
          not_equals: 'online',
        },
      },
      {
        paymentStatus: {
          not_in: ['not_paid', 'processing'],
        },
      },
    ],
  }
}

export async function GET(request: NextRequest) {
  try {
    const payload = await getPayload({ config })
    const { searchParams } = new URL(request.url)
    const date = searchParams.get('date')

    // Build query for orders
    const query: any = {
      and: [buildPaymentFilter()],
    }

    if (date) {
      const dateRange = createDateRangeQuery(date)

      if (!dateRange) {
        return NextResponse.json({ error: 'Invalid date format' }, { status: 400 })
      }

      query.and.push({
        orderDate: dateRange,
      })
    }

    // Fetch orders with the query
    const result = await payload.find({
      collection: 'orders',
      where: query,
      sort: '-orderDate', // Sort by newest first
      limit: ORDERS_QUERY_LIMIT,
      depth: 2, // Ensure nested relationships (e.g. menuItem inside orderItems) are populated
    })

    return createSuccessResponse({
      orders: result.docs,
      totalDocs: result.totalDocs,
    })
  } catch (error) {
    console.error('Error fetching orders:', error)
    return createErrorResponse(error, 'Failed to fetch orders', 500)
  }
}
