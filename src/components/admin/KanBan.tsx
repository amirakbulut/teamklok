'use client'

import { DatePicker } from '@/components/date-picker'
import { OrderSummaryList } from '@/components/Menu/OrderSummaryList'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Drawer, DrawerContent, DrawerHeader, DrawerTitle } from '@/components/ui/drawer'
import {
  Kanban,
  KanbanBoard,
  KanbanColumn,
  KanbanColumnContent,
  KanbanItem,
  KanbanItemHandle,
  KanbanOverlay,
} from '@/components/ui/kanban'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { isDateToday, useOrders, useTodayOrders } from '@/hooks/useOrders'
import type { Order } from '@/payload-types'
import { QueryProvider } from '@/providers/QueryProvider'
import { cn, formatToEuro, summarizeOrderItems } from '@/utilities'
import { DragEndEvent } from '@dnd-kit/core'
import { Gutter } from '@payloadcms/ui'
import { useQueryClient } from '@tanstack/react-query'
import {
  Ban,
  ChevronLeft,
  ChevronRight,
  Clock,
  CreditCard,

  MapPin,
  Minus,
  Phone,
  Plus,
  Receipt,
  Search,
  User
} from 'lucide-react'
import * as React from 'react'
import { OrderSearchCommand } from './OrderSearchCommand'
import { PrintReceiptButton } from './PrintReceiptButton'

// Client-only component to avoid SSR hydration issues with drag-and-drop
const ClientOnlyKanban = React.lazy(() => Promise.resolve({ default: KanbanComponent }))

interface KanBanProps {
  initialOrders?: Order[]
}

const COLUMN_TITLES: Record<Order['orderStatus'], string> = {
  open: 'Open',
  kitchen: 'Keuken',
  completed: 'Afgerond',
  cancelled: 'Geannuleerd',
}

interface OrderDetailsDialogProps {
  order: Order | null
  isOpen: boolean
  onClose: () => void
  onUpdateOrder?: (orderId: string, updates: Partial<Order>, closeAfter?: boolean) => void
  resolveStatus?: (order: Order, newStatus: Order['orderStatus']) => Order['orderStatus']
}

