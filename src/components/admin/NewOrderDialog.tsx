'use client'

import { OrderSummaryList } from '@/components/Menu/OrderSummaryList'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import type { Order } from '@/payload-types'
import { cn, formatToEuro, summarizeOrderItems } from '@/utilities'
import { Clock, CreditCard, MapPin, Phone, User } from 'lucide-react'
import React from 'react'

interface NewOrderDialogProps {
  order: Order | null
  isOpen: boolean
  onClose: () => void
  onAccept: (orderId: string, deliveryDuration: number) => void
  onReject: (orderId: string) => void | Promise<void>
}

export function NewOrderDialog({ order, isOpen, onClose, onAccept, onReject }: NewOrderDialogProps) {
  const [selectedDuration, setSelectedDuration] = React.useState<number>(30)
  const [isRejecting, setIsRejecting] = React.useState(false)

  if (!order) return null

  const DURATION_OPTIONS = [15, 30, 45, 60]
  const paymentMethodLabel =
    order.paymentMethod === 'online'
      ? 'Online'
      : order.paymentMethod === 'cash'
        ? 'Contant'
        : 'Contant + PIN'
  const paymentStatusLabel =
    order.paymentStatus === 'paid'
      ? 'Betaald'
      : order.paymentStatus === 'processing'
        ? 'Bezig'
        : 'Niet betaald'
  const orderTypeLabel = order.deliveryMethod === 'delivery' ? 'Bezorging' : 'Afhalen'
  const isDelivery = order.deliveryMethod === 'delivery'
  const requestedTimingLabel = order.deliveryDuration ? `Tijdspecifiek (${order.deliveryDuration} min)` : 'ASAP'

  const handleAccept = () => {
    onAccept(order.orderId, selectedDuration)
    onClose()
  }

  const handleReject = async () => {
    try {
      setIsRejecting(true)
      await onReject(order.orderId)
    } finally {
      setIsRejecting(false)
    }
  }

  const getTotalItems = () => {
    if (!order.orderItems || !Array.isArray(order.orderItems)) return 0
    return order.orderItems.reduce((total, item) => {
      const quantity = (item as any).quantity || 1
      return total + (typeof quantity === 'number' ? quantity : 1)
    }, 0)
  }

  const summarizedItems = summarizeOrderItems(order.orderItems || [])
  const orderDate = new Date(order.orderDate).toLocaleString('nl-NL', {
    day: '2-digit',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
  })
  const subtotal = order.orderTotal - (order.deliveryCosts || 0) - (order.tipAmount || 0)
  const customerAddress = order.deliveryAddress || 'Adres niet beschikbaar'

  return (
    <Dialog
      open={isOpen}
      onOpenChange={(open) => {
        if (!open) onClose()
      }}
    >
      <DialogContent
        className="w-[calc(100vw-1rem)] max-w-6xl max-h-[92vh] overflow-hidden p-0 border-border bg-background"
        showCloseButton={false}
        disableCloseOnOverlayClick={true}
      >
        <DialogHeader className="border-b border-border bg-muted/20 px-4 py-4 sm:px-6 sm:py-5">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <DialogTitle className="text-xl sm:text-2xl md:text-[1.75rem] leading-tight">
                Nieuwe bestelling
              </DialogTitle>
              <DialogDescription className="text-sm md:text-base mt-1">
                {orderDate} - {order.orderId}
              </DialogDescription>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <Badge variant="secondary" className="text-sm px-2.5 py-1">
                {orderTypeLabel}
              </Badge>
              <Badge variant="outline" className="text-sm px-2.5 py-1 border-border">
                {requestedTimingLabel}
              </Badge>
            </div>
          </div>
        </DialogHeader>

        <div className="max-h-[calc(92vh-174px)] overflow-y-auto px-4 py-4 sm:px-6 sm:py-5">
          <div className="grid gap-4 md:gap-5 lg:grid-cols-3">
            <div className="space-y-4 lg:col-span-2">
              <section className="rounded-2xl border border-border bg-background p-4 sm:p-5 md:p-6">
                <h3 className="text-base md:text-xl font-semibold mb-4 inline-flex items-center gap-2">
                  <User className="h-4 w-4" />
                  Klant
                </h3>
                <div className="grid gap-4 md:grid-cols-2">
                  <div className="space-y-2">
                    <p className="text-lg md:text-xl font-semibold">{order.customerName}</p>
                    {order.customerPhone && (
                      <a
                        href={`tel:${order.customerPhone}`}
                        className="inline-flex items-center gap-2 text-base md:text-lg text-muted-foreground hover:text-foreground"
                      >
                        <Phone className="h-4 w-4" />
                        {order.customerPhone}
                      </a>
                    )}
                  </div>
                  <div className="space-y-2">
                    <p className="text-sm md:text-base text-muted-foreground">
                      {isDelivery ? 'Bezorgadres' : 'Afhaalinformatie'}
                    </p>
                    {isDelivery ? (
                      <a
                        href={`https://maps.google.com/?q=${encodeURIComponent(customerAddress)}`}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-start gap-2 text-base md:text-lg break-words hover:underline"
                      >
                        <MapPin className="h-4 w-4 mt-1 shrink-0" />
                        <span>{customerAddress}</span>
                      </a>
                    ) : (
                      <p className="inline-flex items-center gap-2 text-base md:text-lg text-muted-foreground">
                        <MapPin className="h-4 w-4 shrink-0" />
                        Afhalen
                      </p>
                    )}
                  </div>
                </div>
              </section>

              <section className="rounded-2xl border border-border bg-background p-4 sm:p-5 md:p-6">
                <h3 className="text-base md:text-xl font-semibold mb-4">Bestelde items</h3>
                <div className="max-h-[320px] md:max-h-[460px] overflow-y-auto pr-1">
                  <OrderSummaryList items={summarizedItems} />
                </div>
              </section>
            </div>

            <div className="space-y-4 lg:col-span-1">
              <section className="rounded-2xl border border-border bg-background p-4 sm:p-5 md:p-6">
                <h3 className="text-base md:text-xl font-semibold mb-4 inline-flex items-center gap-2">
                  <CreditCard className="h-4 w-4" />
                  Betaling
                </h3>
                <div className="flex items-center justify-between mb-3">
                  <span className="text-base md:text-lg">{paymentMethodLabel}</span>
                  <span
                    className={cn(
                      'text-sm md:text-base font-medium',
                      order.paymentStatus === 'paid'
                        ? 'text-green-600 dark:text-green-400'
                        : order.paymentStatus === 'processing'
                          ? 'text-muted-foreground'
                          : 'text-destructive',
                    )}
                  >
                    {paymentStatusLabel}
                  </span>
                </div>
                <div className="space-y-2 border-t border-border pt-3">
                  <div className="flex items-center justify-between text-sm md:text-base text-muted-foreground">
                    <span>Subtotaal</span>
                    <span className="tabular-nums">{formatToEuro(Math.max(0, subtotal))}</span>
                  </div>
                  {order.deliveryCosts > 0 && (
                    <div className="flex items-center justify-between text-sm md:text-base text-muted-foreground">
                      <span>Bezorgkosten</span>
                      <span className="tabular-nums">{formatToEuro(order.deliveryCosts)}</span>
                    </div>
                  )}
                  {(order.tipAmount || 0) > 0 && (
                    <div className="flex items-center justify-between text-sm md:text-base text-muted-foreground">
                      <span>Fooi</span>
                      <span className="tabular-nums">{formatToEuro(order.tipAmount || 0)}</span>
                    </div>
                  )}
                  <div className="flex items-center justify-between text-lg md:text-xl font-bold pt-1">
                    <span>Totaal</span>
                    <span className="tabular-nums">{formatToEuro(order.orderTotal)}</span>
                  </div>
                </div>
              </section>

              <section className="rounded-2xl border border-border bg-background p-4 sm:p-5 md:p-6">
                <h3 className="text-base md:text-xl font-semibold mb-2 inline-flex items-center gap-2">
                  <Clock className="h-4 w-4" />
                  {isDelivery ? 'Bezorgtijd instellen' : 'Afhaaltijd instellen'}
                </h3>
                <p className="text-sm md:text-base text-muted-foreground mb-3">
                  Klant vraagt: {requestedTimingLabel}. Kies de verwachte tijd.
                </p>
                <div className="grid grid-cols-2 gap-2">
                  {DURATION_OPTIONS.map((duration) => (
                    <Button
                      key={duration}
                      variant={selectedDuration === duration ? 'default' : 'outline'}
                      onClick={() => setSelectedDuration(duration)}
                      className="h-11 md:h-12 text-base font-semibold"
                    >
                      {duration} min
                    </Button>
                  ))}
                </div>
                <Button onClick={handleAccept} className="w-full mt-3 text-base md:text-lg font-semibold h-11 sm:h-12">
                  Accepteer bestelling ({selectedDuration} min)
                </Button>
              </section>
            </div>
          </div>
        </div>

        <DialogFooter className="border-t border-border bg-muted/20 px-4 py-4 sm:px-6 sm:py-5 gap-2 sm:gap-3">
          <Button
            variant="outline"
            onClick={handleReject}
            disabled={isRejecting}
            className="w-full h-11 sm:h-12 md:text-base border-destructive/40 text-destructive hover:text-destructive hover:bg-destructive/10"
          >
            {isRejecting ? 'Afwijzen...' : 'Afwijzen'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
