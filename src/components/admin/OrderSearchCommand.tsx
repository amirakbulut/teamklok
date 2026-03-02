'use client'

import { Badge } from '@/components/ui/badge'
import {
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from '@/components/ui/command'
import type { Order } from '@/payload-types'
import { formatToEuro } from '@/utilities/formatToEuro'
import { Clock, MapPin, Package, Search, ShoppingBag, User } from 'lucide-react'
import * as React from 'react'

interface OrderSearchCommandProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  onSelectOrder: (order: Order) => void
}

const STATUS_LABELS: Record<string, string> = {
  open: 'Open',
  kitchen: 'Keuken',
  completed: 'Afgerond',
  cancelled: 'Geannuleerd',
}

const STATUS_VARIANT: Record<string, 'default' | 'secondary' | 'destructive' | 'outline'> = {
  open: 'default',
  kitchen: 'secondary',
  completed: 'outline',
  cancelled: 'destructive',
}

function formatOrderDate(dateString: string): string {
  return new Date(dateString).toLocaleString('nl-NL', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })
}

export function OrderSearchCommand({ open, onOpenChange, onSelectOrder }: OrderSearchCommandProps) {
  const [query, setQuery] = React.useState('')
  const [results, setResults] = React.useState<Order[]>([])
  const [isSearching, setIsSearching] = React.useState(false)
  const debounceRef = React.useRef<ReturnType<typeof setTimeout> | null>(null)

  // Debounced search
  React.useEffect(() => {
    if (debounceRef.current) {
      clearTimeout(debounceRef.current)
    }

    if (!query || query.trim().length < 2) {
      setResults([])
      setIsSearching(false)
      return
    }

    setIsSearching(true)

    debounceRef.current = setTimeout(async () => {
      try {
        const response = await fetch(`/api/orders/search?q=${encodeURIComponent(query.trim())}`)
        if (response.ok) {
          const data = await response.json()
          setResults(data.orders || [])
        }
      } catch (error) {
        console.error('Search failed:', error)
      } finally {
        setIsSearching(false)
      }
    }, 300)

    return () => {
      if (debounceRef.current) {
        clearTimeout(debounceRef.current)
      }
    }
  }, [query])

  // Reset state when dialog closes
  React.useEffect(() => {
    if (!open) {
      setQuery('')
      setResults([])
    }
  }, [open])

  const handleSelect = (order: Order) => {
    onSelectOrder(order)
    onOpenChange(false)
  }

  return (
    <CommandDialog
      open={open}
      onOpenChange={onOpenChange}
      title="Bestellingen zoeken"
      description="Zoek op bestelnummer, naam, telefoon, e-mail of adres"
    >
      <CommandInput
        placeholder="Zoek op bestelnummer, naam, telefoon, e-mail of adres..."
        value={query}
        onValueChange={setQuery}
      />
      <CommandList>
        {isSearching && (
          <CommandEmpty>
            <div className="flex flex-col items-center gap-4 py-10">
              <div className="h-6 w-6 animate-spin rounded-full border-2 border-muted-foreground border-t-transparent" />
              <span className="text-base text-muted-foreground">Zoeken...</span>
            </div>
          </CommandEmpty>
        )}

        {!isSearching && query.length >= 2 && results.length === 0 && (
          <CommandEmpty>
            <div className="flex flex-col items-center gap-3 py-10">
              <Package className="h-10 w-10 text-muted-foreground/40" />
              <span className="text-lg font-medium">Geen bestellingen gevonden</span>
              <span className="text-base text-muted-foreground">Probeer een andere zoekterm</span>
            </div>
          </CommandEmpty>
        )}

        {!isSearching && query.length > 0 && query.length < 2 && (
          <CommandEmpty>
            <div className="py-10">
              <span className="text-base text-muted-foreground">Typ minimaal 2 tekens om te zoeken...</span>
            </div>
          </CommandEmpty>
        )}

        {!isSearching && query.length === 0 && (
          <CommandEmpty>
            <div className="flex flex-col items-center gap-4 py-10">
              <div className="rounded-full bg-muted p-4">
                <Search className="h-6 w-6 text-muted-foreground" />
              </div>
              <div className="text-center">
                <p className="text-lg font-medium">Zoek door alle bestellingen</p>
                <p className="text-base text-muted-foreground mt-1.5">
                  Op bestelnummer, naam, telefoon, e-mail of adres
                </p>
              </div>
            </div>
          </CommandEmpty>
        )}

        {results.length > 0 && (
          <CommandGroup heading={`${results.length} resultaten`}>
            {results.map((order) => (
              <CommandItem
                key={order.id}
                value={`${order.orderId} ${order.customerName} ${order.customerPhone}`}
                onSelect={() => handleSelect(order)}
                className="!py-3.5 cursor-pointer"
              >
                <div className="flex items-center gap-4 w-full">
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-muted">
                    <ShoppingBag className="!size-5 text-muted-foreground" />
                  </div>
                  <div className="flex flex-col gap-1 flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-3">
                      <div className="flex items-center gap-2.5">
                        <span className="font-semibold text-base">{order.orderId}</span>
                        <Badge variant={STATUS_VARIANT[order.orderStatus] || 'outline'} className="text-xs px-2 py-0.5">
                          {STATUS_LABELS[order.orderStatus] || order.orderStatus}
                        </Badge>
                      </div>
                      <span className="text-base font-semibold tabular-nums shrink-0">
                        {formatToEuro(order.orderTotal)}
                      </span>
                    </div>
                    <div className="flex items-center gap-2.5 text-sm text-muted-foreground truncate">
                      <span className="inline-flex items-center gap-1.5 truncate">
                        <User className="!size-3.5 shrink-0" />
                        <span className="truncate">{order.customerName}</span>
                      </span>
                      <span className="text-border">·</span>
                      <span className="inline-flex items-center gap-1.5 shrink-0">
                        <Clock className="!size-3.5" />
                        {formatOrderDate(order.orderDate)}
                      </span>
                      <span className="text-border">·</span>
                      <span className="inline-flex items-center gap-1.5 shrink-0">
                        <MapPin className="!size-3.5" />
                        {order.deliveryMethod === 'delivery' ? 'Bezorging' : 'Afhalen'}
                      </span>
                    </div>
                  </div>
                </div>
              </CommandItem>
            ))}
          </CommandGroup>
        )}
      </CommandList>

      {/* Footer hint */}
      <div className="border-t border-border px-5 py-3.5 flex items-center justify-between text-base text-muted-foreground">
        <div className="flex items-center gap-5">
          <span className="inline-flex items-center gap-2">
            <kbd className="rounded-md border border-border bg-muted px-2.5 py-1 font-mono">↑↓</kbd>
            navigeren
          </span>
          <span className="inline-flex items-center gap-2">
            <kbd className="rounded-md border border-border bg-muted px-2.5 py-1 font-mono">↵</kbd>
            openen
          </span>
        </div>
        <span className="inline-flex items-center gap-2">
          <kbd className="rounded-md border border-border bg-muted px-2.5 py-1 font-mono">esc</kbd>
          sluiten
        </span>
      </div>
    </CommandDialog>
  )
}