function OrderDetailsDialog({ order, isOpen, onClose, onUpdateOrder, resolveStatus }: OrderDetailsDialogProps) {
  // Local duration for instant UI — synced from order, debounced to API
  const [localDuration, setLocalDuration] = React.useState<number | null>(null)
  const debounceRef = React.useRef<ReturnType<typeof setTimeout> | null>(null)

  // Sync local duration when order changes externally (e.g. from polling)
  React.useEffect(() => {
    if (order?.deliveryDuration !== undefined) {
      setLocalDuration(order.deliveryDuration ?? null)
    }
  }, [order?.deliveryDuration])

  // Cleanup debounce on unmount
  React.useEffect(() => {
    return () => {
      if (debounceRef.current) clearTimeout(debounceRef.current)
    }
  }, [])

  if (!order) return null

  // Determine if the order is still active (editable time controls make sense)
  const isFinished = order.orderStatus === 'completed' || order.orderStatus === 'cancelled'
  const orderDay = new Date(order.orderDate)
  const today = new Date()
  const isToday =
    orderDay.getFullYear() === today.getFullYear() &&
    orderDay.getMonth() === today.getMonth() &&
    orderDay.getDate() === today.getDate()
  const isActiveOrder = !isFinished && isToday

  const TIME_STEP = 5 // minutes per click
  const DEBOUNCE_MS = 800

  const handleAdjustTime = (delta: number) => {
    if (!isActiveOrder) return // Guard against adjusting time on inactive orders

    const currentDuration = localDuration ?? order.deliveryDuration ?? 0
    const newDuration = Math.max(0, currentDuration + delta)

    // Update local state immediately for instant feedback
    setLocalDuration(newDuration)

    // Debounce the API call
    if (debounceRef.current) clearTimeout(debounceRef.current)
    debounceRef.current = setTimeout(() => {
      if (onUpdateOrder && order.orderId) {
        onUpdateOrder(order.orderId, { deliveryDuration: newDuration })
      }
    }, DEBOUNCE_MS)
  }

  const effectiveDuration = localDuration ?? order.deliveryDuration ?? null

  const getDeliveryTime = () => {
    if (!effectiveDuration || !order.acceptedAt) return null
    return new Date(new Date(order.acceptedAt).getTime() + effectiveDuration * 60 * 1000)
  }

  const getFormattedDeliveryTime = () => {
    const deliveryDate = getDeliveryTime()
    if (!deliveryDate) return 'Z.S.M.'
    return deliveryDate.toLocaleString('nl-NL', { hour: '2-digit', minute: '2-digit' })
  }

  // Only compute remaining minutes for active orders — makes no sense for past/finished ones
  const getRemainingMinutes = () => {
    if (!isActiveOrder) return null
    const deliveryDate = getDeliveryTime()
    if (!deliveryDate) return null
    return Math.round((deliveryDate.getTime() - Date.now()) / 60000)
  }

  const handleCancelOrder = () => {
    const result = confirm(
      'Weet je zeker dat je deze order wilt annuleren? Indien er een betaling is gedaan, dan wordt deze terugbetaald.',
    )

    if (result) {
      if (onUpdateOrder && order.orderId) {
        onUpdateOrder(order.orderId, { orderStatus: 'cancelled' }, true)
      }
    }
  }

  return (
    <Drawer open={isOpen} onOpenChange={onClose} direction="right">
      <DrawerContent className="h-full w-[900px] ml-auto border-border shadow-2xl data-[vaul-drawer-direction=right]:sm:max-w-lg flex flex-col">
        {/* Header */}
        <DrawerHeader className="px-6 py-5 border-b border-border shrink-0">
          <DrawerTitle>
            <div className="flex items-center justify-between">
              <p className="text-xl font-bold tracking-tight">Order #{order.orderId}</p>
            </div>
          </DrawerTitle>
        </DrawerHeader>

        {/* Scrollable content */}
        <div className="flex-1 overflow-y-auto">
          <div className="p-6 space-y-6">
            {/* Delivery time with inline controls */}
            <div className="text-center space-y-2">
              <span className="text-sm text-muted-foreground">
                {isActiveOrder ? 'Bezorgingstijd' : 'Bezorgingstijd (gepland)'}
              </span>
              <div className="flex items-center justify-center gap-3">
                {isActiveOrder && (
                  <Button
                    variant="outline"
                    size="icon"
                    className="h-10 w-10 rounded-full"
                    onClick={() => handleAdjustTime(-TIME_STEP)}
                    disabled={!effectiveDuration || effectiveDuration <= 0}
                  >
                    <Minus className="h-4 w-4" />
                  </Button>
                )}
                <span className="text-5xl font-bold tracking-tight tabular-nums min-w-[140px]">
                  {getFormattedDeliveryTime()}
                </span>
                {isActiveOrder && (
                  <Button
                    variant="outline"
                    size="icon"
                    className="h-10 w-10 rounded-full"
                    onClick={() => handleAdjustTime(TIME_STEP)}
                  >
                    <Plus className="h-4 w-4" />
                  </Button>
                )}
              </div>
              {getRemainingMinutes() !== null && (
                <span className={cn(
                  'text-sm font-medium',
                  getRemainingMinutes()! <= 0
                    ? 'text-destructive'
                    : getRemainingMinutes()! <= 10
                      ? 'text-orange-500'
                      : 'text-muted-foreground'
                )}>
                  {getRemainingMinutes()! <= 0
                    ? `${Math.abs(getRemainingMinutes()!)} min te laat`
                    : `nog ${getRemainingMinutes()} min`}
                </span>
              )}
            </div>

            {/* Status */}
            <Select
              value={order.orderStatus || 'open'}
              onValueChange={(newStatus: Order['orderStatus']) => {
                if (!onUpdateOrder || !order.orderId) return
                const effectiveStatus = resolveStatus ? resolveStatus(order, newStatus) : newStatus
                onUpdateOrder(order.orderId, { orderStatus: effectiveStatus })
              }}
            >
              <SelectTrigger className="w-full">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="open">Open</SelectItem>
                <SelectItem value="kitchen">Keuken</SelectItem>
                <SelectItem value="completed">Afgerond</SelectItem>
                <SelectItem value="cancelled">Geannuleerd</SelectItem>
              </SelectContent>
            </Select>

            {/* Customer & delivery info — flat list, no boxes */}
            <div className="space-y-3">
              <div className="flex items-center gap-3">
                <User className="h-4 w-4 text-muted-foreground shrink-0" />
                <span className="text-base font-medium">{order.customerName || 'Onbekende klant'}</span>
              </div>
              {order.customerPhone && (
                <div className="flex items-center gap-3">
                  <Phone className="h-4 w-4 text-muted-foreground shrink-0" />
                  <span className="text-base">{order.customerPhone}</span>
                </div>
              )}
              <div className="flex items-center gap-3">
                <MapPin className="h-4 w-4 text-muted-foreground shrink-0" />
                <span className="text-base">
                  {order.deliveryMethod === 'delivery' ? (
                    order.deliveryAddress || 'Bezorging'
                  ) : (
                    'Afhalen'
                  )}
                </span>
              </div>
              <div className="flex items-center gap-3">
                <CreditCard className="h-4 w-4 text-muted-foreground shrink-0" />
                <span className="text-base">
                  {order.paymentMethod === 'online'
                    ? 'Online'
                    : order.paymentMethod === 'cash'
                      ? 'Contant'
                      : 'Contant + PIN'}
                  {' · '}
                  <span className={cn(
                    'font-medium',
                    order.paymentStatus === 'paid'
                      ? 'text-green-600 dark:text-green-400'
                      : order.paymentStatus === 'processing'
                        ? 'text-muted-foreground'
                        : 'text-destructive'
                  )}>
                    {order.paymentStatus === 'paid'
                      ? 'Betaald'
                      : order.paymentStatus === 'processing'
                        ? 'Bezig'
                        : 'Niet betaald'}
                  </span>
                </span>
              </div>
              {order.paymentMethod === 'cash' && ((order as any).cashChangeInfo as string | undefined)?.trim() && (
                <div className="flex items-center gap-3">
                  <Receipt className="h-4 w-4 text-muted-foreground shrink-0" />
                  <span className="text-base">
                    Klant betaalt met: {((order as any).cashChangeInfo as string).trim()}
                  </span>
                </div>
              )}
            </div>

            {/* Divider */}
            <div className="border-t border-border" />

            {/* Items */}
            <div>
              <OrderSummaryList items={summarizeOrderItems(order.orderItems || [])} />
            </div>

            {/* Total */}
            <div className="space-y-2 pt-2">
              <div className="flex justify-between text-sm text-muted-foreground">
                <span>Subtotaal</span>
                <span className="tabular-nums">{formatToEuro(order.orderTotal - (order.deliveryCosts || 0))}</span>
              </div>
              {order.deliveryMethod === 'delivery' && order.deliveryCosts ? (
                <div className="flex justify-between text-sm text-muted-foreground">
                  <span>Bezorgkosten</span>
                  <span className="tabular-nums">{formatToEuro(order.deliveryCosts)}</span>
                </div>
              ) : null}
              <div className="flex justify-between items-center pt-2 border-t border-border">
                <span className="text-base font-semibold">Totaal</span>
                <span className="text-xl font-bold tabular-nums">{formatToEuro(order.orderTotal)}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Sticky footer actions */}
        <div className="shrink-0 border-t border-border px-6 py-4">
          <div className="grid grid-cols-2 gap-2">
            <PrintReceiptButton
              order={order}
              variant="outline"
              className="gap-2"
            >
              <Receipt className="h-4 w-4" />
              <span className="text-sm">Print bon</span>
            </PrintReceiptButton>
            <Button
              variant="outline"
              className="gap-2 text-destructive hover:bg-destructive/10 hover:text-destructive"
              onClick={handleCancelOrder}
              disabled={isFinished}
            >
              <Ban className="h-4 w-4" />
              <span className="text-sm">Annuleer</span>
            </Button>
          </div>
        </div>
      </DrawerContent>
    </Drawer>
  )
}

