'use client'

import { useCart } from '@/hooks'
import type { MenuCategory, MenuItem } from '@/payload-types'
import type { CalculatedOrderItem } from '@/types'
import { formatToEuro } from '@/utilities'
import { ChevronRight, ShoppingCart } from 'lucide-react'
import { useState } from 'react'
import { MenuSearch } from '../MenuSearch'
import { Button } from '../ui/button'
import { CartDrawer } from './CartDrawer'
import { MenuItemModal } from './MenuItemModal'
import { RestaurantMenuClient } from './RestaurantMenuClient'

interface RestaurantMenuWrapperProps {
  categories: MenuCategory[]
}

export const RestaurantMenuWrapper = ({ categories }: RestaurantMenuWrapperProps) => {
  const [selectedItem, setSelectedItem] = useState<MenuItem | null>(null)
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [isCartOpen, setIsCartOpen] = useState(false)

  const { cartItems, isLoaded, addToCart, updateQuantity, removeItem, updateCustomWishes, clearCart } = useCart()

  const handleCardClick = (item: MenuItem) => {
    setSelectedItem(item)
    setIsModalOpen(true)
  }

  const handleCloseModal = () => {
    setIsModalOpen(false)
    setSelectedItem(null)
  }

  const handleAddToCart = (orderItem: CalculatedOrderItem) => {
    addToCart(orderItem)
    setIsCartOpen(true)
  }

  const getTotalItems = (): number =>
    cartItems.reduce((total, item) => total + item.quantity, 0)

  const getTotalPrice = (): number =>
    cartItems.reduce((total, item) => total + item.lineTotal, 0)

  return (
    <>
      <div className="space-y-5 sm:space-y-6 md:space-y-8">
        {/* Sticky search + category tabs */}
        <div className="sticky top-14 md:top-18 z-20">
          <div className="rounded-xl border border-border bg-card/95 backdrop-blur-sm px-3 sm:px-4 py-2 sm:py-2.5 shadow-sm">
            <MenuSearch />
            <RestaurantMenuClient categories={categories} />
          </div>
        </div>

        {/* Categories */}
        <div className="space-y-10 sm:space-y-12 md:space-y-14">
          {categories?.map((category) => (
            <section
              key={category.slug}
              id={category.slug ?? ''}
              className="scroll-mt-[185px] md:scroll-mt-[210px] rounded-2xl border border-border bg-background p-4 sm:p-5 md:p-6"
            >
              {/* Category heading */}
              <div className="mb-4 sm:mb-5">
                <div className="flex items-center gap-2.5 mb-1">
                  <h2 className="text-[18px] sm:text-[20px] md:text-[24px] font-semibold text-foreground leading-snug">
                    {category.title}
                  </h2>
                </div>
                {category.description && (
                  <p className="text-[13px] sm:text-[14px] md:text-[15px] text-muted-foreground mt-1 leading-relaxed">
                    {category.description}
                  </p>
                )}
              </div>

              {/* Items */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5 sm:gap-3">
                {category.menuItems?.docs
                  ?.filter(
                    (item): item is MenuItem =>
                      typeof item === 'object' && item !== null,
                  )
                  ?.map((item) => (
                    <button
                      key={item.slug}
                      type="button"
                      className="group w-full overflow-hidden text-left rounded-xl border border-border/90 bg-muted/35 px-4 py-3.5 sm:px-5 sm:py-4 active:bg-muted/60 md:hover:border-primary/25 md:hover:shadow-sm transition-all duration-200 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                      onClick={() => handleCardClick(item)}
                    >
                      <div className="flex justify-between items-start gap-3">
                        <div className="flex-1 min-w-0 space-y-1">
                          <h3 className="text-[14px] sm:text-[15px] md:text-[16px] font-medium text-foreground leading-snug line-clamp-1 group-hover:text-primary transition-colors">
                            {item.title}
                          </h3>
                          {item.description && (
                            <p className="text-[12px] sm:text-[13px] md:text-[14px] text-muted-foreground line-clamp-2 leading-relaxed">
                              {item.description}
                            </p>
                          )}
                        </div>
                        <div className="shrink-0 flex items-center gap-1.5 pt-0.5">
                          <span className="text-[14px] sm:text-[15px] md:text-[16px] font-semibold text-foreground tabular-nums">
                            {formatToEuro(item.price)}
                          </span>
                          <ChevronRight className="h-3.5 w-3.5 text-muted-foreground/50 group-hover:text-primary group-hover:translate-x-0.5 transition-all" />
                        </div>
                      </div>
                    </button>
                  ))}
              </div>
            </section>
          ))}
        </div>
      </div>

      {/* Cart FAB */}
      <div className="fixed bottom-5 right-5 sm:bottom-6 sm:right-6 z-40">
        <Button
          onClick={() => setIsCartOpen(true)}
          className="rounded-full shadow-xl hover:shadow-2xl active:shadow-lg h-12 sm:h-13 px-5 sm:px-6 gap-2.5 text-[14px] sm:text-[15px] font-semibold bg-primary text-primary-foreground hover:bg-primary/90 transition-all"
        >
          <ShoppingCart className="h-4.5 w-4.5" />
          {getTotalItems() > 0 ? (
            <>
              <span>{formatToEuro(getTotalPrice())}</span>
              <span className="bg-white/20 text-white text-[12px] font-bold min-w-5 h-5 rounded-full inline-flex items-center justify-center px-1.5">
                {getTotalItems()}
              </span>
            </>
          ) : (
            <span>Bestelling</span>
          )}
        </Button>
      </div>

      {/* Modal */}
      <MenuItemModal
        item={selectedItem}
        isOpen={isModalOpen}
        onClose={handleCloseModal}
        onAddToCart={handleAddToCart}
      />

      {/* Cart Drawer */}
      <CartDrawer
        isOpen={isCartOpen}
        onClose={() => setIsCartOpen(false)}
        cartItems={cartItems}
        onUpdateQuantity={(i, q) => updateQuantity(i, q)}
        onRemoveItem={(i) => removeItem(i)}
        onUpdateCustomWishes={(i, wishes) => updateCustomWishes(i, wishes)}
        onClearCart={() => clearCart()}
      />
    </>
  )
}
