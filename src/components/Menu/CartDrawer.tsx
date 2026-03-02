import type { OrderItem } from '@/types'
import { calculateItemPrice, calculateTotalPrice, getTotalItems } from '@/utilities'
import { Minus, Plus, ShoppingCart, Trash2, X } from 'lucide-react'
import { useEffect, useState } from 'react'
import {
  Button,
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  PriceDisplay,
  ScrollArea,
  Separator,
} from '..'
import { CheckoutForm } from './CheckoutForm'

interface CartDrawerProps {
  isOpen: boolean
  onClose: () => void
  cartItems: OrderItem[]
  onUpdateQuantity: (index: number, quantity: number) => void
  onRemoveItem: (index: number) => void
  onUpdateCustomWishes: (index: number, customWishes: string) => void
  onClearCart: () => void
}

export const CartDrawer = ({
  isOpen,
  onClose,
  cartItems,
  onUpdateQuantity,
  onRemoveItem,
  onUpdateCustomWishes,
  onClearCart,
}: CartDrawerProps) => {
  const [showCheckout, setShowCheckout] = useState(false)
  const [removingItem, setRemovingItem] = useState<number | null>(null)
  const [editingWishIndex, setEditingWishIndex] = useState<number | null>(null)
  const [editingWishValue, setEditingWishValue] = useState('')

  useEffect(() => {
    if (!isOpen) return

    const scrollY = window.scrollY
    const previousBodyOverflow = document.body.style.overflow
    const previousBodyPosition = document.body.style.position
    const previousBodyTop = document.body.style.top
    const previousBodyWidth = document.body.style.width

    // Prevent background page from scrolling while the drawer is open.
    document.body.style.overflow = 'hidden'
    document.body.style.position = 'fixed'
    document.body.style.top = `-${scrollY}px`
    document.body.style.width = '100%'

    return () => {
      document.body.style.overflow = previousBodyOverflow
      document.body.style.position = previousBodyPosition
      document.body.style.top = previousBodyTop
      document.body.style.width = previousBodyWidth
      window.scrollTo(0, scrollY)
    }
  }, [isOpen])

  const handleRemoveItem = (index: number) => {
    setRemovingItem(index)
    setTimeout(() => {
      onRemoveItem(index)
      setRemovingItem(null)
    }, 150)
  }

  const startEditingWish = (index: number, currentWish: string) => {
    setEditingWishIndex(index)
    setEditingWishValue(currentWish || '')
  }

  const cancelEditingWish = () => {
    setEditingWishIndex(null)
    setEditingWishValue('')
  }

  const saveEditingWish = () => {
    if (editingWishIndex === null) return
    onUpdateCustomWishes(editingWishIndex, editingWishValue.trim())
    cancelEditingWish()
  }

  return (
    <>
      {/* Overlay */}
      <div
        className={`fixed inset-0 z-50 bg-black/40 transition-opacity duration-200 ${
          isOpen ? 'opacity-100' : 'opacity-0 pointer-events-none'
        }`}
        onClick={onClose}
      />

      {/* Drawer — full width on mobile, max-w-md on desktop */}
      <div
        className={`fixed inset-y-0 right-0 z-50 w-full sm:max-w-md bg-background shadow-xl border-l transition-transform duration-300 ease-out ${
          isOpen ? 'translate-x-0' : 'translate-x-full pointer-events-none'
        }`}
      >
        <div className="flex h-full flex-col">
          {/* Header — 48px */}
          <div className="flex items-center justify-between h-12 px-4 border-b shrink-0">
            <div className="flex items-center gap-2">
              <ShoppingCart className="h-4 w-4 text-muted-foreground" />
              <h2 className="text-[15px] font-semibold leading-none">Uw bestelling</h2>
              </div>
            <button
              onClick={onClose}
              className="flex items-center justify-center w-9 h-9 -mr-1.5 text-muted-foreground active:text-foreground transition-colors rounded-md"
              aria-label="Sluiten"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          {/* Content */}
          <ScrollArea className="flex-1 overflow-y-auto overscroll-contain">
            <div className="p-3 sm:p-4">
            {showCheckout ? (
              <CheckoutForm cartItems={cartItems} onClose={() => setShowCheckout(false)} />
            ) : cartItems.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-16 text-center">
                  <ShoppingCart className="h-7 w-7 text-muted-foreground/40 mb-3" />
                  <p className="text-[14px] font-medium mb-0.5">Uw bestelling is leeg</p>
                  <p className="text-[12px] text-muted-foreground mb-4">
                    Voeg items toe vanuit het menu
                  </p>
                  <Button
                    onClick={onClose}
                    variant="outline"
                    className="h-9 px-4 text-[13px]"
                  >
                    Terug naar menu
                </Button>
              </div>
            ) : (
                <div className="space-y-2.5">
                {cartItems.map((item, index) => (
                  <Card
                    key={`${item.menuItem.id}-${index}-${item.customWishes || ''}-${JSON.stringify(item.options)}`}
                      className={`relative transition-all duration-150 gap-0 ${
                        removingItem === index ? 'opacity-40 scale-[0.98]' : ''
                    }`}
                  >
                      <CardHeader className="pb-1.5">
                        <div className="flex justify-between items-start gap-2">
                          <CardTitle className="text-[14px] font-semibold truncate flex-1 min-w-0">
                            {item.menuItem.title}
                          </CardTitle>
                          <PriceDisplay
                            price={item.menuItem.price * item.quantity}
                            className="shrink-0"
                          />
                      </div>
                    </CardHeader>
                    <CardContent className="pt-0">
                      {/* Keuzemenu selections */}
                      {Array.isArray(item.options) && item.options.length > 0 && (
                          <div className="space-y-1 mb-2">
                            {item.options.map((selection, si) => {
                            if (Array.isArray(selection.option)) {
                              return (
                                  <div key={`${selection.questionId}-${si}`} className="space-y-0.5">
                                    {selection.option.map((opt, oi) => (
                                          <div
                                        key={`${selection.questionId}-${si}-${oi}`}
                                        className="flex items-center justify-between gap-1"
                                      >
                                        <span className="text-[13px]">{opt}</span>
                                              <PriceDisplay
                                                price={selection?.price || 0 * item.quantity}
                                                size="sm"
                                          className="text-[12px]"
                                              />
                                          </div>
                                        ))}
                                </div>
                              )
                              }
                              return (
                                <div
                                  key={`${selection.questionId}-${si}`}
                                  className="flex items-center justify-between gap-1"
                                >
                                  <p className="text-[13px]">{selection.option}</p>
                                        {selection.price && selection.price > 0 && (
                                          <PriceDisplay
                                            price={selection.price * item.quantity}
                                            size="sm"
                                      className="text-[12px]"
                                          />
                                        )}
                                </div>
                              )
                          })}
                        </div>
                      )}

                      {/* Custom wishes */}
                      {editingWishIndex === index ? (
                        <div className="mb-2 space-y-2">
                          <div className="px-2.5 py-2 bg-amber-50 dark:bg-amber-950/20 border border-amber-200 dark:border-amber-800/30 rounded">
                            <p className="text-[12px] font-medium text-amber-800 dark:text-amber-200 mb-1">
                              Extra wensen bewerken
                            </p>
                            <textarea
                              value={editingWishValue}
                              onChange={(e) => setEditingWishValue(e.target.value)}
                              rows={2}
                              className="w-full rounded-md border border-amber-200 dark:border-amber-800/40 bg-background px-2 py-1.5 text-[12px] text-foreground resize-none"
                              placeholder="Bijv. zonder ui, extra pittig..."
                            />
                          </div>
                          <div className="flex items-center gap-2">
                            <Button
                              type="button"
                              size="sm"
                              className="h-8 text-[12px]"
                              onClick={saveEditingWish}
                            >
                              Opslaan
                            </Button>
                            <Button
                              type="button"
                              size="sm"
                              variant="outline"
                              className="h-8 text-[12px]"
                              onClick={cancelEditingWish}
                            >
                              Annuleren
                            </Button>
                          </div>
                        </div>
                      ) : (
                        <div className="mb-2 px-2.5 py-2 bg-amber-50 dark:bg-amber-950/20 border border-amber-200 dark:border-amber-800/30 rounded">
                          <div className="flex items-center justify-between gap-2">
                            <p className="text-[12px] font-medium text-amber-800 dark:text-amber-200">
                              Extra wensen
                            </p>
                            <Button
                              variant="link"
                              size="sm"
                              onClick={() => startEditingWish(index, item.customWishes || '')}
                              className="text-[11px] font-medium text-amber-800 dark:text-amber-200 p-0 h-0 hover:no-underline"
                            >
                              {item.customWishes ? 'Bewerk' : 'Voeg toe'}
                            </Button> 
                          </div>
                          {item.customWishes && (
                            <p className="text-[12px] text-amber-800 dark:text-amber-200 mt-0.5">
                              {item.customWishes}
                            </p>
                          )}
                        </div>
                      )}

                        {/* Quantity — 36px touch targets */}
                        <div className="flex items-center justify-between mt-2 pt-3 border-t">
                          <div className="flex items-center gap-1.5">
                            <button
                            onClick={() => {
                                if (item.quantity === 1) handleRemoveItem(index)
                                else onUpdateQuantity(index, item.quantity - 1)
                            }}
                            disabled={removingItem === index}
                              className="flex items-center justify-center w-8 h-8 rounded-md border border-border text-foreground active:bg-muted disabled:opacity-40 transition-colors"
                              aria-label="Minder"
                          >
                              <Minus className="h-3 w-3" />
                            </button>
                            <span className="w-7 text-center text-[14px] font-semibold tabular-nums">
                              {item.quantity}
                            </span>
                            <button
                            onClick={() => onUpdateQuantity(index, item.quantity + 1)}
                              className="flex items-center justify-center w-8 h-8 rounded-md border border-border text-foreground active:bg-muted transition-colors"
                              aria-label="Meer"
                          >
                              <Plus className="h-3 w-3" />
                            </button>
                        </div>
                          <PriceDisplay price={calculateItemPrice(item)} />
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
            </div>
          </ScrollArea>

          {/* Footer */}
          {cartItems.length > 0 && !showCheckout && (
            <div className="border-t p-3 sm:p-4 space-y-4 shrink-0">
              {/* Totals */}
              <div className="space-y-2">
                <div className="flex justify-between items-center">
                  <span className="text-[14px] font-semibold">Subtotaal</span>
                  <PriceDisplay price={calculateTotalPrice(cartItems)} />
                </div>
                <Separator />
                <div className="flex justify-between items-center">
                  <div>
                    <span className="text-[16px] font-semibold">Totaal</span>
                    <p className="text-[12px] text-muted-foreground">
                      {getTotalItems(cartItems)}{' '}
                      {getTotalItems(cartItems) === 1 ? 'item' : 'items'}
                    </p>
                  </div>
                    <PriceDisplay
                      price={calculateTotalPrice(cartItems)}
                      size="lg"
                    className="text-lg font-bold"
                    />
                </div>
              </div>

              {/* Actions */}
              <div className="space-y-1.5">
                <Button
                  className="w-full h-11 text-[14px]"
                  onClick={() => setShowCheckout(true)}
                  disabled={cartItems.length === 0}
                >
                  <ShoppingCart className="h-4 w-4 mr-1.5" />
                  Bestelling plaatsen
                </Button>
                <Button
                  variant="outline"
                  onClick={onClearCart}
                  className="w-full h-11 text-[14px] hover:bg-destructive/10 hover:text-destructive hover:border-destructive"
                >
                  <Trash2 className="h-4 w-4 mr-1.5" />
                  Bestelling resetten
                </Button>
              </div>
            </div>
          )}
        </div>
      </div>
    </>
  )
}
