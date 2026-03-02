'use client'

import { Button } from '@/components/ui/button'
import { Order } from '@/payload-types'
import { formatToEuro, summarizeOrderItems } from '@/utilities'
import { Printer } from 'lucide-react'
import React from 'react'

interface PrintReceiptButtonProps {
  order: Order
  className?: string
  children?: React.ReactNode
  variant?: 'default' | 'outline' | 'secondary' | 'ghost' | 'link' | 'destructive'
  size?: 'default' | 'sm' | 'lg' | 'icon'
}

export function PrintReceiptButton({
  order,
  className,
  children,
  variant = 'outline',
  size = 'default',
}: PrintReceiptButtonProps) {
  const getDeliveryTimeLabel = (): string => {
    if (order.deliveryDuration && order.acceptedAt) {
      const deliveryDate = new Date(
        new Date(order.acceptedAt).getTime() + order.deliveryDuration * 60 * 1000,
      )
      return deliveryDate.toLocaleTimeString('nl-NL', { hour: '2-digit', minute: '2-digit' })
    }
    return 'Z.S.M.'
  }

  const handlePrint = () => {
    const items = summarizeOrderItems(order.orderItems || [])
    const itemsTotal = items.reduce((t, i) => t + (i.singlePrice || 0) * i.quantity, 0)
    const deliveryCosts = order.deliveryCosts || 0
    const total = itemsTotal + deliveryCosts
    const isDelivery = order.deliveryMethod === 'delivery'
    const hasDeliveryCosts = isDelivery && deliveryCosts > 0
    const cashChangeInfo = ((order as any).cashChangeInfo as string | undefined)?.trim()

    const row = (label: string, value: string) =>
      `<div style="display:flex;justify-content:space-between;margin-bottom:2px;"><span>${label}</span><span>${value}</span></div>`

    const itemsHTML = items
      .map((item) => {
        const price = (item.singlePrice || 0) * item.quantity
        const opts =
          item.options && item.options.length > 0
            ? `<div style="color:#666;font-style:italic;padding-left:10px;margin-top:1px;">${item.options.map((o) => `<div>• ${o.option}</div>`).join('')}</div>`
            : ''
        const wish = item.customWish
          ? `<div style="margin-top:2px;padding:2px 6px;border:2px solid #000;font-weight:bold;">★ ${item.customWish}</div>`
          : ''
        return `<div style="display:flex;justify-content:space-between;padding-bottom:4px;margin-bottom:4px;border-bottom:1px dotted #ccc;">
          <div style="flex:1;font-weight:bold;">${item.quantity}x ${item.label}${opts}${wish}</div>
          <div style="font-weight:bold;white-space:nowrap;padding-left:8px;">${formatToEuro(price)}</div>
        </div>`
      })
      .join('')

    const receiptHTML = `
      <div style="text-align:center;font-weight:bold;font-size:16px;padding:4px;background:#f0f0f0;margin-bottom:6px;">
        ${isDelivery ? 'Bezorging' : 'Afhaal'} · ${getDeliveryTimeLabel()}
      </div>
      <div style="font-size:13px;margin-bottom:6px;">
        ${row('#' + order.orderId, order.customerName || 'Onbekend')}
        ${order.customerPhone ? row('Tel:', order.customerPhone) : ''}
        ${isDelivery && order.deliveryAddress ? row('Adres:', order.deliveryAddress) : ''}
        ${row('Betaling:', order.paymentMethod === 'online' ? 'Online' : order.paymentMethod === 'cash' ? 'Contant' : 'Contant + PIN')}
        ${order.paymentMethod === 'cash' && cashChangeInfo ? row('Klant betaalt met:', cashChangeInfo) : ''}
      </div>
      <div style="border-top:1px solid #000;padding-top:4px;margin-bottom:4px;font-size:13px;">
        ${itemsHTML}
      </div>
      <div style="font-size:13px;">
        ${hasDeliveryCosts ? row('Subtotaal:', formatToEuro(itemsTotal)) : ''}
        ${hasDeliveryCosts ? row('Bezorgkosten:', formatToEuro(deliveryCosts)) : ''}
        <div style="color:#666;font-size:11px;text-align:right;">incl. BTW ${formatToEuro(total * 0.21)}</div>
        <div style="display:flex;justify-content:space-between;font-weight:bold;font-size:15px;border-top:2px solid #000;margin-top:2px;padding-top:3px;">
          <span>${order.paymentMethod === 'online' ? 'Betaald' : 'Te betalen'}:</span>
          <span>${formatToEuro(total)}</span>
        </div>
      </div>`

    const printWindow = window.open('', '_blank')
    if (!printWindow) return

    printWindow.document.write(`<html><head><title>Bon - ${order.orderId}</title>
      <style>body{font-family:Arial,sans-serif;font-size:13px;line-height:1.4;padding:8px;max-width:300px;margin:0 auto}@media print{body{padding:6px}}</style>
      </head><body>${receiptHTML}</body></html>`)
    printWindow.document.close()
    printWindow.focus()
    printWindow.onload = () => {
      printWindow.print()
      printWindow.close()
    }
  }

  return (
    <Button onClick={handlePrint} variant={variant} size={size} className={className}>
      {children || (
        <>
          <Printer className="h-4 w-4" />
          Print Bon
        </>
      )}
    </Button>
  )
}
