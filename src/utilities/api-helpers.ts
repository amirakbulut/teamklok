import type { APIResponse } from '@/types'
import config from '@payload-config'
import { NextResponse } from 'next/server'
import { getPayload } from 'payload'

/**
 * Shared error response helper for API routes
 * Returns an APIResponse-compatible error response
 */
export function createErrorResponse<T extends Record<string, any>>(
  error: unknown,
  defaultMessage: string,
  status: number = 500,
): NextResponse<APIResponse<T>> {
  const errorMessage =
    error instanceof Error ? error.message : defaultMessage

  return NextResponse.json<APIResponse<T>>(
    {
      success: false,
      error: defaultMessage,
      message: errorMessage,
    },
    { status },
  )
}

/**
 * Shared success response helper for API routes
 */
export function createSuccessResponse<T>(data: T, status: number = 200): NextResponse<T> {
  return NextResponse.json(data, { status })
}

/**
 * Finds an order by orderId
 * Returns the order if found, null if not found
 */
export async function findOrderByOrderId(orderId: string) {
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

  if (orders.docs.length === 0) {
    return null
  }

  return orders.docs[0]
}

/**
 * Validates that required fields are present in request body
 */
export function validateRequestBody<T extends Record<string, unknown>>(
  body: Partial<T>,
  requiredFields: (keyof T)[],
): { isValid: true } | { isValid: false; error: string } {
  const missingFields = requiredFields.filter((field) => !body[field])

  if (missingFields.length > 0) {
    return {
      isValid: false,
      error: `Missing required fields: ${missingFields.join(', ')}`,
    }
  }

  return { isValid: true }
}

/**
 * Creates date range query for a specific date (entire day)
 */
export function createDateRangeQuery(dateString: string) {
  const targetDate = new Date(dateString)

  if (isNaN(targetDate.getTime())) {
    return null
  }

  const startOfDay = new Date(targetDate)
  startOfDay.setHours(0, 0, 0, 0)

  const endOfDay = new Date(targetDate)
  endOfDay.setHours(23, 59, 59, 999)

  return {
    greater_than_equal: startOfDay.toISOString(),
    less_than_equal: endOfDay.toISOString(),
  }
}
