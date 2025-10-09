'use client'

import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import type { Order } from '@/payload-types'
import { formatToEuro, summarizeOrderItems } from '@/utilities'
import { Clock, CreditCard, MapPin, User } from 'lucide-react'
import React from 'react'

interface NewOrderDialogProps {
  order: Order | null
  isOpen: boolean
  onClose: () => void
  onAccept: (orderId: string, deliveryDuration: number) => void
}

export function NewOrderDialog({ order, isOpen, onClose, onAccept }: NewOrderDialogProps) {
  const [selectedDuration, setSelectedDuration] = React.useState<number>(30)

  if (!order) return null

  const handleAccept = () => {
    onAccept(order.orderId, selectedDuration)
    onClose()
  }

  const getMenuItemName = (menuItem: number | any) => {
    if (typeof menuItem === 'object' && menuItem.title) {
      return menuItem.title
    }
    return `Menu Item #${menuItem}`
  }

  const getMenuItemPrice = (menuItem: number | any) => {
    if (typeof menuItem === 'object' && menuItem.price) {
      return menuItem.price
    }
    return 0
  }

  const getTotalItems = () => {
    if (!order.orderItems || !Array.isArray(order.orderItems)) return 0
    return order.orderItems.reduce((total, item) => {
      const quantity = (item as any).quantity || 1
      return total + (typeof quantity === 'number' ? quantity : 1)
    }, 0)
  }

  const summarizedItems = summarizeOrderItems(order)

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent
        className="max-w-2xl max-h-[90vh] overflow-y-auto"
        showCloseButton={false}
        disableCloseOnOverlayClick={true}
      >
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <span className="text-2xl">🎉</span>
            Nieuwe Bestelling!
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-6">
          {/* Customer Info */}
          <div className="bg-muted/50 rounded-lg p-4 text-lg">
            <h3 className="font-semibold mb-3 flex items-center gap-2">
              <User className="h-4 w-4" />
              Klant Informatie
            </h3>
            <div className="space-y-2">
              <div className="font-medium">{order.customerName}</div>
              <div className="text-muted-foreground">{order.customerEmail}</div>
              <div className="text-muted-foreground">{order.customerPhone}</div>
            </div>
          </div>

          {/* Delivery Info */}
          {order.deliveryMethod === 'delivery' && (
            <div className="bg-muted/50 rounded-lg p-4 text-lg">
              <h3 className="font-semibold mb-3 flex items-center gap-2">
                <MapPin className="h-4 w-4" />
                Bezorgadres
              </h3>
              <div>{order.deliveryAddress}</div>
            </div>
          )}

          {/* Order Items */}
          <div className="bg-muted/50 rounded-lg p-4 text-lg">
            <h3 className="font-semibold mb-3">Bestelde Items ({getTotalItems()})</h3>
            <div className="space-y-2">
              {summarizedItems.map((item: any, index: number) => (
                <div key={index} className="flex justify-between items-start">
                  <div className="flex-1">
                    <div className="font-medium flex items-center gap-2">
                      {item.quantity} x {getMenuItemName(item.menuItem)}
                    </div>
                    {item.answers && item.answers.length > 0 && (
                      <div className="text-muted-foreground mt-1">
                        {item.answers.map((answer: any, answerIndex: number) => (
                          <div key={answerIndex}>• {answer.answer}</div>
                        ))}
                      </div>
                    )}
                  </div>
                  <div className="font-medium">{formatToEuro(item.price * item.quantity)}</div>
                </div>
              ))}
            </div>
          </div>

          {/* Payment Info */}
          <div className="bg-muted/50 rounded-lg p-4 text-lg">
            <h3 className="font-semibold mb-3 flex items-center gap-2">
              <CreditCard className="h-4 w-4" />
              Betaling
            </h3>
            <div className="flex items-center justify-between">
              <div>
                {order.paymentMethod === 'online'
                  ? 'Online'
                  : order.paymentMethod === 'cash'
                    ? 'Contant'
                    : 'Contant + PIN'}
              </div>
              <Badge
                variant={
                  order.paymentStatus === 'paid'
                    ? 'default'
                    : order.paymentStatus === 'processing'
                      ? 'secondary'
                      : 'destructive'
                }
              >
                {order.paymentStatus === 'paid'
                  ? 'Betaald'
                  : order.paymentStatus === 'processing'
                    ? 'Bezig'
                    : 'Niet betaald'}
              </Badge>
            </div>
          </div>

          {/* Total */}
          <div className="bg-primary/10 rounded-lg p-4">
            <div className="text-lg">
              {order.deliveryCosts > 0 && (
                <div className="flex justify-between text-muted-foreground mb-2">
                  <span>Bezorgkosten</span>
                  <span>{formatToEuro(order.deliveryCosts)}</span>
                </div>
              )}
              <div className="flex justify-between font-semibold">
                <span>Totaal</span>
                <span>{formatToEuro(order.orderTotal)}</span>
              </div>
            </div>
          </div>

          {/* Delivery Duration Selection */}
          <div className="bg-muted/50 rounded-lg p-4 text-lg">
            <h3 className="font-semibold mb-3 flex items-center gap-2">
              <Clock className="h-4 w-4" />
              Selecteer Bezorgtijd
            </h3>
            <div className="grid grid-cols-2 gap-3">
              {[15, 30, 45, 60].map((duration) => (
                <Button
                  key={duration}
                  variant={selectedDuration === duration ? 'correct' : 'outline'}
                  onClick={() => setSelectedDuration(duration)}
                  className="h-12 text-lg"
                >
                  {duration} minuten
                </Button>
              ))}
            </div>
          </div>
        </div>

        <DialogFooter>
          <Button onClick={handleAccept} className="w-full text-lg py-8">
            Accepteer bestelling ({selectedDuration} min)
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
