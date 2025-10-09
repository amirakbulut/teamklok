import { DeliveryAreaResponse } from '@/app/api/delivery-area/route'
import { useQuery, UseQueryResult } from '@tanstack/react-query'
import { useMemo } from 'react'

/**
 * Formats delivery duration as a range (e.g., "30-45 min")
 */
function formatDeliveryDuration(totalDuration: number | null): string {
  if (totalDuration === null) return ''
  return `${totalDuration}-${totalDuration + 15} min`
}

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

  const data: DeliveryAreaResponse | { error: string } = await response.json()

  if ('error' in data) {
    throw new Error(data.error)
  }

  return {
    minOrder: data.minOrder,
    deliveryCosts: data.deliveryCosts,
    freeDeliveryFrom: data.freeDeliveryFrom,
    deliveryTime: data.deliveryTime,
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
