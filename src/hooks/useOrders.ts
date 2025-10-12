'use client'

import type { Order } from '@/payload-types'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { useCallback } from 'react'

interface UseOrdersParams {
  date: Date
  enabled?: boolean
}

export function useOrders({ date, enabled = true }: UseOrdersParams) {
  const queryClient = useQueryClient()

  const query = useQuery({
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

  const acceptOrder = useCallback(
    async (orderId: string, deliveryDuration: number) => {
      try {
        const response = await fetch('/api/orders/accept', {
          method: 'PATCH',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            orderId: orderId,
            deliveryDuration: deliveryDuration,
          }),
        })

        if (!response.ok) {
          throw new Error('Failed to accept order')
        }

        // Invalidate all order queries to refresh data
        queryClient.invalidateQueries({
          queryKey: ['orders'],
        })

        return true
      } catch (error) {
        console.error('Failed to accept order:', error)
        throw error
      }
    },
    [queryClient],
  )

  const updateOrderStatus = useCallback(
    async (orderId: string, newStatus: string) => {
      try {
        const response = await fetch('/api/orders/update-status', {
          method: 'PATCH',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            orderId: orderId,
            orderStatus: newStatus,
          }),
        })

        const responseData = await response.json()

        if (!response.ok) {
          throw new Error(`Failed to update order status: ${responseData.error || 'Unknown error'}`)
        }

        // Invalidate all order queries to refresh data
        queryClient.invalidateQueries({
          queryKey: ['orders'],
        })

        return true
      } catch (error) {
        console.error('Failed to update order status:', error)
        throw error
      }
    },
    [queryClient],
  )

  return {
    ...query,
    acceptOrder,
    updateOrderStatus,
  }
}
