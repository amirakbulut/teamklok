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
