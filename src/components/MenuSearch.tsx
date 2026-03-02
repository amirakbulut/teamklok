'use client'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { useMenuSearch } from '@/hooks/useMenuSearch'
import { formatToEuro } from '@/utilities'
import { Search as SearchIcon, X } from 'lucide-react'
import React, { useState } from 'react'

export const MenuSearch: React.FC = () => {
  const [value, setValue] = useState('')
  const [isOpen, setIsOpen] = useState(false)
  const { data, isLoading, error } = useMenuSearch(value)

  const handleClear = () => {
    setValue('')
    setIsOpen(false)
  }

  return (
    <div className="relative">
      <form onSubmit={(e) => e.preventDefault()} className="relative">
        <Label htmlFor="search" className="sr-only">
          Zoek in het menu
        </Label>
        <div className="relative">
          <SearchIcon className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground pointer-events-none" />
          <Input
            id="search"
            value={value}
            onChange={(e) => {
              setValue(e.target.value)
              setIsOpen(true)
            }}
            onFocus={() => setIsOpen(true)}
            placeholder="Zoek een gerecht..."
            className="pl-10 pr-10 h-11 sm:h-12 text-[14px] sm:text-[15px] rounded-xl border-border bg-card shadow-sm focus:shadow-md transition-shadow"
          />
          {value && (
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={handleClear}
              className="absolute right-1 top-1/2 h-9 w-9 -translate-y-1/2 p-0"
            >
              <X className="h-3.5 w-3.5" />
            </Button>
          )}
        </div>
      </form>

      {/* Results */}
      {isOpen && value && (
        <div className="absolute top-full z-50 mt-2 w-full">
          <div className="bg-card border border-border rounded-xl shadow-xl max-h-80 overflow-y-auto overscroll-contain">
            <div className="p-3">
              {isLoading && (
                <p className="text-center py-8 text-[13px] text-muted-foreground">
                  Zoeken...
                </p>
              )}

              {error && (
                <p className="text-center py-8 text-[13px] text-destructive">
                  Er is een fout opgetreden
                </p>
              )}

              {data && data.items.length === 0 && !isLoading && (
                <p className="text-center py-8 text-[13px] text-muted-foreground">
                  Geen resultaten voor &ldquo;{value}&rdquo;
                </p>
              )}

              {data && data.items.length > 0 && (
                <div className="space-y-3">
                  {data.categories.map((category) => (
                    <div key={category.slug}>
                      <p className="text-[11px] sm:text-[12px] font-semibold text-muted-foreground uppercase tracking-wider mb-1.5 px-2">
                        {category.title}
                      </p>
                      <div>
                        {data.items
                          .filter((item) => item.menuCategory?.slug === category.slug)
                          .map((item) => (
                            <button
                              key={item.id}
                              type="button"
                              onClick={() => {
                                const el = document.getElementById(
                                  item.menuCategory?.slug || '',
                                )
                                if (el) {
                                  el.scrollIntoView({ behavior: 'smooth' })
                                  setIsOpen(false)
                                }
                              }}
                              className="w-full text-left flex items-center justify-between gap-3 px-2.5 h-10 rounded-md active:bg-muted md:hover:bg-muted transition-colors"
                            >
                              <span className="text-[13px] sm:text-[14px] text-foreground truncate">
                                {item.title}
                              </span>
                              {'price' in item && typeof item.price === 'number' && (
                                <span className="text-[12px] sm:text-[13px] text-muted-foreground shrink-0 tabular-nums font-medium">
                                  {formatToEuro(item.price)}
                                </span>
                              )}
                            </button>
                          ))}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {isOpen && <div className="fixed inset-0 z-40" onClick={() => setIsOpen(false)} />}
    </div>
  )
}
