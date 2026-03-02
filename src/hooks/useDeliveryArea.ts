import { DeliveryAreaResponse } from '@/app/api/delivery-area/route'
import { APIResponse } from '@/types'
import { useQuery, UseQueryResult } from '@tanstack/react-query'
import { useMemo } from 'react'

/**
 * Extracts numeric postal code from input
 */
export function extractNumericPostalCode(postalCode: string): string {
  return postalCode.replace(/\D/g, '')
}

/**
 * Fetches delivery area information from the API
 */
async function fetchDeliveryArea(postalCode: string): Promise<DeliveryAreaResponse> {
  const numericPostalCode = extractNumericPostalCode(postalCode)

  if (!numericPostalCode) {
    throw new Error('Invalid postal code format')
  }

  const response = await fetch('/api/delivery-area', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ postalCode: numericPostalCode }),
  })

  if (!response.ok) {
    const error = await response.json()
    throw new Error(error.error)
  }

  const payload: APIResponse<DeliveryAreaResponse> | { error: string } = await response.json()

  if ('error' in payload) {
    throw new Error(payload.error)
  }

  if (!payload.success) {
    throw new Error(payload.error || 'Bezorginformatie kon niet worden opgehaald.')
  }

  return {
    minOrder: payload.data.minOrder,
    deliveryCosts: payload.data.deliveryCosts,
    freeDeliveryFrom: payload.data.freeDeliveryFrom,
    deliveryTime: payload.data.deliveryTime,
  }
}

/**
 * Hook to fetch and manage delivery area information
 *
 * @param postalCode - The postal code to fetch delivery area info for
 * @returns Delivery area data with loading and error states
 */
export function useDeliveryArea(
  postalCode: string | null,
): UseQueryResult<DeliveryAreaResponse, Error> {
  const normalizedPostalCode = useMemo(() => {
    if (!postalCode) return null
    const numeric = extractNumericPostalCode(postalCode)
    return numeric || null
  }, [postalCode])

  return useQuery({
    queryKey: ['delivery-area', normalizedPostalCode],
    queryFn: () => fetchDeliveryArea(normalizedPostalCode!),
    enabled: !!normalizedPostalCode,
    retry: false,
  })
}
