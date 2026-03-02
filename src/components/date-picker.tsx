'use client'

import { format } from 'date-fns'
import { nl } from 'date-fns/locale'
import { Calendar as CalendarIcon } from 'lucide-react'

import { Button } from '@/components/ui/button'
import { Calendar } from '@/components/ui/calendar'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import { cn } from '@/utilities'

export function DatePicker({ date, setDate }: { date: Date; setDate: (date: Date) => void }) {
  return (
    <div className="twp">
      <Popover>
        <PopoverTrigger asChild>
          <Button
            variant="outline"
            className={cn(
              'w-full sm:w-[240px] justify-start text-left font-normal hover:cursor-pointer',
              !date && 'text-muted-foreground',
            )}
          >
            <CalendarIcon className="mr-2 h-4 w-4" />
            {date ? format(date, 'd MMMM yyyy', { locale: nl }) : <span>Kies een datum</span>}
          </Button>
        </PopoverTrigger>
        <PopoverContent className="w-auto p-0" align="start">
          <Calendar mode="single" selected={date} onSelect={setDate} required />
        </PopoverContent>
      </Popover>
    </div>
  )
}