interface OrderCardProps
  extends Omit<React.ComponentProps<typeof KanbanItem>, 'value' | 'children'> {
  order: Order
  asHandle?: boolean
  onOrderClick?: (order: Order) => void
}

function OrderCard({ order, asHandle, onOrderClick, ...props }: OrderCardProps) {
  function determineStatusColor() {
    // Cancelled always gets its own color — check first
    if (order.orderStatus === 'cancelled') {
      return 'bg-order-status-cancelled'
    }

    // Completed orders are always "done"
    if (order.orderStatus === 'completed') {
      return 'bg-order-status-completed'
    }

    const duration = order.deliveryDuration
    if (!duration) return 'bg-order-status-open' // Not yet accepted

    // Always use acceptedAt since it's guaranteed to exist when deliveryDuration is set
    const startDate = new Date(order.acceptedAt!)
    const deliveryDate = new Date(startDate.getTime() + duration * 60 * 1000)

    const currentDate = new Date()
    const orderDate = new Date(order.orderDate)

    // Compare full dates (year+month+day), not just day-of-month
    const isOldOrder =
      orderDate.getFullYear() < currentDate.getFullYear() ||
      orderDate.getMonth() < currentDate.getMonth() ||
      (orderDate.getMonth() === currentDate.getMonth() &&
        orderDate.getDate() < currentDate.getDate())

    if (isOldOrder) {
      return 'bg-order-status-completed'
    }

    // Time-sensitive checks only for today's active orders
    const msRemaining = deliveryDate.getTime() - currentDate.getTime()

    if (msRemaining < 0) {
      return 'bg-order-status-late'
    }

    if (msRemaining <= 15 * 60 * 1000) {
      return 'bg-order-status-hurry'
    }

    return 'bg-order-status-open'
  }

  const formatTime = (dateString: string) => {
    return new Date(dateString).toLocaleTimeString('nl-NL', {
      hour: '2-digit',
      minute: '2-digit',
    })
  }

  const getTotalItems = (order: Order) => {
    if (!order.orderItems || !Array.isArray(order.orderItems)) return 0
    return order.orderItems.reduce((total, item) => {
      // Each item in the array represents one unit, but check for quantity field
      const quantity = (item as any).quantity
      return total + (typeof quantity === 'number' ? quantity : 1)
    }, 0)
  }

  const handleCardClick = (e: React.MouseEvent) => {
    e.stopPropagation()
    if (onOrderClick) {
      onOrderClick(order)
    }
  }

  const cardContent = (
    <div
      className="bg-background rounded-xl border border-border shadow-sm hover:shadow-md transition-all duration-200 overflow-hidden cursor-pointer"
      onClick={handleCardClick}
    >
      {/* Header strip */}
      <div
        className={cn(
          'px-4 py-3 flex items-center justify-between',
          determineStatusColor(),
        )}
      >
        <span className="text-lg font-bold text-foreground tabular-nums">
          {formatTime(order.orderDate)}
        </span>
        <span className="text-sm font-semibold text-foreground/80 bg-background/80 backdrop-blur-sm px-2.5 py-0.5 rounded-full">
          {order.orderId}
        </span>
      </div>

      {/* Content */}
      <div className="px-4 py-3.5 space-y-3">
        {/* Customer */}
        <div className="flex items-center gap-2.5">
          <User className="h-4 w-4 text-muted-foreground shrink-0" />
          <span className="text-base font-medium text-foreground truncate">
            {order.customerName || 'Onbekende klant'}
          </span>
        </div>

        {/* Delivery + Payment row */}
        <div className="flex items-center gap-4 text-base text-muted-foreground">
          <span className="inline-flex items-center gap-1.5">
            <MapPin className="h-4 w-4 shrink-0" />
            {order.deliveryMethod === 'delivery' ? 'Bezorging' : 'Afhalen'}
          </span>
          <span className="inline-flex items-center gap-1.5">
            <CreditCard className="h-4 w-4 shrink-0" />
            {order.paymentMethod === 'online'
              ? 'Online'
              : order.paymentMethod === 'cash'
                ? 'Contant'
                : 'PIN'}
          </span>
        </div>

        {/* Footer */}
        <div className="flex justify-between items-center pt-3 border-t border-border">
          <div className="flex items-center gap-2">
            <span className="text-base text-muted-foreground">{getTotalItems(order)} items</span>
            {order.paymentStatus !== 'paid' && (
              <span className="text-sm font-semibold px-2 py-0.5 rounded-md bg-custom-wish-bg border border-custom-wish-border text-destructive">
                Niet betaald
              </span>
            )}
          </div>
          <span className="text-lg font-bold text-foreground tabular-nums">
            {formatToEuro(order.orderTotal)}
          </span>
        </div>
      </div>
    </div>
  )

  return (
    <KanbanItem value={order.id.toString()} {...props}>
      {asHandle ? <KanbanItemHandle>{cardContent}</KanbanItemHandle> : cardContent}
    </KanbanItem>
  )
}

