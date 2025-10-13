'use client'

import { useOrders } from '@/hooks/useOrders'
import type { Order } from '@/payload-types'
import * as React from 'react'
import { NewOrderDialog } from './NewOrderDialog'

export function GlobalOrderMonitor() {
  // Always fetch today's orders
  const today = new Date()
  const { data: globalOrders = [], acceptOrder } = useOrders({
    date: today,
    enabled: true,
  })

  // New order dialog state
  const [newOrder, setNewOrder] = React.useState<Order | null>(null)
  const [isNewOrderDialogOpen, setIsNewOrderDialogOpen] = React.useState(false)
  const previousOrderIdsRef = React.useRef<Set<string>>(new Set())

  // Sound notification state
  const soundIntervalRef = React.useRef<NodeJS.Timeout | null>(null)
  const audioRef = React.useRef<HTMLAudioElement | null>(null)

  // Detect new orders and show dialog
  React.useEffect(() => {
    if (globalOrders.length > 0) {
      const currentOrderIds = new Set(globalOrders.map((order) => order.orderId))

      // Find new orders (deliveryDuration is null and not in previous set)
      const newOrders = globalOrders.filter(
        (order) =>
          order.deliveryDuration === null &&
          !previousOrderIdsRef.current.has(order.orderId) &&
          order.orderStatus === 'open',
      )

      if (newOrders.length > 0 && !isNewOrderDialogOpen) {
        // Show dialog for the first new order
        setNewOrder(newOrders[0])
        setIsNewOrderDialogOpen(true)
      }

      // Update previous order IDs ref
      previousOrderIdsRef.current = currentOrderIds
    }
  }, [globalOrders, isNewOrderDialogOpen])

  // Sound notification effect
  React.useEffect(() => {
    // Initialize audio element
    if (!audioRef.current) {
      audioRef.current = new Audio('/audio/order-notification.mp3')
      audioRef.current.preload = 'auto'
    }

    // Check if there are any pending orders (unaccepted orders)
    const hasPendingOrders = globalOrders.some(
      (order) => order.deliveryDuration === null && order.orderStatus === 'open',
    )

    if (hasPendingOrders) {
      // Start playing sound every 5 seconds
      const playSound = () => {
        if (audioRef.current) {
          audioRef.current.play().catch((error) => {
            console.warn('Could not play notification sound:', error)
          })
        }
      }

      // Play immediately
      playSound()

      // Set up interval to play every 5 seconds
      soundIntervalRef.current = setInterval(playSound, 10000)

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

  return (
    <NewOrderDialog
      order={newOrder}
      isOpen={isNewOrderDialogOpen}
      onClose={() => {
        setIsNewOrderDialogOpen(false)
        setNewOrder(null)
      }}
      onAccept={handleAcceptOrder}
    />
  )
}
