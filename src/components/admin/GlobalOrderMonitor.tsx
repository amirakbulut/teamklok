'use client'

import { useTodayOrders } from '@/hooks/useOrders'
import type { Order } from '@/payload-types'
import * as React from 'react'
import { NewOrderDialog } from './NewOrderDialog'

// Constants
const SOUND_INTERVAL_MS = 10000 // 10 seconds
const NOTIFICATION_SOUND_PATH = '/audio/order-notification.mp3'

/**
 * Checks if an order is a new pending order (not yet accepted).
 */
function isNewPendingOrder(order: Order, previousOrderIds: Set<string>): boolean {
  return (
    order.deliveryDuration === null &&
    !previousOrderIds.has(order.orderId) &&
    order.orderStatus === 'open'
  )
}

/**
 * Checks if an order is a pending order (not yet accepted).
 */
function isPendingOrder(order: Order): boolean {
  return order.deliveryDuration === null && order.orderStatus === 'open'
}

export function GlobalOrderMonitor() {
  // Use the single source of truth for today's orders
  const { data: globalOrders = [], acceptOrder, updateOrderStatus } = useTodayOrders()

  // New order dialog state
  const [newOrder, setNewOrder] = React.useState<Order | null>(null)
  const [isNewOrderDialogOpen, setIsNewOrderDialogOpen] = React.useState(false)
  const previousOrderIdsRef = React.useRef<Set<string>>(new Set())

  // Sound notification state
  const soundIntervalRef = React.useRef<NodeJS.Timeout | null>(null)
  const audioRef = React.useRef<HTMLAudioElement | null>(null)

  // Detect new orders and show dialog
  React.useEffect(() => {
    if (globalOrders.length === 0) return

    const currentOrderIds = new Set(globalOrders.map((order) => order.orderId))
    const newOrders = globalOrders.filter((order) =>
      isNewPendingOrder(order, previousOrderIdsRef.current),
    )

    if (newOrders.length > 0 && !isNewOrderDialogOpen) {
      // Show dialog for the first new order
      setNewOrder(newOrders[0])
      setIsNewOrderDialogOpen(true)
    }

    // Update previous order IDs ref
    previousOrderIdsRef.current = currentOrderIds
  }, [globalOrders, isNewOrderDialogOpen])

  // Sound notification effect
  React.useEffect(() => {
    // Initialize audio element
    if (!audioRef.current) {
      audioRef.current = new Audio(NOTIFICATION_SOUND_PATH)
      audioRef.current.preload = 'auto'
    }

    const hasPendingOrders = globalOrders.some(isPendingOrder)

    const playSound = () => {
      audioRef.current?.play().catch((error) => {
        console.warn('Could not play notification sound:', error)
      })
    }

    if (hasPendingOrders) {
      // Play immediately and set up interval
      playSound()
      soundIntervalRef.current = setInterval(playSound, SOUND_INTERVAL_MS)

      return () => {
        if (soundIntervalRef.current) {
          clearInterval(soundIntervalRef.current)
          soundIntervalRef.current = null
        }
      }
    } else {
      // Stop sound if no pending orders
      if (soundIntervalRef.current) {
        clearInterval(soundIntervalRef.current)
        soundIntervalRef.current = null
      }
    }
  }, [globalOrders])

  // Cleanup on unmount
  React.useEffect(() => {
    return () => {
      if (soundIntervalRef.current) {
        clearInterval(soundIntervalRef.current)
      }
    }
  }, [])

  const handleAcceptOrder = React.useCallback(
    async (orderId: string, deliveryDuration: number) => {
      try {
        await acceptOrder(orderId, deliveryDuration)
        // Close new order dialog
        setIsNewOrderDialogOpen(false)
        setNewOrder(null)
      } catch (error) {
        console.error('Failed to accept order:', error)
      }
    },
    [acceptOrder],
  )

  const handleRejectOrder = React.useCallback(
    async (orderId: string) => {
      try {
        await updateOrderStatus(orderId, 'cancelled')
        setIsNewOrderDialogOpen(false)
        setNewOrder(null)
      } catch (error) {
        console.error('Failed to reject order:', error)
      }
    },
    [updateOrderStatus],
  )

  return (
    <NewOrderDialog
      order={newOrder}
      isOpen={isNewOrderDialogOpen}
      onClose={() => {
        setIsNewOrderDialogOpen(false)
        setNewOrder(null)
      }}
      onAccept={handleAcceptOrder}
      onReject={handleRejectOrder}
    />
  )
}
