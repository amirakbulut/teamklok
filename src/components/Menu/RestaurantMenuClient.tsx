'use client'

import { useScrollToSection } from '@/hooks'
import { MenuCategory } from '@/payload-types'
import { cn } from '@/utilities'
import { ScrollArea, ScrollBar } from '../ui/scroll-area'
import { Tabs, TabsList, TabsTrigger } from '../ui/tabs'

interface RestaurantMenuClientProps {
  categories: MenuCategory[]
}

export const RestaurantMenuClient = ({ categories }: RestaurantMenuClientProps) => {
  const { activeSection, scrollToSection, scrollAreaRef } = useScrollToSection(
    categories.map((category) => ({ slug: category.slug ?? '', title: category.title ?? '' })),
    { offset: 210 },
  )

  return (
    <div className="mt-2 pt-2 border-t border-border/70">
      <ScrollArea ref={scrollAreaRef}>
        <Tabs value={activeSection} onValueChange={scrollToSection}>
          <TabsList className="w-full justify-start bg-transparent h-auto pb-0.5 gap-1.5">
            {categories?.map((category) => (
              <TabsTrigger
                key={category.slug}
                value={category.slug ?? ''}
                className={cn(
                  'h-9 px-3.5 text-[13px] sm:text-[14px] font-medium leading-none transition-all whitespace-nowrap border rounded-md',
                  'data-[state=active]:bg-primary/10 data-[state=active]:border-primary/35 data-[state=active]:text-primary',
                  'data-[state=inactive]:border-border data-[state=inactive]:bg-background data-[state=inactive]:text-muted-foreground data-[state=inactive]:hover:bg-muted data-[state=inactive]:hover:text-foreground',
                )}
              >
                {category.title}
              </TabsTrigger>
            ))}
          </TabsList>
        </Tabs>
        <ScrollBar orientation="horizontal" />
      </ScrollArea>
    </div>
  )
}
