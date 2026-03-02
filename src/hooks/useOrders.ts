'use client'

import type { Order } from '@/payload-types'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { useCallback, useMemo } from 'react'

// Constants
const REFETCH_INTERVAL_MS = 15000 // 15 seconds
const QUERY_KEY_PREFIX = 'orders' as const

interface UseOrdersParams {
  date: Date
  enabled?: boolean
  live?: boolean
}

/**
 * Formats a Date object to YYYY-MM-DD string format.
 * Uses local date formatting to avoid timezone issues.
 */
function formatDateString(date: Date): string {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

/**
 * Checks if a date is today (same date, ignoring time).
 */
export function isDateToday(date: Date): boolean {
  return date.toDateString() === new Date().toDateString()
}

/**
 * Fetches orders for a specific date from the API.
 */
async function fetchOrdersForDate(date: Date): Promise<Order[]> {
  const dateString = formatDateString(date)
  const response = await fetch(`/api/orders?date=${dateString}`)

  if (!response.ok) {
    throw new Error(`Failed to fetch orders for date: ${dateString}`)
  }

  const data = await response.json()
  return data.orders || []
}

/**
 * Creates the query function for fetching orders.
 */
function createOrdersQueryFn(date: Date) {
  return (): Promise<Order[]> => fetchOrdersForDate(date)
}

/**
 * Creates mutation functions for order operations.
 * These functions invalidate the orders cache after mutations.
 */
function useOrderMutations(queryClient: ReturnType<typeof useQueryClient>) {
  const invalidateOrders = useCallback(() => {
    queryClient.invalidateQueries({
      queryKey: [QUERY_KEY_PREFIX],
    })
  }, [queryClient])

  const acceptOrder = useCallback(
    async (orderId: string, deliveryDuration: number) => {
      try {
        const response = await fetch('/api/orders/accept', {
          method: 'PATCH',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            orderId,
            deliveryDuration,
          }),
        })

        if (!response.ok) {
          throw new Error('Failed to accept order')
        }

        invalidateOrders()
        return true
      } catch (error) {
        console.error('Failed to accept order:', error)
        throw error
      }
    },
    [invalidateOrders],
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
            orderId,
            orderStatus: newStatus,
          }),
        })

        const responseData = await response.json()

        if (!response.ok) {
          throw new Error(`Failed to update order status: ${responseData.error || 'Unknown error'}`)
        }

        invalidateOrders()
        return true
      } catch (error) {
        console.error('Failed to update order status:', error)
        throw error
      }
    },
    [invalidateOrders],
  )

  return { acceptOrder, updateOrderStatus }
}

/**
 * Single source of truth for today's orders.
 * This hook is used by GlobalOrderMonitor and KanBan (when viewing today)
 * to ensure no duplicate fetching and shared state.
 */
export function useTodayOrders() {
  const queryClient = useQueryClient()
  const today = useMemo(() => new Date(), [])
  const dateString = useMemo(() => formatDateString(today), [today])
  const mutations = useOrderMutations(queryClient)

  const query = useQuery({
    queryKey: [QUERY_KEY_PREFIX, dateString],
    queryFn: createOrdersQueryFn(today),
    enabled: true,
    refetchInterval: REFETCH_INTERVAL_MS,
    refetchIntervalInBackground: true,
    staleTime: 0,
  })

  return {
    ...query,
    ...mutations,
  }
}

/**
 * Hook to fetch orders for a specific date.
 * For today's date, prefer using useTodayOrders() to share cache with GlobalOrderMonitor.
 */
export function useOrders({ date, enabled = true, live }: UseOrdersParams) {
  const queryClient = useQueryClient()
  const dateString = useMemo(() => formatDateString(date), [date])
  const isToday = useMemo(() => isDateToday(date), [date])
  const shouldLive = live ?? isToday
  const mutations = useOrderMutations(queryClient)

  const query = useQuery({
    queryKey: [QUERY_KEY_PREFIX, dateString],
    queryFn: createOrdersQueryFn(date),
    enabled,
    refetchInterval: shouldLive ? REFETCH_INTERVAL_MS : false,
    refetchIntervalInBackground: shouldLive,
    staleTime: 0,
  })

  return {
    ...query,
    ...mutations,
  }
}
