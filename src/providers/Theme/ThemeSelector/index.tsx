'use client'

import { Button } from '@/components/ui/button'
import { cn } from '@/utilities'
import { Moon, Sun } from 'lucide-react'
import React from 'react'

import { useTheme } from '..'

export const ThemeSelector: React.FC = () => {
  const { setTheme, theme } = useTheme()
  const isDark = theme === 'dark'

  return (
    <Button
      type="button"
      size="icon"
      variant="ghost"
      aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
      onClick={() => setTheme(isDark ? 'light' : 'dark')}
      className={cn(
        'h-8 w-8 rounded-sm border border-border bg-background/70',
        isDark ? 'text-foreground' : 'text-muted-foreground',
      )}
    >
      {isDark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
    </Button>
  )
}