interface OrderColumnProps extends Omit<React.ComponentProps<typeof KanbanColumn>, 'children'> {
  orders: Order[]
  isOverlay?: boolean
  onOrderClick?: (order: Order) => void
}

function OrderColumn({ value, orders, isOverlay, onOrderClick, ...props }: OrderColumnProps) {
  // Ensure orders is always an array
  const safeOrders = orders || []

  return (
    <KanbanColumn
      value={value}
      {...props}
      className="bg-muted/30 border border-border rounded-xl p-4"
    >
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2.5">
          <span className="text-base font-semibold uppercase tracking-wider" style={{ color: 'var(--theme-text)' }}>
            {COLUMN_TITLES[value as Order['orderStatus']]}
          </span>
          <Badge variant="secondary" className="text-sm tabular-nums rounded-full px-2.5">
            {safeOrders.length}
          </Badge>
        </div>
      </div>
      <KanbanColumnContent value={value} className="space-y-3">
        {safeOrders.length > 0 ? (
          safeOrders.map((order) => (
            <OrderCard
              key={order.id}
              order={order}
              asHandle={!isOverlay}
              onOrderClick={onOrderClick}
            />
          ))
        ) : (
          <div className="flex flex-col items-center justify-center py-12 text-center">
            <div className="w-10 h-10 bg-muted rounded-full flex items-center justify-center mb-3">
              <Clock className="h-5 w-5 text-muted-foreground" />
            </div>
            <p className="text-base font-medium text-muted-foreground">Geen orders</p>
          </div>
        )}
      </KanbanColumnContent>
    </KanbanColumn>
  )
}

