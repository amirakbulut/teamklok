import type { Order } from '@/payload-types'
import { useQuery } from '@tanstack/react-query'

interface UseOrdersParams {
  date: Date
  enabled?: boolean
}

export function useOrders({ date, enabled = true }: UseOrdersParams) {
  return useQuery({
    queryKey: ['orders', date.toISOString().split('T')[0]], // Use date string as key
    queryFn: async (): Promise<Order[]> => {
      // Use local date formatting to avoid timezone issues
      const year = date.getFullYear()
      const month = String(date.getMonth() + 1).padStart(2, '0')
      const day = String(date.getDate()).padStart(2, '0')
      const dateString = `${year}-${month}-${day}`

      // todo: dynamic URLs from const
      const response = await fetch(`/api/orders?date=${dateString}`)
      if (!response.ok) {
        throw new Error(`Failed to fetch orders for date: ${dateString}`)
      }

      const data = await response.json()
      return data.orders || []
    },
    enabled,
    refetchInterval: 15000, // Refetch every 15 seconds
    refetchIntervalInBackground: true, // Continue refetching when tab is not active
    staleTime: 0, // Always consider data stale to ensure fresh data
  })
}