function KanbanComponent({ initialOrders = [] }: KanBanProps) {
  // Dialog state
  const [selectedOrder, setSelectedOrder] = React.useState<Order | null>(null)
  const [isDialogOpen, setIsDialogOpen] = React.useState(false)

  // Search state
  const [isSearchOpen, setIsSearchOpen] = React.useState(false)

  // Keyboard shortcut: Ctrl+K / Cmd+K to open search
  React.useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault()
        setIsSearchOpen((prev) => !prev)
      }
    }
    document.addEventListener('keydown', handleKeyDown)
    return () => document.removeEventListener('keydown', handleKeyDown)
  }, [])

  // Date state
  const [selectedDate, setSelectedDate] = React.useState<Date>(() => {
    return new Date() // Default to today
  })

  // Check if viewing today's orders
  const isViewingToday = React.useMemo(
    () => isDateToday(selectedDate),
    [selectedDate],
  )

  // Use single source of truth for today's orders, or useOrders for historical dates
  // When viewing today, use useTodayOrders (shared with GlobalOrderMonitor)
  // When viewing historical dates, use useOrders with a different query key
  const todayOrdersQuery = useTodayOrders()
  
  // Use a dummy date when viewing today to ensure different query key
  // This prevents React Query from creating duplicate refetch intervals
  const queryDate = React.useMemo(
    () => (isViewingToday ? new Date('2000-01-01') : selectedDate),
    [isViewingToday, selectedDate],
  )
  
  const historicalOrdersQuery = useOrders({
    date: queryDate,
    enabled: !isViewingToday, // Only fetch when NOT viewing today
    live: false, // Historical dates don't need live polling
  })

  // Use the appropriate query based on whether we're viewing today
  const {
    data: serverOrders = initialOrders,
    isLoading,
    updateOrderStatus,
  } = isViewingToday ? todayOrdersQuery : historicalOrdersQuery

  // Local state for immediate drag feedback
  const [orders, setOrders] = React.useState<Order[]>(serverOrders)

  const queryClient = useQueryClient()

  // Create columns from orders - memoized to prevent infinite loops
  const columns = React.useMemo(() => {
    const groupedOrders: Record<string, Order[]> = {
      open: [],
      kitchen: [],
      completed: [],
      cancelled: [],
    }

    orders.forEach((order) => {
      const status = order.orderStatus || 'open'
      groupedOrders[status] = groupedOrders[status] || []
      groupedOrders[status].push(order)
    })

    return groupedOrders
  }, [orders])

  // Update local state when server data changes - use a ref to prevent infinite loops
  const prevOrdersRef = React.useRef<Order[]>(serverOrders)
  React.useEffect(() => {
    // Deep comparison to check if orders actually changed
    const hasChanged =
      serverOrders.length !== prevOrdersRef.current.length ||
      serverOrders.some((order, index) => {
        const prevOrder = prevOrdersRef.current[index]
        return (
          !prevOrder || order.id !== prevOrder.id || order.orderStatus !== prevOrder.orderStatus
        )
      })

    if (hasChanged) {
      setOrders(serverOrders)
      prevOrdersRef.current = serverOrders
    }
  }, [serverOrders])

  // Resolve the effective status for an order — prevents setting old orders to active statuses
  const resolveStatus = React.useCallback(
    (order: Order, newStatus: Order['orderStatus']): Order['orderStatus'] => {
      if (isViewingToday) return newStatus

      // Old order: only allow completed or cancelled
      if (newStatus !== 'completed' && newStatus !== 'cancelled') {
        alert('Dit is een oude bestelling. De status wordt automatisch op "Afgerond" gezet.')
        return 'completed'
      }
      return newStatus
    },
    [isViewingToday],
  )

  // Handle order click
  const handleOrderClick = React.useCallback((order: Order) => {
    setSelectedOrder(order)
    setIsDialogOpen(true)
  }, [])

  // Handle dialog close
  const handleDialogClose = React.useCallback(() => {
    setIsDialogOpen(false)
    // Delay clearing selectedOrder to allow animation to complete
    setTimeout(() => {
      setSelectedOrder(null)
    }, 300) // Match animation duration
  }, [])

  // Handle drag operations with immediate visual feedback
  const handleValueChange = React.useCallback((newColumns: Record<string, Order[]>) => {
    // Update local state immediately for smooth drag experience
    // This provides visual feedback while dragging
    setOrders((prevOrders) => {
      const updatedOrders = [...prevOrders]

      // Update order statuses locally for immediate visual feedback
      Object.entries(newColumns).forEach(([status, orders]) => {
        orders.forEach((draggedOrder) => {
          const orderIndex = updatedOrders.findIndex((o) => o.id === draggedOrder.id)
          if (orderIndex !== -1) {
            updatedOrders[orderIndex] = {
              ...updatedOrders[orderIndex],
              orderStatus: status as Order['orderStatus'],
            }
          }
        })
      })

      return updatedOrders
    })
  }, [])

  // Handle drag end - update database when drag is complete
  const handleDragEnd = React.useCallback(
    (event: DragEndEvent) => {
      const { active, over } = event

      if (!over) {
        return
      }

      // Find the order that was moved
      const orderId = active.id
      const order = orders.find((o) => o.id.toString() === orderId)

      if (!order) {
        console.log('Order not found for ID:', orderId)
        return
      }

      // Find target container from over element
      let overContainer: string

      // Check if over.id is a column ID (valid status)
      const validStatuses: Order['orderStatus'][] = ['open', 'kitchen', 'completed', 'cancelled']
      if (validStatuses.includes(over.id.toString() as Order['orderStatus'])) {
        overContainer = over.id.toString()
      } else {
        // If over.id is an order ID, find which column it belongs to
        overContainer =
          Object.keys(columns).find((status) =>
            columns[status].some((o) => o.id.toString() === over.id.toString()),
          ) || 'open' // Default fallback
      }

      const effectiveStatus = resolveStatus(order, overContainer as Order['orderStatus'])

      // If the resolved status differs from the drop target, fix local state
      if (effectiveStatus !== overContainer) {
        setOrders((prev) =>
          prev.map((o) =>
            o.id === order.id ? { ...o, orderStatus: effectiveStatus } : o,
          ),
        )
      }

      updateOrderStatus(order.orderId, effectiveStatus).catch((error) => {
        console.error('Failed to update order status:', error)
        // TanStack Query will handle error states automatically
      })
    },
    [orders, columns, resolveStatus],
  )

  const getItemValue = React.useCallback((item: Order) => item.id.toString(), [])

  // Handle date change
  const handleDateChange = React.useCallback((newDate: Date | undefined) => {
    if (newDate) {
      setSelectedDate(newDate)
    }
  }, [])

  const handleUpdateOrder = async (orderId: string, updates: Partial<Order>, closeAfter = false) => {
    try {
      // Optimistically update the selected order for instant UI feedback
      if (selectedOrder?.orderId === orderId) {
        setSelectedOrder({ ...selectedOrder, ...updates })
      }

      // Update the database using the general update endpoint
      const response = await fetch('/api/orders/update', {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          orderId: orderId,
          updates: updates,
        }),
      })

      if (!response.ok) {
        throw new Error('Failed to update order in database')
      }

      // Invalidate and refetch orders using TanStack Query
      queryClient.invalidateQueries({
        queryKey: ['orders', selectedDate.toISOString().split('T')[0]],
      })

      if (closeAfter) {
        handleDialogClose()
      }
    } catch (error) {
      console.error('Failed to update order:', error)
    }
  }

  return (
    <Gutter>
      <QueryProvider>
        <div className="w-full">
          {/* Page Header */}
          <div className="mb-8">
            <div className="flex items-center gap-3 mb-1">
              <h1 className="text-2xl font-bold tracking-tight" style={{ color: 'var(--theme-text)' }}>
                Bestellingen
              </h1>
              {isLoading && (
                <div className="w-4 h-4 border-2 border-primary border-t-transparent rounded-full animate-spin" />
              )}
            </div>
            <p className="text-base mb-5" style={{ color: 'var(--theme-text-50)' }}>
              Beheer en volg alle bestellingen op één plek.
            </p>

            {/* Controls row */}
            <div className="flex flex-col sm:flex-row sm:items-center gap-3">
              <div className="flex items-center gap-2">
                <Button
                  variant="outline"
                  size="icon"
                  className="h-12 w-12"
                  onClick={() => {
                    const prev = new Date(selectedDate)
                    prev.setDate(prev.getDate() - 1)
                    handleDateChange(prev)
                  }}
                >
                  <ChevronLeft className="h-4 w-4" />
                </Button>
                <DatePicker date={selectedDate} setDate={handleDateChange} />
                <Button
                  variant="outline"
                  size="icon"
                  className="h-12 w-12"
                  onClick={() => {
                    const next = new Date(selectedDate)
                    next.setDate(next.getDate() + 1)
                    handleDateChange(next)
                  }}
                >
                  <ChevronRight className="h-4 w-4" />
                </Button>
              </div>

              <Button
                variant="outline"
                size="sm"
                className="gap-2 h-12 px-4"
                onClick={() => setIsSearchOpen(true)}
              >
                <Search className="h-4 w-4 ml-2" />
                <span className="hidden sm:inline mr-2">Bestelling zoeken</span>
              </Button>
            </div>
          </div>

          <div>
            <Kanban
              value={columns}
              onValueChange={handleValueChange}
              onDragEnd={handleDragEnd}
              getItemValue={getItemValue}
            >
              <KanbanBoard className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 min-h-[500px] w-full">
                {Object.entries(columns).map(([columnValue, orders]) => (
                  <OrderColumn
                    key={columnValue}
                    value={columnValue}
                    orders={orders}
                    onOrderClick={handleOrderClick}
                  />
                ))}
              </KanbanBoard>
              <KanbanOverlay>
                {({ value, variant }) => {
                  if (variant === 'column') {
                    const orders = columns[value] ?? []
                    return <OrderColumn value={String(value)} orders={orders} isOverlay />
                  }

                  const order = Object.values(columns)
                    .flat()
                    .find((order) => order.id === value)

                  if (!order) return null

                  return <OrderCard order={order} />
                }}
              </KanbanOverlay>
            </Kanban>
          </div>
        </div>

        {/* Order Details Dialog */}
        <OrderDetailsDialog
          order={selectedOrder}
          isOpen={isDialogOpen}
          onClose={handleDialogClose}
          onUpdateOrder={handleUpdateOrder}
          resolveStatus={resolveStatus}
        />

        {/* Order Search Command */}
        <OrderSearchCommand
          open={isSearchOpen}
          onOpenChange={setIsSearchOpen}
          onSelectOrder={(order) => {
            setSelectedOrder(order)
            setIsDialogOpen(true)
          }}
        />
      </QueryProvider>
    </Gutter>
  )
}

// Export with Suspense wrapper to avoid SSR hydration issues
export default function Component(props: KanBanProps) {
  return (
    <React.Suspense
      fallback={<div className="flex items-center justify-center h-64">Loading Kanban...</div>}
    >
      <QueryProvider>
        <ClientOnlyKanban {...props} />
      </QueryProvider>
    </React.Suspense>
  )
}
